const mongoose = require('mongoose');

const shareSchema = new mongoose.Schema({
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
    slug: String,
    thumb_url: String,
    genre: [String]
  },
  platform: {
    type: String,
    enum: ['facebook', 'twitter', 'whatsapp', 'email', 'direct-link'],
    required: true
  },
  message: String,
  sharedWith: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Share', shareSchema);