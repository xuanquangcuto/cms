const { validationResult, body, param, query } = require('express-validator');
const { createError } = require('./errorHandler');

/**
 * Middleware to handle validation results
 */
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const details = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    
    return next(createError.validation('Validation failed', details));
  }
  
  next();
};

/**
 * Create validation middleware chain
 * @param {Array} validations - Array of validation rules
 * @returns {Array} Middleware array
 */
const validate = (validations) => {
  return [...validations, handleValidation];
};

// Common validation rules
const rules = {
  // Email validation
  email: body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),

  // Password validation
  password: body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),

  // New password validation
  newPassword: body('newPassword')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters'),

  // Current password validation
  currentPassword: body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),

  // Refresh token validation
  refreshToken: body('refreshToken')
    .notEmpty()
    .withMessage('Refresh token is required'),

  // Reset token validation
  token: body('token')
    .notEmpty()
    .withMessage('Token is required'),

  // ID parameter validation
  id: param('id')
    .isInt({ min: 1 })
    .withMessage('Invalid ID'),

  // Slug parameter validation
  slug: param('slug')
    .trim()
    .notEmpty()
    .withMessage('Slug is required')
    .matches(/^[a-z0-9-]+$/)
    .withMessage('Invalid slug format'),

  // Pagination
  page: query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  limit: query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
};

module.exports = {
  handleValidation,
  validate,
  rules,
  body,
  param,
  query,
};
