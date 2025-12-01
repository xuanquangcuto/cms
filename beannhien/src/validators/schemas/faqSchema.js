const { validate, rules, body, query, param } = require('../../middlewares/validator');

// ==================== CATEGORY VALIDATIONS ====================

// Category ID parameter validation
const categoryIdValidation = validate([rules.id]);

// Create category validation
const createCategoryValidation = validate([
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 255 })
    .withMessage('Name must be at most 255 characters'),
  body('is_active')
    .optional()
    .isBoolean()
    .withMessage('is_active must be a boolean'),
]);

// Update category validation
const updateCategoryValidation = validate([
  rules.id,
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Name cannot be empty')
    .isLength({ max: 255 })
    .withMessage('Name must be at most 255 characters'),
  body('is_active')
    .optional()
    .isBoolean()
    .withMessage('is_active must be a boolean'),
]);

// Category list query validation
const categoryListValidation = validate([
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
    .isIn(['display_order', 'name', 'created_at'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC', 'asc', 'desc'])
    .withMessage('Sort order must be ASC or DESC'),
]);


// Reorder categories validation
const reorderCategoriesValidation = validate([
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

// ==================== ITEM VALIDATIONS ====================

// Item ID parameter validation
const itemIdValidation = validate([rules.id]);

// Create item validation
const createItemValidation = validate([
  body('category_id')
    .notEmpty()
    .withMessage('Category ID is required')
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),
  body('question')
    .trim()
    .notEmpty()
    .withMessage('Question is required'),
  body('answer')
    .trim()
    .notEmpty()
    .withMessage('Answer is required'),
  body('is_active')
    .optional()
    .isBoolean()
    .withMessage('is_active must be a boolean'),
]);

// Update item validation
const updateItemValidation = validate([
  rules.id,
  body('category_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),
  body('question')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Question cannot be empty'),
  body('answer')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Answer cannot be empty'),
  body('is_active')
    .optional()
    .isBoolean()
    .withMessage('is_active must be a boolean'),
]);

// Item list query validation
const itemListValidation = validate([
  rules.page,
  rules.limit,
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term must be at most 100 characters'),
  query('category_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),
  query('is_active')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('is_active must be true or false'),
  query('sortBy')
    .optional()
    .isIn(['display_order', 'question', 'created_at'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC', 'asc', 'desc'])
    .withMessage('Sort order must be ASC or DESC'),
]);

// Reorder items validation
const reorderItemsValidation = validate([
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
  // Categories
  categoryIdValidation,
  createCategoryValidation,
  updateCategoryValidation,
  categoryListValidation,
  reorderCategoriesValidation,
  // Items
  itemIdValidation,
  createItemValidation,
  updateItemValidation,
  itemListValidation,
  reorderItemsValidation,
};
