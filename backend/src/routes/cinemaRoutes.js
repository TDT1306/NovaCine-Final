const express = require('express');
const router = express.Router();
const Cinema = require('../models/Cinema');

// @desc    Lấy danh sách tất cả rạp phim
// @route   GET /api/cinemas
router.get('/', async (req, res, next) => {
    try {
        const cinemas = await Cinema.find();
        res.status(200).json({
            success: true,
            count: cinemas.length,
            data: cinemas
        });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
