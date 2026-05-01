// ─── Audit Logging System ───
const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  username: String,
  action: {
    type: String,
    enum: [
      'LOGIN',
      'LOGOUT',
      'REGISTER',
      'UPDATE_PROFILE',
      'CREATE_BOOKING',
      'CANCEL_BOOKING',
      'PAYMENT_SUCCESS',
      'PAYMENT_FAILED',
      'CREATE_MOVIE',
      'UPDATE_MOVIE',
      'DELETE_MOVIE',
      'CREATE_SHOWTIME',
      'DELETE_SHOWTIME',
      'ADMIN_ACCESS',
      'PERMISSION_DENIED',
      'ACCOUNT_LOCKED',
      'PASSWORD_CHANGED',
      '2FA_ENABLED',
      '2FA_DISABLED',
    ],
    required: true,
  },
  resource: {
    type: String,
    enum: ['user', 'booking', 'movie', 'showtime', 'payment', 'admin'],
  },
  resourceId: String,
  ipAddress: String,
  userAgent: String,
  deviceId: String,
  status: {
    type: String,
    enum: ['SUCCESS', 'FAILURE'],
    default: 'SUCCESS',
  },
  details: mongoose.Schema.Types.Mixed,
  error: String,
  timestamp: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

// Index for efficient queries
auditLogSchema.index({ userId: 1, timestamp: -1 });
auditLogSchema.index({ action: 1, timestamp: -1 });
auditLogSchema.index({ ipAddress: 1, timestamp: -1 });

const AuditLog = mongoose.model('AuditLog', auditLogSchema);

/**
 * Log audit event
 */
const logAudit = async (auditData) => {
  try {
    const log = new AuditLog({
      userId: auditData.userId,
      username: auditData.username,
      action: auditData.action,
      resource: auditData.resource,
      resourceId: auditData.resourceId,
      ipAddress: auditData.ipAddress,
      userAgent: auditData.userAgent,
      deviceId: auditData.deviceId,
      status: auditData.status || 'SUCCESS',
      details: auditData.details,
      error: auditData.error,
    });

    await log.save();
    return log;
  } catch (error) {
    console.error('Failed to log audit:', error);
  }
};

/**
 * Get audit logs for user
 */
const getUserAuditLogs = async (userId, limit = 50, skip = 0) => {
  try {
    const logs = await AuditLog.find({ userId })
      .sort({ timestamp: -1 })
      .limit(limit)
      .skip(skip);

    const total = await AuditLog.countDocuments({ userId });

    return {
      success: true,
      data: logs,
      pagination: {
        total,
        limit,
        skip,
        pages: Math.ceil(total / limit),
      },
    };
  } catch (error) {
    throw new Error(`Failed to fetch audit logs: ${error.message}`);
  }
};

/**
 * Get audit logs by action
 */
const getAuditLogsByAction = async (action, limit = 50, skip = 0) => {
  try {
    const logs = await AuditLog.find({ action })
      .sort({ timestamp: -1 })
      .limit(limit)
      .skip(skip);

    return {
      success: true,
      data: logs,
    };
  } catch (error) {
    throw new Error(`Failed to fetch audit logs: ${error.message}`);
  }
};

/**
 * Get audit logs by IP address (security analysis)
 */
const getAuditLogsByIP = async (ipAddress, limit = 50) => {
  try {
    const logs = await AuditLog.find({ ipAddress })
      .sort({ timestamp: -1 })
      .limit(limit);

    return {
      success: true,
      data: logs,
    };
  } catch (error) {
    throw new Error(`Failed to fetch audit logs: ${error.message}`);
  }
};

/**
 * Detect suspicious activity
 */
const detectSuspiciousActivity = async (userId, timeWindow = 60 * 5) => {
  try {
    const since = new Date(Date.now() - timeWindow * 1000);

    const logs = await AuditLog.find({
      userId,
      timestamp: { $gte: since },
      action: { $in: ['LOGIN', 'PERMISSION_DENIED', 'ACCOUNT_LOCKED'] },
    });

    const suspiciousCount = logs.filter(
      log => log.action === 'PERMISSION_DENIED' || log.action === 'ACCOUNT_LOCKED'
    ).length;

    return {
      suspicious: suspiciousCount > 3,
      suspiciousCount,
      totalLogs: logs.length,
      logs,
    };
  } catch (error) {
    throw new Error(`Failed to detect suspicious activity: ${error.message}`);
  }
};

module.exports = {
  AuditLog,
  logAudit,
  getUserAuditLogs,
  getAuditLogsByAction,
  getAuditLogsByIP,
  detectSuspiciousActivity,
};