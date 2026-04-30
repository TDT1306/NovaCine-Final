const mongoose = require('mongoose');

const AccessLogSchema = new mongoose.Schema({
    ipAddress: { type: String, required: true },
    userAgent: { type: String },
    method: { type: String },
    url: { type: String },
    timestamp: { type: Date, default: Date.now },
});

module.exports = mongoose.model('AccessLog', AccessLogSchema);
