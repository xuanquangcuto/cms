const { validate, rules, body } = require('../../middlewares/validator');

// Login validation
const loginValidation = validate([
  rules.email,
  rules.password,
]);

// Refresh token validation
const refreshValidation = validate([
  rules.refreshToken,
]);

// Forgot password validation
const forgotPasswordValidation = validate([
  rules.email,
]);

// Reset password validation
const resetPasswordValidation = validate([
  rules.token,
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
]);

// Change password validation
const changePasswordValidation = validate([
  rules.currentPassword,
  rules.newPassword,
]);

module.exports = {
  loginValidation,
  refreshValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  changePasswordValidation,
};
