const express = require('express');
const router = express.Router();
const newsController = require('../../controllers/public/newsController');
const { validate, rules, query } = require('../../middlewares/validator');

// Query validation for news list
const newsListValidation = validate([
  rules.page,
  rules.limit,
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search term must be at most 100 characters'),
]);

// Get active categories
router.get('/categories', newsController.getCategories);

// Get articles by category slug - must be before /:slug
router.get('/categories/:slug', validate([rules.slug, rules.page, rules.limit]), newsController.getArticlesByCategory);

// Get published news articles list
router.get('/', newsListValidation, newsController.getNewsList);

// Get article by slug
router.get('/:slug', validate([rules.slug]), newsController.getArticleBySlug);

module.exports = router;
