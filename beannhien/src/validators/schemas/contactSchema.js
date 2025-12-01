const { validate, rules, query, body } = require('../../middlewares/validator');

// Contact submission ID parameter validation
const submissionIdValidation = validate([rules.id]);

// Contact submissions list query validation
const submissionsListValidation = validate([
  rules.page,
  rules.limit,
  query('is_read')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('is_read must be true or false'),
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term must be at most 100 characters'),
  query('sortBy')
    .optional()
    .isIn(['created_at', 'name', 'email', 'is_read'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC', 'asc', 'desc'])
    .withMessage('Sort order must be ASC or DESC'),
]);

// Public contact form submission validation
const submitContactValidation = validate([
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 255 })
    .withMessage('Name must be at most 255 characters'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Invalid email format')
    .normalizeEmail(),
  body('phone')
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Phone must be at most 50 characters'),
  body('subject')
    .optional()
    .trim()
    .isLength({ max: 255 })
    .withMessage('Subject must be at most 255 characters'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ max: 5000 })
    .withMessage('Message must be at most 5000 characters'),
]);

module.exports = {
  submissionIdValidation,
  submissionsListValidation,
  submitContactValidation,
};
