const rateLimit = require('express-rate-limit');
const { errorResponse } = require('../utils/responseFormatter');

/**
 * Create a rate limiter middleware
 * @param {Object} options - Rate limiter options
 * @returns {Function} Express middleware
 */
const createRateLimiter = (options = {}) => {
  const {
    windowMs = 60 * 60 * 1000, // 1 hour default
    max = 100, // 100 requests per window default
    message = 'Too many requests, please try again later',
    keyGenerator = (req) => req.ip,
  } = options;

  return rateLimit({
    windowMs,
    max,
    keyGenerator,
    handler: (req, res) => {
      return errorResponse(res, 429, 'RATE_LIMITED', message);
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

/**
 * Contact form rate limiter
 * Max 5 submissions per hour per IP
 */
const contactFormLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: 'Too many contact form submissions. Please try again later.',
  keyGenerator: (req) => req.ip,
});

/**
 * General API rate limiter
 * Max 100 requests per minute per IP
 */
const apiLimiter = createRateLimiter({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
  message: 'Too many requests, please try again later',
});

module.exports = {
  createRateLimiter,
  contactFormLimiter,
  apiLimiter,
};
