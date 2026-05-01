/**
 * IP Visitor Logger Middleware
 * Ghi lại tất cả địa chỉ IP truy cập vào hệ thống
 * Không yêu cầu đăng nhập — hoạt động cho mọi visitor
 */

const AccessLog = require('../models/AccessLog');

// In-memory cache để tránh ghi DB quá nhiều (debounce 1 phút/IP)
const ipCache = new Map();
const DEBOUNCE_MS = 60 * 1000; // 1 phút

const visitorLogger = async (req, res, next) => {
  try {
    // Lấy IP thật (qua proxy/CDN của Vercel/Render)
    const ip =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.headers['x-real-ip'] ||
      req.connection?.remoteAddress ||
      req.socket?.remoteAddress ||
      'unknown';

    // Bỏ qua các route API nội bộ và health check
    const skipPaths = ['/health', '/favicon.ico', '/api/health'];
    if (skipPaths.includes(req.path)) return next();

    // Debounce: không ghi lại nếu cùng IP trong vòng 1 phút
    const cacheKey = `${ip}:${req.path}`;
    const lastLog = ipCache.get(cacheKey);
    if (lastLog && Date.now() - lastLog < DEBOUNCE_MS) {
      return next();
    }
    ipCache.set(cacheKey, Date.now());

    // Lấy thông tin user agent
    const userAgent = req.headers['user-agent'] || 'unknown';
    const referer = req.headers['referer'] || '';
    const method = req.method;
    const path = req.originalUrl || req.path;

    // Detect thiết bị cơ bản
    const isMobile = /mobile|android|iphone|ipad|phone/i.test(userAgent);
    const isBot = /bot|crawler|spider|scrapy|wget|curl/i.test(userAgent);

    // Ghi vào database (async, không block response)
    AccessLog.create({
      ip,
      userAgent,
      method,
      path,
      referer,
      isMobile,
      isBot,
      timestamp: new Date(),
    }).catch(err => console.error('IP Log error (non-critical):', err.message));

  } catch (err) {
    // Không được để lỗi log làm crash app
    console.error('visitorLogger error:', err.message);
  }

  next();
};

module.exports = visitorLogger;
