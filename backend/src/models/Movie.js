const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Tên phim là bắt buộc'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Mô tả phim là bắt buộc']
    },
    duration: {
        type: Number,
        required: [true, 'Thời lượng phim (phút) là bắt buộc']
    },
    releaseDate: {
        type: Date
    },
    genre: [{
        type: String
    }],
    rating: {
        type: Number,
        default: 0,
        min: 0,
        max: 10
    },
    posterUrl: {
        type: String,
        default: 'no-poster.jpg'
    },
    trailerUrl: {
        type: String
    },
    status: {
        type: String,
        enum: ['COMING_SOON', 'SHOWING', 'ENDED'],
        default: 'COMING_SOON'
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('Movie', movieSchema);
