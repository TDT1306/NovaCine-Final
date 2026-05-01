// ─── IP-Based Anomaly Detection & Account Security ───
const { setAsync, getAsync, hincrbyAsync, hgetAsync, expiresAsync } = require('../config/redis');
const { captureMessage } = require('./sentryService');

const FAILED_LOGIN_THRESHOLD = 5;
const LOCKOUT_DURATION = 30 * 60; // 30 minutes
const IP_ABUSE_THRESHOLD = 20; // Failed attempts from single IP

/**
 * Track failed login attempt
 */
const trackFailedLogin = async (userId, ipAddress) => {
  try {
    const userKey = `failed_login:user:${userId}`;
    const ipKey = `failed_login:ip:${ipAddress}`;

    // Increment counters
    const userAttempts = await hincrbyAsync(userKey, 'count', 1);
    const ipAttempts = await hincrbyAsync(ipKey, 'count', 1);

    // Set expiry
    await expiresAsync(userKey, 60 * 60); // 1 hour
    await expiresAsync(ipKey, 60 * 60); // 1 hour

    return {
      userAttempts,
      ipAttempts,
      userLocked: userAttempts >= FAILED_LOGIN_THRESHOLD,
      ipBlocked: ipAttempts >= IP_ABUSE_THRESHOLD,
    };
  } catch (error) {
    console.error('Failed to track login attempt:', error);
  }
};

/**
 * Check if user account is locked
 */
const isAccountLocked = async (userId) => {
  try {
    const key = `account_locked:${userId}`;
    const lockData = await getAsync(key);
    return !!lockData;
  } catch (error) {
    console.error('Failed to check account lock:', error);
    return false;
  }
};

/**
 * Check if IP is blocked
 */
const isIPBlocked = async (ipAddress) => {
  try {
    const key = `ip_blocked:${ipAddress}`;
    const blockData = await getAsync(key);
    return !!blockData;
  } catch (error) {
    console.error('Failed to check IP block:', error);
    return false;
  }
};

/**
 * Lock account due to failed attempts
 */
const lockAccount = async (userId, reason = 'Too many failed login attempts') => {
  try {
    const key = `account_locked:${userId}`;
    const lockData = {
      reason,
      lockedAt: new Date(),
      unlocksAt: new Date(Date.now() + LOCKOUT_DURATION * 1000),
    };

    await setAsync(key, JSON.stringify(lockData));
    await expiresAsync(key, LOCKOUT_DURATION);

    captureMessage(`Account locked: ${userId} - ${reason}`, 'warning');

    return {
      success: true,
      message: 'Account locked for security',
      unlocksAt: lockData.unlocksAt,
    };
  } catch (error) {
    throw new Error(`Failed to lock account: ${error.message}`);
  }
};

/**
 * Block IP address
 */
const blockIP = async (ipAddress, reason = 'Suspicious activity') => {
  try {
    const key = `ip_blocked:${ipAddress}`;
    const blockData = {
      reason,
      blockedAt: new Date(),
      unblockAt: new Date(Date.now() + LOCKOUT_DURATION * 1000),
    };

    await setAsync(key, JSON.stringify(blockData));
    await expiresAsync(key, LOCKOUT_DURATION);

    captureMessage(`IP blocked: ${ipAddress} - ${reason}`, 'warning');

    return {
      success: true,
      message: 'IP address blocked',
      unblockAt: blockData.unblockAt,
    };
  } catch (error) {
    throw new Error(`Failed to block IP: ${error.message}`);
  }
};

/**
 * Unlock account (admin only)
 */
const unlockAccount = async (userId) => {
  try {
    const key = `account_locked:${userId}`;
    await new Promise((resolve, reject) => {
      require('../config/redis').redisClient.del(key, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    return {
      success: true,
      message: 'Account unlocked',
    };
  } catch (error) {
    throw new Error(`Failed to unlock account: ${error.message}`);
  }
};

/**
 * Unblock IP (admin only)
 */
const unblockIP = async (ipAddress) => {
  try {
    const key = `ip_blocked:${ipAddress}`;
    await new Promise((resolve, reject) => {
      require('../config/redis').redisClient.del(key, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    return {
      success: true,
      message: 'IP address unblocked',
    };
  } catch (error) {
    throw new Error(`Failed to unblock IP: ${error.message}`);
  }
};

/**
 * Reset failed login counter
 */
const resetFailedLoginCounter = async (userId) => {
  try {
    const key = `failed_login:user:${userId}`;
    await new Promise((resolve, reject) => {
      require('../config/redis').redisClient.del(key, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    return {
      success: true,
      message: 'Failed login counter reset',
    };
  } catch (error) {
    throw new Error(`Failed to reset counter: ${error.message}`);
  }
};

module.exports = {
  trackFailedLogin,
  isAccountLocked,
  isIPBlocked,
  lockAccount,
  blockIP,
  unlockAccount,
  unblockIP,
  resetFailedLoginCounter,
  FAILED_LOGIN_THRESHOLD,
  LOCKOUT_DURATION,
  IP_ABUSE_THRESHOLD,
};