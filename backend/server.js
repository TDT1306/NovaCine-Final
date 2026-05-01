const express = require('express');
const http = require('http');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const connectDB = require('./src/config/db');
const { initSocket } = require('./src/config/socket');
const { connectRabbitMQ } = require('./src/config/rabbitmq');
const { startOrderConsumer } = require('./src/services/orderConsumer');
const errorHandler = require('./src/middleware/errorHandler');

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
app.use(cors());
app.use(express.json());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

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
