const express = require('express');
const router = express.Router();
const newsController = require('../../controllers/admin/newsController');
const { authenticate, authorize } = require('../../middlewares/auth');
const { checkPermission } = require('../../middlewares/permission');
const {
  categoryIdValidation,
  createCategoryValidation,
  updateCategoryValidation,
  categoryListValidation,
  articleIdValidation,
  createArticleValidation,
  updateArticleValidation,
  articleListValidation,
} = require('../../validators/schemas/newsSchema');

// All routes require authentication
router.use(authenticate);

// ==================== CATEGORY ROUTES ====================

// List categories
router.get('/categories', checkPermission('news.read'), categoryListValidation, newsController.getCategoriesList);

// Create category
router.post('/categories', checkPermission('news.create'), createCategoryValidation, newsController.createCategory);

// Get single category
router.get('/categories/:id', checkPermission('news.read'), categoryIdValidation, newsController.getCategory);

// Update category
router.put('/categories/:id', checkPermission('news.update'), updateCategoryValidation, newsController.updateCategory);

// Delete category
router.delete('/categories/:id', checkPermission('news.delete'), categoryIdValidation, newsController.deleteCategory);

// ==================== TAG ROUTES ====================

// Get all tags
router.get('/tags', checkPermission('news.read'), newsController.getAllTags);

// Create tag
router.post('/tags', checkPermission('news.create'), newsController.createTag);

// Get single tag
router.get('/tags/:id', checkPermission('news.read'), newsController.getTag);

// Update tag
router.put('/tags/:id', checkPermission('news.update'), newsController.updateTag);

// Delete tag
router.delete('/tags/:id', checkPermission('news.delete'), newsController.deleteTag);

// ==================== ARTICLE ROUTES ====================

// List articles
router.get('/articles', checkPermission('news.read'), articleListValidation, newsController.getArticlesList);

// Create article
router.post('/articles', checkPermission('news.create'), createArticleValidation, newsController.createArticle);

// Get single article
router.get('/articles/:id', checkPermission('news.read'), articleIdValidation, newsController.getArticle);

// Update article
router.put('/articles/:id', checkPermission('news.update'), updateArticleValidation, newsController.updateArticle);

// Delete article
router.delete('/articles/:id', checkPermission('news.delete'), articleIdValidation, newsController.deleteArticle);

module.exports = router;
