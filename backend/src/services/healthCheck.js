// ─── Health Check Service ───
const mongoose = require('mongoose');
const { redisClient } = require('../config/redis');

/**
 * Check system health
 */
const checkHealth = async () => {
  const health = {
    timestamp: new Date(),
    status: 'healthy',
    services: {},
  };

  // Check MongoDB
  try {
    const mongoStatus = mongoose.connection.readyState;
    health.services.mongodb = {
      status: mongoStatus === 1 ? 'up' : 'down',
      connection: mongoStatus,
    };
  } catch (error) {
    health.services.mongodb = { status: 'down', error: error.message };
  }

  // Check Redis
  try {
    await new Promise((resolve, reject) => {
      redisClient.ping((err, reply) => {
        if (err) reject(err);
        else resolve(reply);
      });
    });
    health.services.redis = { status: 'up' };
  } catch (error) {
    health.services.redis = { status: 'down', error: error.message };
  }

  // Check memory
  const memUsage = process.memoryUsage();
  health.services.memory = {
    heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024) + ' MB',
    heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024) + ' MB',
    external: Math.round(memUsage.external / 1024 / 1024) + ' MB',
  };

  // Check uptime
  health.uptime = Math.floor(process.uptime());

  // Determine overall status
  const serviceStatuses = Object.values(health.services).map(s => s.status);
  health.status = serviceStatuses.includes('down') ? 'degraded' : 'healthy';

  return health;
};

/**
 * Deep health check (all critical services)
 */
const deepHealthCheck = async () => {
  const health = await checkHealth();
  
  // Additional checks
  try {
    // Test database query
    const User = require('../models/User');
    await User.countDocuments().limit(1);
    health.services.databaseQuery = { status: 'up' };
  } catch (error) {
    health.services.databaseQuery = { status: 'down', error: error.message };
  }

  return health;
};

module.exports = {
  checkHealth,
  deepHealthCheck,
};