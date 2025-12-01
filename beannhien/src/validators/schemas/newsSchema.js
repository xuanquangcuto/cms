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
  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Description must be at most 5000 characters'),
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
  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Description must be at most 5000 characters'),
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


// ==================== ARTICLE VALIDATIONS ====================

// Article ID parameter validation
const articleIdValidation = validate([rules.id]);

// Create article validation
const createArticleValidation = validate([
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 255 })
    .withMessage('Title must be at most 255 characters'),
  body('excerpt')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Excerpt must be at most 1000 characters'),
  body('content')
    .optional()
    .trim(),
  body('featured_image_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Featured image ID must be a positive integer'),
  body('category_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'scheduled'])
    .withMessage('Status must be draft, published, or scheduled'),
  body('publish_date')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('Publish date must be a valid date'),
  body('seo_meta')
    .optional()
    .isObject()
    .withMessage('SEO meta must be an object'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Each tag must be a non-empty string'),
]);

// Update article validation
const updateArticleValidation = validate([
  rules.id,
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 255 })
    .withMessage('Title must be at most 255 characters'),
  body('excerpt')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Excerpt must be at most 1000 characters'),
  body('content')
    .optional()
    .trim(),
  body('featured_image_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Featured image ID must be a positive integer'),
  body('category_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'scheduled'])
    .withMessage('Status must be draft, published, or scheduled'),
  body('publish_date')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('Publish date must be a valid date'),
  body('seo_meta')
    .optional()
    .isObject()
    .withMessage('SEO meta must be an object'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('tags.*')
    .optional()
    .isString()
    .trim()
    .notEmpty()
    .withMessage('Each tag must be a non-empty string'),
]);

// Article list query validation
const articleListValidation = validate([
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
  query('status')
    .optional()
    .isIn(['draft', 'published', 'scheduled'])
    .withMessage('Status must be draft, published, or scheduled'),
  query('author_id')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Author ID must be a positive integer'),
  query('sortBy')
    .optional()
    .isIn(['created_at', 'publish_date', 'title', 'view_count'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC', 'asc', 'desc'])
    .withMessage('Sort order must be ASC or DESC'),
]);

module.exports = {
  // Categories
  categoryIdValidation,
  createCategoryValidation,
  updateCategoryValidation,
  categoryListValidation,
  // Articles
  articleIdValidation,
  createArticleValidation,
  updateArticleValidation,
  articleListValidation,
};
