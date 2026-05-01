const mongoose = require('mongoose');

const AccessLogSchema = new mongoose.Schema({
  ip:        { type: String, index: true },
  userAgent: { type: String },
  method:    { type: String },
  path:      { type: String },
  referer:   { type: String },
  isMobile:  { type: Boolean, default: false },
  isBot:     { type: Boolean, default: false },
  status:    { type: Number },
  user:      { type: String },
  country:   { type: String },
  timestamp: { type: Date, default: Date.now, index: true },
}, { timestamps: true });

// Index để admin có thể query nhanh theo IP hoặc thời gian
AccessLogSchema.index({ ip: 1, timestamp: -1 });
AccessLogSchema.index({ timestamp: -1 });

module.exports = mongoose.models.AccessLog || mongoose.model('AccessLog', AccessLogSchema);
