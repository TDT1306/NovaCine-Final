const scheduleService = require('../services/scheduleService');

// @desc    Tự động tạo lịch chiếu cho một ngày
// @route   POST /api/admin/generate-schedule
// @access  Private/Admin
exports.autoGenerateSchedule = async (req, res, next) => {
    try {
        const { date } = req.body;
        const targetDate = date ? new Date(date) : new Date();

        const showtimes = await scheduleService.generateDailySchedule(targetDate);

        res.status(201).json({
            success: true,
            count: showtimes.length,
            message: `Đã tự động tạo ${showtimes.length} suất chiếu cho ngày ${targetDate.toLocaleDateString()}`,
            data: showtimes
        });
    } catch (error) {
        next(error);
    }
};
