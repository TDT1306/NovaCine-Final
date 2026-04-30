const jwt = require('jsonwebtoken');

/**
 * Middleware xác thực JWT token.
 * Gắn vào routes cần đăng nhập: router.get('/protected', authMiddleware, handler)
 */
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ success: false, message: 'Chưa đăng nhập. Vui lòng cung cấp token.' });
    }

    const token = authHeader.split(' ')[1];
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        return res.status(401).json({ success: false, message: 'Token không hợp lệ hoặc đã hết hạn.' });
    }
};

/**
 * Middleware kiểm tra quyền admin.
 * Dùng sau authMiddleware: router.delete('/admin/movie', authMiddleware, adminMiddleware, handler)
 */
const adminMiddleware = (req, res, next) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({ success: false, message: 'Bạn không có quyền thực hiện thao tác này.' });
    }
    next();
};

module.exports = { authMiddleware, adminMiddleware };
