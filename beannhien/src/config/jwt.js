const jwt = require('jsonwebtoken');

// JWT Configuration
const config = {
  secret: process.env.JWT_SECRET || 'your-default-secret-key-change-in-production',
  expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  algorithm: 'HS256',
};

/**
 * Generate access token
 * @param {Object} payload - Token payload (user data)
 * @returns {string} JWT access token
 */
const generateToken = (payload) => {
  return jwt.sign(payload, config.secret, {
    expiresIn: config.expiresIn,
    algorithm: config.algorithm,
  });
};

/**
 * Generate refresh token
 * @param {Object} payload - Token payload (user data)
 * @returns {string} JWT refresh token
 */
const generateRefreshToken = (payload) => {
  return jwt.sign({ ...payload, type: 'refresh' }, config.secret, {
    expiresIn: config.refreshExpiresIn,
    algorithm: config.algorithm,
  });
};

/**
 * Verify token
 * @param {string} token - JWT token to verify
 * @returns {Object} Decoded token payload
 * @throws {Error} If token is invalid or expired
 */
const verifyToken = (token) => {
  return jwt.verify(token, config.secret, {
    algorithms: [config.algorithm],
  });
};

/**
 * Decode token without verification (for debugging)
 * @param {string} token - JWT token to decode
 * @returns {Object|null} Decoded token payload or null
 */
const decodeToken = (token) => {
  return jwt.decode(token);
};

/**
 * Generate token pair (access + refresh)
 * @param {Object} user - User object
 * @returns {Object} Object containing accessToken and refreshToken
 */
const generateTokenPair = (user) => {
  const payload = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  return {
    accessToken: generateToken(payload),
    refreshToken: generateRefreshToken(payload),
    expiresIn: config.expiresIn,
  };
};

/**
 * Refresh access token using refresh token
 * @param {string} refreshToken - Refresh token
 * @returns {Object} New token pair
 * @throws {Error} If refresh token is invalid
 */
const refreshAccessToken = (refreshToken) => {
  const decoded = verifyToken(refreshToken);
  
  if (decoded.type !== 'refresh') {
    throw new Error('Invalid refresh token');
  }

  const payload = {
    id: decoded.id,
    email: decoded.email,
    role: decoded.role,
  };

  return {
    accessToken: generateToken(payload),
    refreshToken: generateRefreshToken(payload),
    expiresIn: config.expiresIn,
  };
};

module.exports = {
  config,
  generateToken,
  generateRefreshToken,
  verifyToken,
  decodeToken,
  generateTokenPair,
  refreshAccessToken,
};
