// ─── Device & Session Management ───
const mongoose = require('mongoose');
const { setAsync, getAsync, delAsync, hincrbyAsync, hgetAsync } = require('../config/redis');

const deviceSessionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  deviceId: {
    type: String,
    required: true,
  },
  deviceName: String,
  deviceType: {
    type: String,
    enum: ['MOBILE', 'TABLET', 'DESKTOP', 'UNKNOWN'],
    default: 'UNKNOWN',
  },
  browser: String,
  os: String,
  ipAddress: String,
  lastActivity: {
    type: Date,
    default: Date.now,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  loginTime: {
    type: Date,
    default: Date.now,
  },
  logoutTime: Date,
  location: {
    country: String,
    city: String,
    latitude: Number,
    longitude: Number,
  },
});

// Index for efficient queries
deviceSessionSchema.index({ userId: 1, isActive: 1 });
deviceSessionSchema.index({ lastActivity: -1 });

const DeviceSession = mongoose.model('DeviceSession', deviceSessionSchema);

/**
 * Register device
 */
const registerDevice = async (userId, deviceData) => {
  try {
    const device = new DeviceSession({
      userId,
      deviceId: deviceData.deviceId,
      deviceName: deviceData.deviceName,
      deviceType: deviceData.deviceType,
      browser: deviceData.browser,
      os: deviceData.os,
      ipAddress: deviceData.ipAddress,
      location: deviceData.location,
    });

    await device.save();

    // Cache in Redis for quick access
    const key = `device:${userId}:${deviceData.deviceId}`;
    await setAsync(key, JSON.stringify(device));

    return {
      success: true,
      device,
    };
  } catch (error) {
    throw new Error(`Failed to register device: ${error.message}`);
  }
};

/**
 * Update last activity
 */
const updateLastActivity = async (userId, deviceId) => {
  try {
    await DeviceSession.findOneAndUpdate(
      { userId, deviceId },
      { lastActivity: Date.now() }
    );

    return { success: true };
  } catch (error) {
    throw new Error(`Failed to update activity: ${error.message}`);
  }
};

/**
 * Get all active sessions for user
 */
const getUserSessions = async (userId) => {
  try {
    const sessions = await DeviceSession.find({
      userId,
      isActive: true,
    }).sort({ lastActivity: -1 });

    return {
      success: true,
      sessions,
      count: sessions.length,
    };
  } catch (error) {
    throw new Error(`Failed to fetch sessions: ${error.message}`);
  }
};

/**
 * Logout from specific device
 */
const logoutDevice = async (userId, deviceId) => {
  try {
    const device = await DeviceSession.findOneAndUpdate(
      { userId, deviceId },
      {
        isActive: false,
        logoutTime: Date.now(),
      },
      { new: true }
    );

    // Remove from cache
    const key = `device:${userId}:${deviceId}`;
    await delAsync(key);

    return {
      success: true,
      message: 'Device logged out',
      device,
    };
  } catch (error) {
    throw new Error(`Failed to logout device: ${error.message}`);
  }
};

/**
 * Logout from all devices (except current)
 */
const logoutAllOtherDevices = async (userId, currentDeviceId) => {
  try {
    const devices = await DeviceSession.updateMany(
      {
        userId,
        deviceId: { $ne: currentDeviceId },
        isActive: true,
      },
      {
        isActive: false,
        logoutTime: Date.now(),
      }
    );

    return {
      success: true,
      message: 'Logged out from all other devices',
      loggedOut: devices.modifiedCount,
    };
  } catch (error) {
    throw new Error(`Failed to logout all devices: ${error.message}`);
  }
};

/**
 * Detect suspicious login activity
 */
const detectSuspiciousLogin = async (userId, deviceData) => {
  try {
    const recentSessions = await DeviceSession.find({
      userId,
      loginTime: {
        $gte: new Date(Date.now() - 60 * 60 * 1000), // Last hour
      },
    });

    const ipChanges = new Set(recentSessions.map(s => s.ipAddress));
    const locationChanges = recentSessions.filter(
      s => s.location?.country !== deviceData.location?.country
    ).length;

    const isSuspicious =
      ipChanges.size > 3 || // More than 3 different IPs in last hour
      locationChanges > 0; // Location changed from previous login

    return {
      suspicious: isSuspicious,
      ipChanges: ipChanges.size,
      locationChanges,
      recentSessions: recentSessions.length,
    };
  } catch (error) {
    throw new Error(`Failed to detect suspicious login: ${error.message}`);
  }
};

module.exports = {
  DeviceSession,
  registerDevice,
  updateLastActivity,
  getUserSessions,
  logoutDevice,
  logoutAllOtherDevices,
  detectSuspiciousLogin,
};