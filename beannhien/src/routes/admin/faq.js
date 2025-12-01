const express = require('express');
const router = express.Router();
const faqController = require('../../controllers/admin/faqController');
const { authenticate, authorize } = require('../../middlewares/auth');
const {
  categoryIdValidation,
  createCategoryValidation,
  updateCategoryValidation,
  categoryListValidation,
  reorderCategoriesValidation,
  itemIdValidation,
  createItemValidation,
  updateItemValidation,
  itemListValidation,
  reorderItemsValidation,
} = require('../../validators/schemas/faqSchema');

// All routes require authentication
router.use(authenticate);

// ==================== CATEGORY ROUTES ====================

// Reorder categories - must be before /:id routes
router.put('/categories/reorder', authorize('super_admin', 'admin'), reorderCategoriesValidation, faqController.reorderCategories);

// List categories
router.get('/categories', categoryListValidation, faqController.getCategoriesList);

// Create category
router.post('/categories', authorize('super_admin', 'admin'), createCategoryValidation, faqController.createCategory);

// Get single category
router.get('/categories/:id', categoryIdValidation, faqController.getCategory);

// Update category
router.put('/categories/:id', authorize('super_admin', 'admin'), updateCategoryValidation, faqController.updateCategory);

// Delete category
router.delete('/categories/:id', authorize('super_admin', 'admin'), categoryIdValidation, faqController.deleteCategory);

// ==================== ITEM ROUTES ====================

// Reorder items - must be before /:id routes
router.put('/items/reorder', authorize('super_admin', 'admin'), reorderItemsValidation, faqController.reorderItems);

// List items
router.get('/items', itemListValidation, faqController.getItemsList);

// Create item
router.post('/items', authorize('super_admin', 'admin'), createItemValidation, faqController.createItem);

// Get single item
router.get('/items/:id', itemIdValidation, faqController.getItem);

// Update item
router.put('/items/:id', authorize('super_admin', 'admin'), updateItemValidation, faqController.updateItem);

// Delete item
router.delete('/items/:id', authorize('super_admin', 'admin'), itemIdValidation, faqController.deleteItem);

module.exports = router;
