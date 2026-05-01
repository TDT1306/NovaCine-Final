// ─── JWT Token Management with Refresh Rotation ───
const jwt = require('jsonwebtoken');
const { setAsync, getAsync, delAsync, expiresAsync } = require('../config/redis');

const JWT_SECRET = process.env.JWT_SECRET;
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'refresh-secret-key';

// Token expiration times
const TOKEN_EXPIRY = '15m';
const REFRESH_EXPIRY = '7d';
const REFRESH_ROTATION_EXPIRY = 7 * 24 * 60 * 60; // 7 days in seconds

/**
 * Generate access token (short-lived)
 */
const generateAccessToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRY }
  );
};

/**
 * Generate refresh token (long-lived) + store in Redis
 */
const generateRefreshToken = async (userId, deviceId) => {
  const refreshToken = jwt.sign(
    { id: userId, deviceId, type: 'refresh' },
    REFRESH_SECRET,
    { expiresIn: REFRESH_EXPIRY }
  );

  // Store in Redis for rotation tracking
  const key = `refresh_token:${userId}:${deviceId}`;
  await setAsync(key, refreshToken);
  await expiresAsync(key, REFRESH_ROTATION_EXPIRY);

  return refreshToken;
};

/**
 * Rotate refresh token (revoke old, issue new)
 */
const rotateRefreshToken = async (oldRefreshToken, userId, deviceId) => {
  try {
    // Verify old token
    const decoded = jwt.verify(oldRefreshToken, REFRESH_SECRET);
    
    if (decoded.id !== userId || decoded.deviceId !== deviceId) {
      throw new Error('Token mismatch');
    }

    // Revoke old token
    const oldKey = `refresh_token:${userId}:${deviceId}`;
    await delAsync(oldKey);

    // Issue new token
    const newRefreshToken = await generateRefreshToken(userId, deviceId);
    const newAccessToken = generateAccessToken(userId, decoded.role);

    return {
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  } catch (error) {
    throw new Error(`Token rotation failed: ${error.message}`);
  }
};

/**
 * Verify access token
 */
const verifyAccessToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Access token expired');
    }
    throw new Error('Invalid access token');
  }
};

/**
 * Verify refresh token
 */
const verifyRefreshToken = (token) => {
  try {
    return jwt.verify(token, REFRESH_SECRET);
  } catch (error) {
    throw new Error('Invalid refresh token');
  }
};

/**
 * Revoke all tokens for a user (logout)
 */
const revokeAllTokens = async (userId) => {
  // Revoke all refresh tokens
  const pattern = `refresh_token:${userId}:*`;
  const keys = await new Promise((resolve, reject) => {
    const client = require('../config/redis').redisClient;
    client.keys(pattern, (err, keys) => {
      if (err) reject(err);
      else resolve(keys);
    });
  });

  if (keys.length > 0) {
    await Promise.all(keys.map(key => delAsync(key)));
  }
};

/**
 * Revoke tokens for specific device
 */
const revokeDeviceTokens = async (userId, deviceId) => {
  const key = `refresh_token:${userId}:${deviceId}`;
  await delAsync(key);
};

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  rotateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  revokeAllTokens,
  revokeDeviceTokens,
};