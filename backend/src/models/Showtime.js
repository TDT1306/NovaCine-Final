const mongoose = require('mongoose');

const showtimeSchema = new mongoose.Schema({
    movieId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Movie',
        required: true
    },
    roomId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Room',
        required: true
    },
    startTime: {
        type: Date,
        required: true
    },
    endTime: {
        type: Date,
        required: true
    },
    format: {
        type: String,
        enum: ['2D', '3D', 'IMAX'],
        default: '2D'
    },
    basePrice: {
        type: Number,
        required: true
    }
});

module.exports = mongoose.model('Showtime', showtimeSchema);
