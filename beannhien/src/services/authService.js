const crypto = require('crypto');
const db = require('../models');
const { generateTokenPair, refreshAccessToken, verifyToken } = require('../config/jwt');
const { createError } = require('../middlewares/errorHandler');
const emailService = require('./emailService');

/**
 * Login user with email and password
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Object} User data and tokens
 */
const login = async (email, password) => {
  // Find user by email
  const user = await db.User.findOne({ where: { email } });

  if (!user) {
    throw createError.unauthorized('Invalid email or password');
  }

  // Check if account is active
  if (!user.is_active) {
    throw createError.unauthorized('Your account has been deactivated');
  }

  // Check if account is locked
  if (user.isLocked()) {
    const lockTimeRemaining = Math.ceil((new Date(user.locked_until) - new Date()) / 60000);
    throw createError.accountLocked(
      `Account is locked due to too many failed login attempts. Try again in ${lockTimeRemaining} minutes.`
    );
  }

  // Verify password
  const isValidPassword = await user.verifyPassword(password);

  if (!isValidPassword) {
    // Increment login attempts
    await user.incrementLoginAttempts();
    
    const attemptsRemaining = 5 - (user.login_attempts + 1);
    if (attemptsRemaining > 0) {
      throw createError.unauthorized(
        `Invalid email or password. ${attemptsRemaining} attempts remaining.`
      );
    } else {
      throw createError.accountLocked(
        'Account has been locked for 15 minutes due to too many failed login attempts.'
      );
    }
  }

  // Reset login attempts on successful login
  await user.resetLoginAttempts();

  // Generate tokens
  const tokens = generateTokenPair(user);

  return {
    user: user.toJSON(),
    ...tokens,
  };
};

/**
 * Refresh access token
 * @param {string} refreshToken - Refresh token
 * @returns {Object} New tokens
 */
const refresh = async (refreshToken) => {
  if (!refreshToken) {
    throw createError.unauthorized('Refresh token is required');
  }

  try {
    const decoded = verifyToken(refreshToken);
    
    if (decoded.type !== 'refresh') {
      throw createError.unauthorized('Invalid refresh token');
    }

    // Verify user still exists and is active
    const user = await db.User.findByPk(decoded.id);
    
    if (!user) {
      throw createError.unauthorized('User not found');
    }

    if (!user.is_active) {
      throw createError.unauthorized('User account is deactivated');
    }

    if (user.isLocked()) {
      throw createError.accountLocked('Account is temporarily locked');
    }

    // Generate new token pair
    return refreshAccessToken(refreshToken);
  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      throw createError.unauthorized('Invalid or expired refresh token');
    }
    throw error;
  }
};

/**
 * Request password reset
 * @param {string} email - User email
 * @returns {Object} Success message
 */
const forgotPassword = async (email) => {
  const user = await db.User.findOne({ where: { email } });

  // Always return success to prevent email enumeration
  if (!user || !user.is_active) {
    return { message: 'If the email exists, a password reset link has been sent.' };
  }

  // Generate reset token
  const resetToken = crypto.randomBytes(32).toString('hex');
  const resetTokenHash = crypto.createHash('sha256').update(resetToken).digest('hex');
  const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  // Store reset token in user record
  await user.update({
    reset_token: resetTokenHash,
    reset_token_expires: resetTokenExpiry,
  });

  // Send reset email
  try {
    await emailService.sendPasswordResetEmail(user.email, resetToken, user.full_name);
  } catch (error) {
    console.error('Failed to send password reset email:', error);
    // Don't expose email sending errors to user
  }

  return { message: 'If the email exists, a password reset link has been sent.' };
};

/**
 * Reset password with token
 * @param {string} token - Reset token
 * @param {string} newPassword - New password
 * @returns {Object} Success message
 */
const resetPassword = async (token, newPassword) => {
  if (!token || !newPassword) {
    throw createError.validation('Token and new password are required');
  }

  // Hash the provided token
  const resetTokenHash = crypto.createHash('sha256').update(token).digest('hex');

  // Find user with valid reset token
  const user = await db.User.findOne({
    where: {
      reset_token: resetTokenHash,
    },
  });

  if (!user) {
    throw createError.unauthorized('Invalid or expired reset token');
  }

  // Check if token has expired
  if (user.reset_token_expires && new Date() > new Date(user.reset_token_expires)) {
    throw createError.unauthorized('Reset token has expired');
  }

  // Update password and clear reset token
  await user.update({
    password: newPassword,
    reset_token: null,
    reset_token_expires: null,
    login_attempts: 0,
    locked_until: null,
  });

  return { message: 'Password has been reset successfully' };
};

/**
 * Change password for authenticated user
 * @param {number} userId - User ID
 * @param {string} currentPassword - Current password
 * @param {string} newPassword - New password
 * @returns {Object} Success message
 */
const changePassword = async (userId, currentPassword, newPassword) => {
  const user = await db.User.findByPk(userId);

  if (!user) {
    throw createError.notFound('User not found');
  }

  // Verify current password
  const isValidPassword = await user.verifyPassword(currentPassword);

  if (!isValidPassword) {
    throw createError.unauthorized('Current password is incorrect');
  }

  // Update password
  await user.update({ password: newPassword });

  return { message: 'Password changed successfully' };
};

/**
 * Get current user profile
 * @param {number} userId - User ID
 * @returns {Object} User profile
 */
const getProfile = async (userId) => {
  const user = await db.User.findByPk(userId);

  if (!user) {
    throw createError.notFound('User not found');
  }

  return user.toJSON();
};

module.exports = {
  login,
  refresh,
  forgotPassword,
  resetPassword,
  changePassword,
  getProfile,
};
