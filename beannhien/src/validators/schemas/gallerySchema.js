const { validate, rules, body, query, param } = require('../../middlewares/validator');

// Album ID parameter validation
const albumIdValidation = validate([rules.id]);

// Image ID parameter validation
const imageIdValidation = validate([
  rules.id,
  param('imageId')
    .isInt({ min: 1 })
    .withMessage('Invalid image ID'),
]);

// Create album validation
const createAlbumValidation = validate([
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 255 })
    .withMessage('Name must be at most 255 characters'),
  body('description')
    .optional()
    .trim(),
  body('cover_image_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Cover image ID must be a positive integer'),
  body('is_published')
    .optional()
    .isBoolean()
    .withMessage('is_published must be a boolean'),
]);

// Update album validation
const updateAlbumValidation = validate([
  rules.id,
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Name cannot be empty')
    .isLength({ max: 255 })
    .withMessage('Name must be at most 255 characters'),
  body('description')
    .optional()
    .trim(),
  body('cover_image_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Cover image ID must be a positive integer'),
  body('is_published')
    .optional()
    .isBoolean()
    .withMessage('is_published must be a boolean'),
]);


// Album list query validation
const albumListValidation = validate([
  rules.page,
  rules.limit,
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term must be at most 100 characters'),
  query('is_published')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('is_published must be true or false'),
  query('sortBy')
    .optional()
    .isIn(['display_order', 'name', 'created_at'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC', 'asc', 'desc'])
    .withMessage('Sort order must be ASC or DESC'),
]);

// Reorder albums validation
const reorderAlbumsValidation = validate([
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

// Add images to album validation
const addImagesValidation = validate([
  rules.id,
  body('images')
    .isArray({ min: 1 })
    .withMessage('Images must be a non-empty array'),
  body('images.*.media_id')
    .isInt({ min: 1 })
    .withMessage('Each image must have a valid media_id'),
  body('images.*.caption')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Caption must be at most 500 characters'),
]);

// Update album image validation
const updateAlbumImageValidation = validate([
  rules.id,
  param('imageId')
    .isInt({ min: 1 })
    .withMessage('Invalid image ID'),
  body('caption')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Caption must be at most 500 characters'),
  body('display_order')
    .optional()
    .isInt({ min: 0 })
    .withMessage('Display order must be a non-negative integer'),
]);

// Reorder album images validation
const reorderAlbumImagesValidation = validate([
  rules.id,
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
  albumIdValidation,
  imageIdValidation,
  createAlbumValidation,
  updateAlbumValidation,
  albumListValidation,
  reorderAlbumsValidation,
  addImagesValidation,
  updateAlbumImageValidation,
  reorderAlbumImagesValidation,
};
