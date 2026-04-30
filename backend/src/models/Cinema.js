const mongoose = require('mongoose');

const cinemaSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Tên rạp là bắt buộc'],
        unique: true
    },
    address: {
        type: String,
        required: [true, 'Địa chỉ rạp là bắt buộc']
    },
    location: {
        type: String // Tỉnh thành
    },
    coordinates: {
        lat: Number,
        lng: Number
    },
    image: {
        type: String // URL ảnh poster rạp
    },
    basePrice: {
        type: Number,
        default: 100000
    }
});

module.exports = mongoose.model('Cinema', cinemaSchema);
