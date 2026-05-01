const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// ❌ Không dùng fallback hardcode nữa — bắt buộc phải có JWT_SECRET trong .env
if (!process.env.JWT_SECRET) {
    throw new Error('FATAL: JWT_SECRET không được đặt trong .env! Hãy thêm JWT_SECRET vào file .env');
}
const JWT_SECRET = process.env.JWT_SECRET;

// Rate limiter: tối đa 10 requests / 15 phút / IP cho các route auth
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 phút
    max: 10,
    message: { success: false, message: 'Quá nhiều yêu cầu, vui lòng thử lại sau 15 phút.' },
    standardHeaders: true,
    legacyHeaders: false,
});

// Validation rules
const registerValidation = [
    body('username')
        .trim()
        .isLength({ min: 3, max: 30 })
        .withMessage('Tên đăng nhập phải từ 3 đến 30 ký tự')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Tên đăng nhập chỉ được chứa chữ cái, số và dấu gạch dưới'),
    body('password')
        .isLength({ min: 6 })
        .withMessage('Mật khẩu phải có ít nhất 6 ký tự'),
];

const loginValidation = [
    body('username').trim().notEmpty().withMessage('Vui lòng nhập tên đăng nhập'),
    body('password').notEmpty().withMessage('Vui lòng nhập mật khẩu'),
];

// Helper: lấy validation errors và trả về response
const handleValidationErrors = (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: errors.array()[0].msg, // Lấy lỗi đầu tiên
            errors: errors.array(),
        });
    }
    return null;
};

// ─── Đăng Ký ─────────────────────────────────────────────────────────────────
router.post('/register', authLimiter, registerValidation, async (req, res, next) => {
    try {
        const validationError = handleValidationErrors(req, res);
        if (validationError) return;

        const { username, password } = req.body;

        const existingUser = await User.findOne({ username: username.toLowerCase() });
        if (existingUser) {
            return res.status(409).json({ success: false, message: 'Tên đăng nhập đã tồn tại!' });
        }

        const salt = await bcrypt.genSalt(12); // tăng từ 10 lên 12 vòng
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            username: username.toLowerCase(), // lưu lowercase để đồng nhất
            password: hashedPassword,
        });
        await newUser.save();

        res.status(201).json({ success: true, message: 'Đăng ký thành công!' });
    } catch (error) {
        next(error); // Chuyển lỗi sang global error handler
    }
});

// ─── Đăng Nhập ───────────────────────────────────────────────────────────────
router.post('/login', authLimiter, loginValidation, async (req, res, next) => {
    try {
        const validationError = handleValidationErrors(req, res);
        if (validationError) return;

        const { username, password } = req.body;

        // IMPORTANT: select password if using Mongoose query; support mocked findOne returning a Promise
        const maybeQuery = User.findOne({ username: username.toLowerCase() });
        let user;
        if (maybeQuery && typeof maybeQuery.then === 'function') {
            user = await maybeQuery;
        } else if (maybeQuery && typeof maybeQuery.select === 'function') {
            user = await maybeQuery.select('+password');
        } else {
            user = maybeQuery;
        }
        if (!user) {
            return res.status(401).json({ success: false, message: 'Tài khoản hoặc mật khẩu không đúng!' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Tài khoản hoặc mật khẩu không đúng!' });
        }

        const token = jwt.sign(
            { id: user._id, role: user.role },
            JWT_SECRET,
            { expiresIn: '7d' } // tăng lên 7 ngày cho tiện dùng
        );

        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                username: user.username,
                role: user.role,
            },
        });
    } catch (error) {
        next(error);
    }
});

// ─── Lấy Thông Tin Cá Nhân ───────────────────────────────────────────────────
router.get('/me', protect, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });
        }
        res.json({ success: true, data: user });
    } catch (error) {
        next(error);
    }
});

// ─── Lấy/Cập Nhật Profile ───────────────────────────────────────────────────
router.get('/profile', protect, async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        if (!user) {
            return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });
        }
        res.json(user);
    } catch (error) {
        next(error);
    }
});

router.put('/profile', protect, async (req, res, next) => {
    try {
        const { name, avatar, bio, favoriteGenres } = req.body;
        const user = await User.findByIdAndUpdate(
            req.user.id,
            { name, avatar, bio, favoriteGenres },
            { new: true, runValidators: true }
        ).select('-password');
        if (!user) {
            return res.status(404).json({ success: false, message: 'Người dùng không tồn tại' });
        }
        res.json(user);
    } catch (error) {
        next(error);
    }
});

module.exports = router;
