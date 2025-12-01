const express = require('express');
const router = express.Router();
const productController = require('../../controllers/public/productController');
const { validate, rules, query } = require('../../middlewares/validator');
const { publicProductListValidation } = require('../../validators/schemas/productSchema');

// Get active categories
router.get('/categories', productController.getCategories);

// Get categories tree
router.get('/categories/tree', productController.getCategoriesTree);

// Get products by category slug - must be before /:slug
router.get('/categories/:slug', validate([rules.slug, rules.page, rules.limit]), productController.getProductsByCategory);

// Get featured products
router.get('/featured', validate([
  query('limit')
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage('Limit must be between 1 and 50'),
]), productController.getFeaturedProducts);

// Get published products list
router.get('/', publicProductListValidation, productController.getProductsList);

// Get related products - must be before /:slug
router.get('/:slug/related', validate([
  rules.slug,
  query('limit')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('Limit must be between 1 and 20'),
]), productController.getRelatedProducts);

// Get product by slug
router.get('/:slug', validate([rules.slug]), productController.getProductBySlug);

module.exports = router;
