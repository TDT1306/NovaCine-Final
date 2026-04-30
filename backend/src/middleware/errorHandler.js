/**
 * Global error handling middleware.
 * Catches all errors passed via next(err) and returns a consistent JSON response.
 */
const errorHandler = (err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Lỗi máy chủ nội bộ';

    // Log lỗi ra console (có thể tích hợp Winston/Sentry sau)
    if (statusCode >= 500) {
        console.error(`[ERROR] ${req.method} ${req.url} → ${statusCode}: ${message}`);
        console.error(err.stack);
    } else {
        console.warn(`[WARN] ${req.method} ${req.url} → ${statusCode}: ${message}`);
    }

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};

module.exports = errorHandler;
