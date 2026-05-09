const mongoose = require('mongoose');

const AccessLogSchema = new mongoose.Schema({
    ip: { type: String, required: true },
    userAgent: { type: String },
    method: { type: String },
    path: { type: String },
    referer: { type: String },
    isMobile: { type: Boolean, default: false },
    isBot: { type: Boolean, default: false },
    country: { type: String, default: 'Unknown' },
    city: { type: String, default: 'Unknown' },
    countryCode: { type: String, default: '??' },
    lat: { type: Number },
    lon: { type: Number },
    timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('AccessLog', AccessLogSchema);
