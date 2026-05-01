const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const WatchRecord = require('../models/WatchRecord');
const axios = require('axios');

const OPHIM_API = 'https://ophim1.com/api';

// Track movie watch
router.post('/:movieId/track', protect, async (req, res, next) => {
  try {
    const { duration, rating, completed, movieData } = req.body;
    
    const record = await WatchRecord.findOneAndUpdate(
      { userId: req.user.id, movieId: req.params.movieId },
      {
        userId: req.user.id,
        movieId: req.params.movieId,
        movieData,
        duration,
        rating,
        completed,
        watchedAt: Date.now()
      },
      { upsert: true, new: true }
    );

    res.json({ success: true, data: record });
  } catch (error) {
    next(error);
  }
});

// Get recommendations based on watch history
router.get('/recommendations', protect, async (req, res, next) => {
  try {
    const limit = req.query.limit || 12;
    
    // Get watch history
    const watchHistory = await WatchRecord.find({ userId: req.user.id })
      .sort({ watchedAt: -1 })
      .limit(10);

    if (watchHistory.length === 0) {
      return res.json({ success: true, data: [] });
    }

    // Extract genres from watch history
    const genreCounts = {};
    watchHistory.forEach(record => {
      if (record.movieData?.genre) {
        record.movieData.genre.forEach(genre => {
          genreCounts[genre] = (genreCounts[genre] || 0) + 1;
        });
      }
    });

    // Get top genres
    const topGenres = Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([genre]) => genre);

    if (topGenres.length === 0) {
      return res.json({ success: true, data: [] });
    }

    // Fetch movies by top genres from ophim
    const recommendations = [];
    const watchedIds = new Set(watchHistory.map(w => w.movieId));

    for (const genre of topGenres) {
      try {
        const genreResponse = await axios.get(`${OPHIM_API}/v1/category/${genre}?limit=${limit}`);
        if (genreResponse.data?.data?.items) {
          genreResponse.data.data.items.forEach(movie => {
            if (!watchedIds.has(movie._id)) {
              recommendations.push({
                ...movie,
                recommendedReason: `Dựa trên thể loại "${genre}"`
              });
            }
          });
        }
      } catch (error) {
        console.error(`Error fetching genre ${genre}:`, error.message);
      }
    }

    // Remove duplicates
    const uniqueRecommendations = Array.from(
      new Map(recommendations.map(r => [r._id, r])).values()
    ).slice(0, limit);

    res.json({ success: true, data: uniqueRecommendations });
  } catch (error) {
    next(error);
  }
});

// Get watch history
router.get('/history', protect, async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 20;
    const skip = (page - 1) * limit;

    const total = await WatchRecord.countDocuments({ userId: req.user.id });
    const history = await WatchRecord.find({ userId: req.user.id })
      .sort({ watchedAt: -1 })
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      data: history,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    next(error);
  }
});

// Get watch stats
router.get('/stats', protect, async (req, res, next) => {
  try {
    const totalWatched = await WatchRecord.countDocuments({ userId: req.user.id });
    const totalDuration = await WatchRecord.aggregate([
      { $match: { userId: req.user.id } },
      { $group: { _id: null, total: { $sum: '$duration' } } }
    ]);

    const favoriteGenres = await WatchRecord.aggregate([
      { $match: { userId: req.user.id } },
      { $unwind: '$movieData.genre' },
      { $group: { _id: '$movieData.genre', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 5 }
    ]);

    res.json({
      success: true,
      data: {
        totalWatched,
        totalDuration: totalDuration[0]?.total || 0,
        favoriteGenres
      }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;