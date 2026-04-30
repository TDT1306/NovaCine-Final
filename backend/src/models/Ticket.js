const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
    bookingId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Booking',
        required: true
    },
    seatId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Seat',
        required: true
    },
    qrCode: {
        type: String,
        unique: true
    },
    finalPrice: {
        type: Number,
        required: true
    }
});

module.exports = mongoose.model('Ticket', ticketSchema);
