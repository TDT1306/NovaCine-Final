const express = require('express');
const router = express.Router();
const History = require('../models/History');
const { authMiddleware: auth } = require('../middleware/authMiddleware');

// @route   GET api/history
// @desc    Get user's view history
router.get('/', auth, async (req, res) => {
  try {
    const history = await History.find({ user: req.user.id })
      .sort({ watchedAt: -1 })
      .limit(20);
    res.json(history);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/history
// @desc    Add or update movie in history
router.post('/', auth, async (req, res) => {
  const { movieSlug, movieName, thumbUrl, genres } = req.body;

  try {
    // Sử dụng upsert để cập nhật watchedAt nếu đã tồn tại
    const history = await History.findOneAndUpdate(
      { user: req.user.id, movieSlug },
      { movieName, thumbUrl, genres, watchedAt: Date.now() },
      { upsert: true, new: true }
    );
    res.json(history);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
