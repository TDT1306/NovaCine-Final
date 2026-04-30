const mongoose = require('mongoose');

const historySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  movieSlug: {
    type: String,
    required: true
  },
  movieName: {
    type: String,
    required: true
  },
  thumbUrl: {
    type: String
  },
  genres: [String],
  watchedAt: {
    type: Date,
    default: Date.now
  }
});

// Đảm bảo mỗi user chỉ có 1 bản ghi lịch sử cho 1 phim, nếu xem lại thì cập nhật thời gian
historySchema.index({ user: 1, movieSlug: 1 }, { unique: true });

module.exports = mongoose.model('History', historySchema);
