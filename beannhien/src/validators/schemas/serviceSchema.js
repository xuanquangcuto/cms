const { validate, rules, body, query } = require('../../middlewares/validator');

// Service ID parameter validation
const serviceIdValidation = validate([rules.id]);

// Create service validation
const createServiceValidation = validate([
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 255 })
    .withMessage('Title must be at most 255 characters'),
  body('description')
    .optional()
    .trim(),
  body('short_description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Short description must be at most 500 characters'),
  body('icon')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Icon must be at most 100 characters'),
  body('featured_image_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Featured image ID must be a positive integer'),
  body('is_active')
    .optional()
    .isBoolean()
    .withMessage('is_active must be a boolean'),
  body('seo_meta')
    .optional()
    .isObject()
    .withMessage('SEO meta must be an object'),
]);

// Update service validation
const updateServiceValidation = validate([
  rules.id,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 255 })
    .withMessage('Title must be at most 255 characters'),
  body('description')
    .optional()
    .trim(),
  body('short_description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Short description must be at most 500 characters'),
  body('icon')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Icon must be at most 100 characters'),
  body('featured_image_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Featured image ID must be a positive integer'),
  body('is_active')
    .optional()
    .isBoolean()
    .withMessage('is_active must be a boolean'),
  body('seo_meta')
    .optional()
    .isObject()
    .withMessage('SEO meta must be an object'),
]);

// Service list query validation
const serviceListValidation = validate([
  rules.page,
  rules.limit,
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term must be at most 100 characters'),
  query('is_active')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('is_active must be true or false'),
  query('sortBy')
    .optional()
    .isIn(['display_order', 'title', 'created_at'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC', 'asc', 'desc'])
    .withMessage('Sort order must be ASC or DESC'),
]);

// Reorder services validation
const reorderServicesValidation = validate([
  body('orders')
    .isArray({ min: 1 })
    .withMessage('Orders must be a non-empty array'),
  body('orders.*.id')
    .isInt({ min: 1 })
    .withMessage('Each order item must have a valid id'),
  body('orders.*.display_order')
    .isInt({ min: 0 })
    .withMessage('Each order item must have a valid display_order'),
]);

module.exports = {
  serviceIdValidation,
  createServiceValidation,
  updateServiceValidation,
  serviceListValidation,
  reorderServicesValidation,
};
