const mongoose = require('mongoose');

const MovieSchema = new mongoose.Schema({
    id: { type: Number, required: true, unique: true },
    title: { type: String, required: true },
    description: { type: String },
    poster: { type: String },
    year: { type: Number },
    rating: { type: Number },
    trailer_url: { type: String },
    video_url: { type: String },
    category: { type: String }
});

module.exports = mongoose.model('Movie', MovieSchema);
