const mongoose = require('mongoose');

const watchRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  movieId: {
    type: String,
    required: true
  },
  movieData: {
    name: String,
    genre: [String],
    country: [String],
    year: Number,
    slug: String
  },
  watchedAt: {
    type: Date,
    default: Date.now
  },
  duration: Number, // milliseconds watched
  rating: Number, // 1-5 star rating
  completed: Boolean
});

// Index for efficient queries
watchRecordSchema.index({ userId: 1, movieId: 1 });
watchRecordSchema.index({ userId: 1, watchedAt: -1 });

module.exports = mongoose.model('WatchRecord', watchRecordSchema);