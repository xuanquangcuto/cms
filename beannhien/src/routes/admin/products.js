const express = require('express');
const router = express.Router();
const productController = require('../../controllers/admin/productController');
const { authenticate, authorize } = require('../../middlewares/auth');
const {
  categoryIdValidation,
  createCategoryValidation,
  updateCategoryValidation,
  categoryListValidation,
  reorderCategoriesValidation,
  productIdValidation,
  createProductValidation,
  updateProductValidation,
  productListValidation,
  reorderProductsValidation,
} = require('../../validators/schemas/productSchema');

// All routes require authentication
router.use(authenticate);

// ==================== CATEGORY ROUTES ====================

// Get categories tree
router.get('/categories/tree', productController.getCategoriesTree);

// Reorder categories
router.put('/categories/reorder', authorize('super_admin', 'admin'), reorderCategoriesValidation, productController.reorderCategories);

// List categories
router.get('/categories', categoryListValidation, productController.getCategoriesList);

// Create category
router.post('/categories', authorize('super_admin', 'admin'), createCategoryValidation, productController.createCategory);

// Get single category
router.get('/categories/:id', categoryIdValidation, productController.getCategory);

// Update category
router.put('/categories/:id', authorize('super_admin', 'admin'), updateCategoryValidation, productController.updateCategory);

// Delete category
router.delete('/categories/:id', authorize('super_admin', 'admin'), categoryIdValidation, productController.deleteCategory);

// ==================== PRODUCT ROUTES ====================

// Reorder products
router.put('/reorder', authorize('super_admin', 'admin'), reorderProductsValidation, productController.reorderProducts);

// List products
router.get('/', productListValidation, productController.getProductsList);

// Create product
router.post('/', authorize('super_admin', 'admin', 'editor'), createProductValidation, productController.createProduct);

// Get single product
router.get('/:id', productIdValidation, productController.getProduct);

// Update product
router.put('/:id', authorize('super_admin', 'admin', 'editor'), updateProductValidation, productController.updateProduct);

// Delete product
router.delete('/:id', authorize('super_admin', 'admin'), productIdValidation, productController.deleteProduct);

module.exports = router;
