const authService = require('../../services/authService');
const { sendSuccess } = require('../../utils/responseFormatter');

/**
 * Login admin user
 * POST /api/admin/auth/login
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

/**
 * Logout admin user
 * POST /api/admin/auth/logout
 */
const logout = async (req, res, next) => {
  try {
    // For JWT-based auth, logout is handled client-side by removing the token
    // Server-side we just acknowledge the logout
    sendSuccess(res, { message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh access token
 * POST /api/admin/auth/refresh
 */
const refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const result = await authService.refresh(refreshToken);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

/**
 * Request password reset
 * POST /api/admin/auth/forgot-password
 */
const forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    const result = await authService.forgotPassword(email);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

/**
 * Reset password with token
 * POST /api/admin/auth/reset-password
 */
const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    const result = await authService.resetPassword(token, password);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

/**
 * Change password for authenticated user
 * POST /api/admin/auth/change-password
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const result = await authService.changePassword(req.user.id, currentPassword, newPassword);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user profile
 * GET /api/admin/auth/profile
 */
const getProfile = async (req, res, next) => {
  try {
    const result = await authService.getProfile(req.user.id);
    sendSuccess(res, result);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  login,
  logout,
  refresh,
  forgotPassword,
  resetPassword,
  changePassword,
  getProfile,
};
