// ─── Database Indexing Optimization ───
const mongoose = require('mongoose');

/**
 * Create all necessary indexes
 */
const createIndexes = async () => {
  try {
    // User indexes
    const User = require('../models/User');
    await User.collection.createIndex({ email: 1 }, { unique: true });
    await User.collection.createIndex({ username: 1 }, { unique: true });
    await User.collection.createIndex({ createdAt: -1 });
    await User.collection.createIndex({ membershipTier: 1 });

    // Movie indexes
    const Movie = require('../models/Movie');
    await Movie.collection.createIndex({ slug: 1 }, { unique: true });
    await Movie.collection.createIndex({ name: 'text', description: 'text' });
    await Movie.collection.createIndex({ genre: 1 });
    await Movie.collection.createIndex({ country: 1 });
    await Movie.collection.createIndex({ year: 1 });
    await Movie.collection.createIndex({ createdAt: -1 });
    await Movie.collection.createIndex({ rating: -1 });

    // Showtime indexes
    const Showtime = require('../models/Showtime');
    await Showtime.collection.createIndex({ cinemaId: 1, startTime: 1 });
    await Showtime.collection.createIndex({ movieId: 1 });
    await Showtime.collection.createIndex({ startTime: 1 });
    await Showtime.collection.createIndex({ roomId: 1 });
    await Showtime.collection.createIndex({ createdAt: -1 });

    // Booking indexes
    const Booking = require('../models/Booking');
    await Booking.collection.createIndex({ userId: 1, createdAt: -1 });
    await Booking.collection.createIndex({ showtimeId: 1 });
    await Booking.collection.createIndex({ status: 1 });
    await Booking.collection.createIndex({ createdAt: -1 });
    await Booking.collection.createIndex({ bookingCode: 1 }, { unique: true });
    await Booking.collection.createIndex({ expiryTime: 1 }, { expireAfterSeconds: 0 });

    // Seat indexes
    const Seat = require('../models/Seat');
    await Seat.collection.createIndex({ showtimeId: 1 });
    await Seat.collection.createIndex({ status: 1 });
    await Seat.collection.createIndex({ bookingId: 1 });

    // Comment indexes
    const Comment = require('../models/Comment');
    await Comment.collection.createIndex({ movieId: 1, createdAt: -1 });
    await Comment.collection.createIndex({ userId: 1 });
    await Comment.collection.createIndex({ rating: 1 });

    // History indexes
    const History = require('../models/History');
    await History.collection.createIndex({ userId: 1, watchedAt: -1 });
    await History.collection.createIndex({ movieId: 1 });

    // AccessLog indexes (for analytics)
    const AccessLog = require('../models/AccessLog');
    await AccessLog.collection.createIndex({ timestamp: 1 });
    await AccessLog.collection.createIndex({ userId: 1, timestamp: -1 });
    await AccessLog.collection.createIndex({ action: 1 });
    await AccessLog.collection.createIndex({ timestamp: 1 }, { expireAfterSeconds: 30 * 24 * 60 * 60 }); // Auto-delete after 30 days

    // AuditLog indexes
    const AuditLog = require('../models/AuditLog');
    await AuditLog.collection.createIndex({ userId: 1, timestamp: -1 });
    await AuditLog.collection.createIndex({ action: 1, timestamp: -1 });
    await AuditLog.collection.createIndex({ ipAddress: 1, timestamp: -1 });

    console.log('[Database] All indexes created successfully');
    return { success: true, message: 'All indexes created' };
  } catch (error) {
    console.error('[Database] Error creating indexes:', error);
    throw error;
  }
};

/**
 * List all indexes
 */
const listIndexes = async () => {
  try {
    const collections = [
      'User',
      'Movie',
      'Showtime',
      'Booking',
      'Seat',
      'Comment',
      'History',
      'AccessLog',
      'AuditLog',
    ];

    const indexInfo = {};

    for (const modelName of collections) {
      try {
        const model = require(`../models/${modelName}`);
        const indexes = await model.collection.getIndexes();
        indexInfo[modelName] = indexes;
      } catch (error) {
        console.warn(`Could not get indexes for ${modelName}`);
      }
    }

    return {
      success: true,
      indexes: indexInfo,
    };
  } catch (error) {
    throw new Error(`Failed to list indexes: ${error.message}`);
  }
};

/**
 * Drop unused indexes (maintenance)
 */
const dropIndex = async (modelName, indexName) => {
  try {
    const model = require(`../models/${modelName}`);
    await model.collection.dropIndex(indexName);

    return {
      success: true,
      message: `Index dropped: ${indexName} from ${modelName}`,
    };
  } catch (error) {
    throw new Error(`Failed to drop index: ${error.message}`);
  }
};

/**
 * Rebuild indexes
 */
const rebuildIndexes = async () => {
  try {
    const collections = [
      'User',
      'Movie',
      'Showtime',
      'Booking',
      'Seat',
      'Comment',
      'History',
      'AccessLog',
      'AuditLog',
    ];

    for (const modelName of collections) {
      try {
        const model = require(`../models/${modelName}`);
        await model.collection.reIndex();
      } catch (error) {
        console.warn(`Could not rebuild indexes for ${modelName}`);
      }
    }

    return {
      success: true,
      message: 'All indexes rebuilt',
    };
  } catch (error) {
    throw new Error(`Failed to rebuild indexes: ${error.message}`);
  }
};

module.exports = {
  createIndexes,
  listIndexes,
  dropIndex,
  rebuildIndexes,
};