/**
 * Cache Service
 * Provides in-memory caching with optional Redis support
 * Settings cache with invalidation on update
 */

// In-memory cache store
const memoryCache = new Map();

// Cache configuration
const SETTINGS_CACHE_KEY = 'app:settings';
const SETTINGS_CACHE_TTL = 3600000; // 1 hour in milliseconds

// Redis client (optional - will be null if Redis is not configured)
let redisClient = null;

/**
 * Initialize Redis client if configured
 * @returns {Promise<void>}
 */
const initRedis = async () => {
  const redisUrl = process.env.REDIS_URL;
  
  if (!redisUrl) {
    console.log('Redis not configured, using in-memory cache');
    return;
  }

  try {
    const redis = require('redis');
    redisClient = redis.createClient({ url: redisUrl });
    
    redisClient.on('error', (err) => {
      console.error('Redis Client Error:', err);
      redisClient = null;
    });

    await redisClient.connect();
    console.log('Redis connected successfully');
  } catch (error) {
    console.error('Failed to connect to Redis:', error);
    redisClient = null;
  }
};

/**
 * Get value from cache
 * @param {string} key - Cache key
 * @returns {Promise<any>} - Cached value or null
 */
const get = async (key) => {
  try {
    // Try Redis first if available
    if (redisClient) {
      const value = await redisClient.get(key);
      return value ? JSON.parse(value) : null;
    }

    // Fall back to memory cache
    const cached = memoryCache.get(key);
    if (cached && cached.expiry > Date.now()) {
      return cached.value;
    }

    // Remove expired entry
    if (cached) {
      memoryCache.delete(key);
    }

    return null;
  } catch (error) {
    console.error('Cache get error:', error);
    return null;
  }
};

/**
 * Set value in cache
 * @param {string} key - Cache key
 * @param {any} value - Value to cache
 * @param {number} ttl - Time to live in milliseconds (default: 1 hour)
 * @returns {Promise<boolean>} - Success status
 */
const set = async (key, value, ttl = SETTINGS_CACHE_TTL) => {
  try {
    // Try Redis first if available
    if (redisClient) {
      await redisClient.set(key, JSON.stringify(value), { EX: Math.floor(ttl / 1000) });
      return true;
    }

    // Fall back to memory cache
    memoryCache.set(key, {
      value,
      expiry: Date.now() + ttl,
    });

    return true;
  } catch (error) {
    console.error('Cache set error:', error);
    return false;
  }
};

/**
 * Delete value from cache
 * @param {string} key - Cache key
 * @returns {Promise<boolean>} - Success status
 */
const del = async (key) => {
  try {
    // Try Redis first if available
    if (redisClient) {
      await redisClient.del(key);
    }

    // Also delete from memory cache
    memoryCache.delete(key);

    return true;
  } catch (error) {
    console.error('Cache delete error:', error);
    return false;
  }
};

/**
 * Clear all cache
 * @returns {Promise<boolean>} - Success status
 */
const clear = async () => {
  try {
    // Clear Redis if available
    if (redisClient) {
      await redisClient.flushDb();
    }

    // Clear memory cache
    memoryCache.clear();

    return true;
  } catch (error) {
    console.error('Cache clear error:', error);
    return false;
  }
};

// ==================== SETTINGS CACHE ====================

/**
 * Get cached settings
 * @returns {Promise<Object|null>} - Cached settings or null
 */
const getSettings = async () => {
  return get(SETTINGS_CACHE_KEY);
};

/**
 * Set settings in cache
 * @param {Object} settings - Settings to cache
 * @returns {Promise<boolean>} - Success status
 */
const setSettings = async (settings) => {
  return set(SETTINGS_CACHE_KEY, settings, SETTINGS_CACHE_TTL);
};

/**
 * Invalidate settings cache
 * @returns {Promise<boolean>} - Success status
 */
const invalidateSettings = async () => {
  return del(SETTINGS_CACHE_KEY);
};

/**
 * Close Redis connection
 * @returns {Promise<void>}
 */
const close = async () => {
  if (redisClient) {
    await redisClient.quit();
    redisClient = null;
  }
};

module.exports = {
  initRedis,
  get,
  set,
  del,
  clear,
  getSettings,
  setSettings,
  invalidateSettings,
  close,
};
