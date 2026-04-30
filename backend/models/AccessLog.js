const mongoose = require('mongoose');

const AccessLogSchema = new mongoose.Schema({
  ip: String,
  path: String,
  method: String,
  status: Number,
  user: String,
  meta: mongoose.Schema.Types.Mixed,
}, { timestamps: true });

module.exports = mongoose.models.AccessLog || mongoose.model('AccessLog', AccessLogSchema);
