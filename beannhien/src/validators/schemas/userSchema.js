const { validate, rules, body, query } = require('../../middlewares/validator');

// User ID parameter validation
const userIdValidation = validate([rules.id]);

// Create user validation
const createUserValidation = validate([
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('full_name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required')
    .isLength({ max: 255 })
    .withMessage('Full name must be at most 255 characters'),
  body('role')
    .optional()
    .isIn(['super_admin', 'admin', 'editor'])
    .withMessage('Role must be super_admin, admin, or editor'),
  body('role_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Role ID must be a positive integer'),
  body('is_active').optional().isBoolean().withMessage('is_active must be a boolean'),
  body('avatar')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Avatar URL must be at most 500 characters'),
]);

// Update user validation
const updateUserValidation = validate([
  rules.id,
  body('email')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Email cannot be empty')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  body('password')
    .optional()
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('full_name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Full name cannot be empty')
    .isLength({ max: 255 })
    .withMessage('Full name must be at most 255 characters'),
  body('role')
    .optional()
    .isIn(['super_admin', 'admin', 'editor'])
    .withMessage('Role must be super_admin, admin, or editor'),
  body('role_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Role ID must be a positive integer'),
  body('is_active').optional().isBoolean().withMessage('is_active must be a boolean'),
  body('avatar')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Avatar URL must be at most 500 characters'),
]);

// User list query validation
const userListValidation = validate([
  rules.page,
  rules.limit,
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term must be at most 100 characters'),
  query('role')
    .optional()
    .isIn(['super_admin', 'admin', 'editor'])
    .withMessage('Invalid role filter'),
  query('is_active')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('is_active must be true or false'),
  query('sortBy')
    .optional()
    .isIn(['created_at', 'email', 'full_name', 'role'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC', 'asc', 'desc'])
    .withMessage('Sort order must be ASC or DESC'),
]);

module.exports = {
  userIdValidation,
  createUserValidation,
  updateUserValidation,
  userListValidation,
};
