const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
    cinemaId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Cinema',
        required: true
    },
    name: {
        type: String,
        required: [true, 'Tên phòng chiếu là bắt buộc']
    },
    roomType: {
        type: String,
        enum: ['2D', '3D', 'IMAX'],
        default: '2D'
    },
    totalSeats: {
        type: Number,
        required: true
    }
});

module.exports = mongoose.model('Room', roomSchema);
