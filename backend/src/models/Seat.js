const mongoose = require('mongoose');

const seatSchema = new mongoose.Schema({
    roomId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Room',
        required: true
    },
    row: {
        type: String,
        required: true // Ví dụ: 'A', 'B', 'C'
    },
    column: {
        type: Number,
        required: true // Ví dụ: 1, 2, 3
    },
    type: {
        type: String,
        enum: ['STANDARD', 'VIP', 'COUPLE'],
        default: 'STANDARD'
    },
    priceFactor: {
        type: Number,
        default: 1.0 // Hệ số nhân giá (ví dụ VIP nhân 1.5)
    }
});

module.exports = mongoose.model('Seat', seatSchema);
