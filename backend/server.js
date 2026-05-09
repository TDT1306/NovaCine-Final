const express = require('express');
const http = require('http');
const cors = require('cors');
const morgan = require('morgan');
const helmet = require('helmet');
const xss = require('xss-clean');
require('dotenv').config();

const connectDB = require('./src/config/db');
const { initSocket } = require('./src/config/socket');
const { connectRabbitMQ } = require('./src/config/rabbitmq');
const { startOrderConsumer } = require('./src/services/orderConsumer');
const errorHandler = require('./src/middleware/errorHandler');
const visitorLogger = require('./src/middleware/visitorLogger');

// ─── Initialize App ──────────────────────────────────────────────────────────
const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// ─── Connect Services ─────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
    (async () => {
        await connectDB();
        await connectRabbitMQ();
        await startOrderConsumer();
    })();
}

// ─── Initialize Socket.io ────────────────────────────────────────────────────
initSocket(server);

// ─── Middleware ───────────────────────────────────────────────────────────────
const rateLimit = require('express-rate-limit');

// Giới hạn 100 yêu cầu mỗi 15 phút từ 1 địa chỉ IP để chống spam
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { success: false, message: 'Anh truy cập quá nhanh, vui lòng đợi một chút nhé!' }
});

app.use(limiter);
app.use(cors({
  origin: '*', // Chấp nhận mọi nguồn (Web Replit + App Mobile)
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Set security HTTP headers
app.use(helmet());

// Prevent XSS attacks
app.use(xss());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
// Ghi lại IP tất cả người truy cập (public + private)
app.use(visitorLogger);

// Health check — Render.com dùng để kiểm tra server còn sống
app.get('/health', (req, res) => res.json({ status: 'ok', uptime: Math.floor(process.uptime()) + 's', timestamp: new Date().toISOString() }));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

// ─── Routes ───────────────────────────────────────────────────────────────────

// Legacy & Auth Routes (Mapped to src)
app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/comments', require('./src/routes/comments'));
app.use('/api/history', require('./src/routes/history'));
app.use('/api/admin', require('./src/routes/admin'));
app.use('/api/ai-personalized', require('./src/routes/aiRoutes'));
app.use('/api/social-system', require('./src/routes/socialRoutes'));
app.use('/api/gamification', require('./src/routes/gamificationRoutes'));
app.use('/api/content-media', require('./src/routes/mediaRoutes'));

// New Cinema Routes
app.use('/api/movies', require('./src/routes/movieRoutes'));
app.use('/api/showtimes', require('./src/routes/showtimeRoutes'));
app.use('/api/bookings', require('./src/routes/bookingRoutes'));
app.use('/api/cinemas', require('./src/routes/cinemaRoutes'));

// Stats: Admin xem danh sách IP người truy cập
const AccessLog = require('./src/models/AccessLog');
app.get('/api/admin/visitors', async (req, res) => {
  try {
    const total = await AccessLog.countDocuments();
    const today = await AccessLog.countDocuments({ timestamp: { $gte: new Date(new Date().setHours(0,0,0,0)) } });
    const recent = await AccessLog.find({ isBot: false }).sort({ timestamp: -1 }).limit(50).select('ip isMobile path timestamp userAgent');
    const uniqueIPs = await AccessLog.distinct('ip');
    res.json({ total, today, uniqueVisitors: uniqueIPs.length, recent });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ success: false, message: `Route ${req.method} ${req.url} không tồn tại` });
});

// Global Error Handler
app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
    server.listen(PORT, '0.0.0.0', () => {
        console.log(`🚀 NovaCine Server running on port ${PORT}`);
        console.log(`📡 WebSocket enabled for Real-time Seat Locking`);
    });
}

module.exports = app;
