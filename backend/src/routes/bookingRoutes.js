const express = require('express');
const router = express.Router();
const { createBooking, payBooking, applyVoucher } = require('../controllers/bookingController');
// const { protect } = require('../middleware/authMiddleware'); // Cần middleware auth

// Giả lập protect nếu chưa có
const protect = (req, res, next) => {
    // Logic auth thật sẽ ở đây
    req.user = { id: '65e123456789012345678901' }; // Mock User ID
    next();
};

router.route('/')
    .post(protect, createBooking);

router.route('/:id/pay')
    .post(protect, payBooking);

router.route('/apply-voucher')
    .post(protect, applyVoucher);

module.exports = router;
