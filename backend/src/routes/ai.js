const express = require('express');
const router = express.Router();
const History = require('../models/History');
const axios = require('axios');
const jwt = require('jsonwebtoken');

// Helper để lấy user từ token (không bắt buộc login)
const getOptionalUser = (req) => {
  const token = req.header('x-auth-token');
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    return decoded.user;
  } catch (err) {
    return null;
  }
};

// @route   GET api/ai/recommendations
// @desc    Gợi ý phim dựa trên lịch sử xem của người dùng
router.get('/recommendations', async (req, res) => {
  try {
    const user = getOptionalUser(req);
    let preferredGenres = [];

    if (user) {
      // 1. Lấy lịch sử xem của người dùng cụ thể
      const history = await History.find({ user: user.id }).sort({ watchedAt: -1 }).limit(10);
      
      if (history.length > 0) {
        // 2. Thống kê thể loại yêu thích
        const allGenres = history.reduce((acc, curr) => acc.concat(curr.genres || []), []);
        const genreCounts = allGenres.reduce((acc, genre) => {
          acc[genre] = (acc[genre] || 0) + 1;
          return acc;
        }, {});
        
        preferredGenres = Object.entries(genreCounts)
          .sort((a, b) => b[1] - a[1])
          .map(entry => entry[0]);
      }
    }

    // 3. Gọi API Ophim để lấy phim theo thể loại yêu thích nhất
    const targetGenre = preferredGenres[0] || 'hanh-dong';
    const response = await axios.get(`https://ophim1.com/v1/api/the-loai/${targetGenre}`);
    
    // 4. Trộn thêm một ít phim mới nhất để đa dạng
    const latestRes = await axios.get('https://ophim1.com/v1/api/danh-sach/phim-moi-cap-nhat?page=1');
    const recommendations = [
        ...(response.data?.data?.items || []).slice(0, 10),
        ...(latestRes.data?.data?.items || []).slice(0, 5)
    ];

    // Xáo trộn ngẫu nhiên
    res.json(recommendations.sort(() => Math.random() - 0.5));
  } catch (err) {
    console.error('AI Rec Error:', err);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/ai/top-rated
// @desc    Lấy phim có đánh giá cao nhất từ hệ thống
router.get('/top-rated', async (req, res) => {
  try {
    const Comment = require('../models/Comment');
    const topRated = await Comment.aggregate([
      { $group: { 
          _id: "$movieSlug", 
          avgRating: { $avg: "$rating" },
          movieName: { $first: "$movieSlug" }
      } },
      { $sort: { avgRating: -1 } },
      { $limit: 10 }
    ]);
    res.json(topRated);
  } catch (err) {
    res.status(500).send('Server Error');
  }
});

module.exports = router;
