const AccessLog = require('../models/AccessLog');
const axios = require('axios');

// In-memory cache cho log (debounce)
const ipCache = new Map();
const DEBOUNCE_MS = 60 * 1000;

// In-memory cache cho Geolocation (cache 24h)
const geoCache = new Map();

const visitorLogger = async (req, res, next) => {
  try {
    const ip =
      req.headers['x-forwarded-for']?.split(',')[0]?.trim() ||
      req.headers['x-real-ip'] ||
      req.connection?.remoteAddress ||
      'unknown';

    // Bỏ qua các route không cần thiết
    if (req.path.startsWith('/admin') || req.path.includes('favicon')) return next();

    // Debounce log
    const cacheKey = `${ip}:${req.path}`;
    const lastLog = ipCache.get(cacheKey);
    if (lastLog && Date.now() - lastLog < DEBOUNCE_MS) return next();
    ipCache.set(cacheKey, Date.now());

    const userAgent = req.headers['user-agent'] || 'unknown';
    const isMobile = /mobile|android|iphone|ipad|phone/i.test(userAgent);
    const isBot = /bot|crawler|spider/i.test(userAgent);
    
    // Lấy Geolocation (Async)
    let geoData = geoCache.get(ip) || { country: 'Unknown', city: 'Unknown', countryCode: '??' };
    
    if (ip !== 'unknown' && ip !== '::1' && ip !== '127.0.0.1' && !geoCache.has(ip)) {
        try {
            const response = await axios.get(`http://ip-api.com/json/${ip}?fields=status,country,city,countryCode,lat,lon`);
            if (response.data && response.data.status === 'success') {
                geoData = {
                    country: response.data.country,
                    city: response.data.city,
                    countryCode: response.data.countryCode,
                    lat: response.data.lat,
                    lon: response.data.lon
                };
                geoCache.set(ip, geoData);
            }
        } catch (e) {
            // Thất bại thì dùng default
        }
    }

    AccessLog.create({
      ip,
      userAgent,
      method: req.method,
      path: req.originalUrl || req.path,
      referer: req.headers['referer'] || '',
      isMobile,
      isBot,
      ...geoData,
      timestamp: new Date(),
    }).catch(() => {});

  } catch (err) {
    console.error('visitorLogger error:', err.message);
  }

  next();
};

module.exports = visitorLogger;
