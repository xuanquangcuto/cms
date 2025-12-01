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
  body('featured_image_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Featured image ID must be a positive integer'),
  body('parent_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Parent ID must be a positive integer'),
  body('is_active')
    .optional()
    .isBoolean()
    .withMessage('is_active must be a boolean'),
  body('seo_meta')
    .optional()
    .isObject()
    .withMessage('SEO meta must be an object'),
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
  body('featured_image_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Featured image ID must be a positive integer'),
  body('parent_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Parent ID must be a positive integer'),
  body('is_active')
    .optional()
    .isBoolean()
    .withMessage('is_active must be a boolean'),
  body('seo_meta')
    .optional()
    .isObject()
    .withMessage('SEO meta must be an object'),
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
  query('parent_id')
    .optional()
    .custom((value) => {
      if (value === 'null' || (parseInt(value) > 0)) {
        return true;
      }
      throw new Error('parent_id must be a positive integer or "null"');
    }),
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
  body('orderData')
    .isArray({ min: 1 })
    .withMessage('orderData must be a non-empty array'),
  body('orderData.*.id')
    .isInt({ min: 1 })
    .withMessage('Each item must have a valid id'),
  body('orderData.*.display_order')
    .isInt({ min: 0 })
    .withMessage('Each item must have a valid display_order'),
]);

// ==================== PRODUCT VALIDATIONS ====================

// Product ID parameter validation
const productIdValidation = validate([rules.id]);

// Create product validation
const createProductValidation = validate([
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 255 })
    .withMessage('Name must be at most 255 characters'),
  body('sku')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('SKU must be at most 100 characters'),
  body('short_description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Short description must be at most 1000 characters'),
  body('description')
    .optional()
    .trim(),
  body('price')
    .optional({ nullable: true })
    .isDecimal({ decimal_digits: '0,2' })
    .withMessage('Price must be a valid decimal number'),
  body('sale_price')
    .optional({ nullable: true })
    .isDecimal({ decimal_digits: '0,2' })
    .withMessage('Sale price must be a valid decimal number'),
  body('featured_image_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Featured image ID must be a positive integer'),
  body('gallery_images')
    .optional()
    .isArray()
    .withMessage('Gallery images must be an array'),
  body('gallery_images.*')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Each gallery image ID must be a positive integer'),
  body('category_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'archived'])
    .withMessage('Status must be draft, published, or archived'),
  body('is_featured')
    .optional()
    .isBoolean()
    .withMessage('is_featured must be a boolean'),
  body('specifications')
    .optional()
    .isObject()
    .withMessage('Specifications must be an object'),
  body('seo_meta')
    .optional()
    .isObject()
    .withMessage('SEO meta must be an object'),
]);

// Update product validation
const updateProductValidation = validate([
  rules.id,
  body('name')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Name cannot be empty')
    .isLength({ max: 255 })
    .withMessage('Name must be at most 255 characters'),
  body('sku')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('SKU must be at most 100 characters'),
  body('short_description')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Short description must be at most 1000 characters'),
  body('description')
    .optional()
    .trim(),
  body('price')
    .optional({ nullable: true })
    .isDecimal({ decimal_digits: '0,2' })
    .withMessage('Price must be a valid decimal number'),
  body('sale_price')
    .optional({ nullable: true })
    .isDecimal({ decimal_digits: '0,2' })
    .withMessage('Sale price must be a valid decimal number'),
  body('featured_image_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Featured image ID must be a positive integer'),
  body('gallery_images')
    .optional()
    .isArray()
    .withMessage('Gallery images must be an array'),
  body('gallery_images.*')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Each gallery image ID must be a positive integer'),
  body('category_id')
    .optional({ nullable: true })
    .isInt({ min: 1 })
    .withMessage('Category ID must be a positive integer'),
  body('status')
    .optional()
    .isIn(['draft', 'published', 'archived'])
    .withMessage('Status must be draft, published, or archived'),
  body('is_featured')
    .optional()
    .isBoolean()
    .withMessage('is_featured must be a boolean'),
  body('specifications')
    .optional()
    .isObject()
    .withMessage('Specifications must be an object'),
  body('seo_meta')
    .optional()
    .isObject()
    .withMessage('SEO meta must be an object'),
]);

// Product list query validation
const productListValidation = validate([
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
    .isIn(['draft', 'published', 'archived'])
    .withMessage('Status must be draft, published, or archived'),
  query('is_featured')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('is_featured must be true or false'),
  query('min_price')
    .optional()
    .isDecimal()
    .withMessage('min_price must be a valid decimal number'),
  query('max_price')
    .optional()
    .isDecimal()
    .withMessage('max_price must be a valid decimal number'),
  query('sortBy')
    .optional()
    .isIn(['created_at', 'name', 'price', 'display_order', 'view_count'])
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['ASC', 'DESC', 'asc', 'desc'])
    .withMessage('Sort order must be ASC or DESC'),
]);

// Reorder products validation
const reorderProductsValidation = validate([
  body('orderData')
    .isArray({ min: 1 })
    .withMessage('orderData must be a non-empty array'),
  body('orderData.*.id')
    .isInt({ min: 1 })
    .withMessage('Each item must have a valid id'),
  body('orderData.*.display_order')
    .isInt({ min: 0 })
    .withMessage('Each item must have a valid display_order'),
]);

// ==================== PUBLIC VALIDATIONS ====================

// Public product list validation
const publicProductListValidation = validate([
  rules.page,
  rules.limit,
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term must be at most 100 characters'),
  query('is_featured')
    .optional()
    .isIn(['true', 'false'])
    .withMessage('is_featured must be true or false'),
  query('min_price')
    .optional()
    .isDecimal()
    .withMessage('min_price must be a valid decimal number'),
  query('max_price')
    .optional()
    .isDecimal()
    .withMessage('max_price must be a valid decimal number'),
  query('sortBy')
    .optional()
    .isIn(['display_order', 'name', 'price', 'created_at'])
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
  reorderCategoriesValidation,
  // Products
  productIdValidation,
  createProductValidation,
  updateProductValidation,
  productListValidation,
  reorderProductsValidation,
  // Public
  publicProductListValidation,
};
