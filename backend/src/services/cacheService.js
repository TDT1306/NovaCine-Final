// ─── API Response Caching Strategy ───
const { setAsync, getAsync, delAsync, expiresAsync } = require('../config/redis');

// Cache duration configurations (in seconds)
const CACHE_DURATIONS = {
  MOVIES: 60 * 60, // 1 hour
  SHOWTIMES: 30 * 60, // 30 minutes
  CINEMAS: 24 * 60 * 60, // 24 hours
  USER_PROFILE: 15 * 60, // 15 minutes
  SEARCH: 10 * 60, // 10 minutes
  RECOMMENDATIONS: 60 * 60, // 1 hour
  CATEGORIES: 24 * 60 * 60, // 24 hours
};

/**
 * Cache response middleware factory
 */
const cacheResponse = (cacheKey, duration = 300) => {
  return async (req, res, next) => {
    try {
      // Try to get from cache
      const cached = await getAsync(cacheKey);
      if (cached) {
        return res.json(JSON.parse(cached));
      }
    } catch (error) {
      console.error('Cache retrieval error:', error);
    }

    // Intercept response.json to cache it
    const originalJson = res.json.bind(res);
    res.json = function(data) {
      // Cache the response
      try {
        setAsync(cacheKey, JSON.stringify(data));
        expiresAsync(cacheKey, duration);
      } catch (error) {
        console.error('Cache set error:', error);
      }

      return originalJson(data);
    };

    next();
  };
};

/**
 * Invalidate specific cache key
 */
const invalidateCache = async (cacheKey) => {
  try {
    await delAsync(cacheKey);
    return { success: true, message: `Cache invalidated: ${cacheKey}` };
  } catch (error) {
    throw new Error(`Cache invalidation failed: ${error.message}`);
  }
};

/**
 * Invalidate cache patterns (e.g., all movie caches)
 */
const invalidateCachePattern = async (pattern) => {
  try {
    const client = require('../config/redis').redisClient;
    const keys = await new Promise((resolve, reject) => {
      client.keys(pattern, (err, keys) => {
        if (err) reject(err);
        else resolve(keys);
      });
    });

    if (keys.length > 0) {
      const promises = keys.map(key => delAsync(key));
      await Promise.all(promises);
    }

    return {
      success: true,
      message: `Cache pattern invalidated: ${pattern}`,
      keysInvalidated: keys.length,
    };
  } catch (error) {
    throw new Error(`Pattern invalidation failed: ${error.message}`);
  }
};

/**
 * Generate cache key for movie listing
 */
const generateMovieCacheKey = (filters = {}) => {
  const { page = 1, limit = 20, sort = 'newest', genre, country } = filters;
  return `movies:list:${sort}:p${page}:l${limit}${genre ? `:g${genre}` : ''}${country ? `:c${country}` : ''}`;
};

/**
 * Generate cache key for showtime listing
 */
const generateShowtimeCacheKey = (cinemaId) => {
  return `showtimes:cinema:${cinemaId}`;
};

/**
 * Generate cache key for search
 */
const generateSearchCacheKey = (query, filters) => {
  return `search:${query}:${JSON.stringify(filters)}`;
};

module.exports = {
  cacheResponse,
  invalidateCache,
  invalidateCachePattern,
  generateMovieCacheKey,
  generateShowtimeCacheKey,
  generateSearchCacheKey,
  CACHE_DURATIONS,
};