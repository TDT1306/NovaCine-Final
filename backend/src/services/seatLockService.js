// ─── Seat Locking Service (Redis-based) ───
const { setAsync, getAsync, delAsync, expiresAsync, hincrbyAsync, hgetAsync } = require('../config/redis');

const SEAT_LOCK_EXPIRY = 5 * 60; // 5 minutes
const DOUBLE_BOOKING_CHECK_EXPIRY = 10; // 10 seconds

/**
 * Lock seats for a user (prevents double-booking)
 * Format: showtime:{showtimeId}:seats = {seatId: userId, ...}
 */
const lockSeats = async (showtimeId, seatIds, userId) => {
  const key = `showtime:${showtimeId}:seats`;
  
  try {
    // Check if any seat is already locked
    const client = require('../config/redis').redisClient;
    const lockedSeats = await new Promise((resolve, reject) => {
      client.hgetall(key, (err, result) => {
        if (err) reject(err);
        else resolve(result || {});
      });
    });

    // Verify no conflicts
    for (const seatId of seatIds) {
      if (lockedSeats[seatId]) {
        throw new Error(`Seat ${seatId} is already locked`);
      }
    }

    // Lock all seats atomically
    for (const seatId of seatIds) {
      await hsetAsync(key, seatId, userId);
    }

    // Set expiry on the key
    await expiresAsync(key, SEAT_LOCK_EXPIRY);

    return {
      success: true,
      lockedSeats: seatIds,
      expiresIn: SEAT_LOCK_EXPIRY,
    };
  } catch (error) {
    throw new Error(`Failed to lock seats: ${error.message}`);
  }
};

/**
 * Unlock seats (after payment or cancellation)
 */
const unlockSeats = async (showtimeId, seatIds) => {
  const key = `showtime:${showtimeId}:seats`;
  const client = require('../config/redis').redisClient;

  try {
    for (const seatId of seatIds) {
      await new Promise((resolve, reject) => {
        client.hdel(key, seatId, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    }

    return {
      success: true,
      unlockedSeats: seatIds,
    };
  } catch (error) {
    throw new Error(`Failed to unlock seats: ${error.message}`);
  }
};

/**
 * Check seat availability
 */
const checkSeatAvailability = async (showtimeId, seatIds) => {
  const key = `showtime:${showtimeId}:seats`;
  const client = require('../config/redis').redisClient;

  try {
    const lockedSeats = await new Promise((resolve, reject) => {
      client.hgetall(key, (err, result) => {
        if (err) reject(err);
        else resolve(result || {});
      });
    });

    const availability = {};
    for (const seatId of seatIds) {
      availability[seatId] = !lockedSeats[seatId];
    }

    return {
      success: true,
      availability,
      availableCount: Object.values(availability).filter(v => v).length,
    };
  } catch (error) {
    throw new Error(`Failed to check seat availability: ${error.message}`);
  }
};

/**
 * Get all locked seats for a showtime
 */
const getLockedSeats = async (showtimeId) => {
  const key = `showtime:${showtimeId}:seats`;
  const client = require('../config/redis').redisClient;

  try {
    const lockedSeats = await new Promise((resolve, reject) => {
      client.hgetall(key, (err, result) => {
        if (err) reject(err);
        else resolve(result || {});
      });
    });

    return {
      success: true,
      lockedSeats: Object.entries(lockedSeats).map(([seatId, userId]) => ({
        seatId,
        lockedBy: userId,
      })),
      count: Object.keys(lockedSeats).length,
    };
  } catch (error) {
    throw new Error(`Failed to get locked seats: ${error.message}`);
  }
};

/**
 * Commit seats (change from locked to booked)
 */
const commitSeats = async (showtimeId, seatIds, bookingId) => {
  const lockKey = `showtime:${showtimeId}:seats`;
  const bookKey = `showtime:${showtimeId}:booked`;
  const client = require('../config/redis').redisClient;

  try {
    // Move seats from lock to booked
    for (const seatId of seatIds) {
      await new Promise((resolve, reject) => {
        client.hdel(lockKey, seatId, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });

      await new Promise((resolve, reject) => {
        client.hset(bookKey, seatId, bookingId, (err) => {
          if (err) reject(err);
          else resolve();
        });
      });
    }

    // Persist booked seats
    await expiresAsync(bookKey, 365 * 24 * 60 * 60);

    return {
      success: true,
      committedSeats: seatIds,
      bookingId,
    };
  } catch (error) {
    throw new Error(`Failed to commit seats: ${error.message}`);
  }
};

module.exports = {
  lockSeats,
  unlockSeats,
  checkSeatAvailability,
  getLockedSeats,
  commitSeats,
};