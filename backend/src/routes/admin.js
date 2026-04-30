const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const User = require('../../models/User');
const History = require('../models/History');
const { autoGenerateSchedule } = require('../controllers/adminController');

// @route   POST api/admin/generate-schedule
// @desc    Tự động tạo lịch chiếu thông minh
router.post('/generate-schedule', autoGenerateSchedule);
// @desc    Lấy thống kê tổng quan cho Dashboard
router.get('/stats', async (req, res) => {
  try {
    const totalComments = await Comment.countDocuments();
    const totalUsers = await User.countDocuments();
    const totalViews = await History.countDocuments();
    
    // Thống kê phim được xem nhiều nhất (Top 5)
    const topMovies = await History.aggregate([
      { $group: { _id: "$movieName", count: { $sum: 1 }, slug: { $first: "$movieSlug" } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      totalComments,
      totalUsers,
      totalViews,
      topMovies
    });
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   GET api/admin/comments
// @desc    Lấy danh sách tất cả bình luận để quản lý
router.get('/comments', async (req, res) => {
  try {
    const comments = await Comment.find()
      .populate('user', ['username', 'email'])
      .sort({ createdAt: -1 });
    res.json(comments);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/admin/comments/:id
// @desc    Xóa bình luận vi phạm
router.delete('/comments/:id', async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ msg: 'Comment not found' });

    await Comment.findByIdAndDelete(req.params.id);
    res.json({ msg: 'Đã xóa bình luận thành công' });
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;
