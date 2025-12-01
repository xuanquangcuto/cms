const productService = require('../../services/productService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

// ==================== PRODUCT CATEGORIES ====================

/**
 * Create a new product category
 * POST /api/admin/products/categories
 */
const createCategory = async (req, res) => {
  try {
    const { name, description, featured_image_id, parent_id, is_active, seo_meta } = req.body;

    const category = await productService.createCategory({
      name,
      description,
      featured_image_id,
      parent_id,
      is_active,
      seo_meta,
    });

    return successResponse(res, category, 'Product category created successfully', 201);
  } catch (error) {
    console.error('Create product category error:', error);
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Invalid parent category or image ID');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to create product category');
  }
};

/**
 * Get product categories list
 * GET /api/admin/products/categories
 */
const getCategoriesList = async (req, res) => {
  try {
    const { page, limit, search, is_active, parent_id, sortBy, sortOrder } = req.query;

    const result = await productService.getCategoriesList({
      page,
      limit,
      search,
      isActive: is_active !== undefined ? is_active === 'true' : undefined,
      parentId: parent_id,
      sortBy,
      sortOrder,
    });

    return successResponse(res, result.data, 'Product categories retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get product categories list error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve product categories');
  }
};

/**
 * Get categories tree structure
 * GET /api/admin/products/categories/tree
 */
const getCategoriesTree = async (req, res) => {
  try {
    const tree = await productService.getCategoriesTree();

    return successResponse(res, tree, 'Categories tree retrieved successfully');
  } catch (error) {
    console.error('Get categories tree error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve categories tree');
  }
};

/**
 * Get single product category by ID
 * GET /api/admin/products/categories/:id
 */
const getCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await productService.getCategoryById(id);

    if (!category) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Product category not found');
    }

    return successResponse(res, category, 'Product category retrieved successfully');
  } catch (error) {
    console.error('Get product category error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve product category');
  }
};

/**
 * Update product category
 * PUT /api/admin/products/categories/:id
 */
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, featured_image_id, parent_id, is_active, seo_meta } = req.body;

    const category = await productService.updateCategory(id, {
      name,
      description,
      featured_image_id,
      parent_id,
      is_active,
      seo_meta,
    });

    if (!category) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Product category not found');
    }

    return successResponse(res, category, 'Product category updated successfully');
  } catch (error) {
    console.error('Update product category error:', error);
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Invalid parent category or image ID');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update product category');
  }
};

/**
 * Delete product category
 * DELETE /api/admin/products/categories/:id
 */
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await productService.deleteCategory(id);

    if (!deleted) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Product category not found');
    }

    return successResponse(res, null, 'Product category deleted successfully');
  } catch (error) {
    console.error('Delete product category error:', error);
    if (error.message.includes('Cannot delete category')) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', error.message);
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete product category');
  }
};

/**
 * Reorder product categories
 * PUT /api/admin/products/categories/reorder
 */
const reorderCategories = async (req, res) => {
  try {
    const { orderData } = req.body;

    await productService.reorderCategories(orderData);

    return successResponse(res, null, 'Categories reordered successfully');
  } catch (error) {
    console.error('Reorder categories error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to reorder categories');
  }
};

// ==================== PRODUCTS ====================

/**
 * Create a new product
 * POST /api/admin/products
 */
const createProduct = async (req, res) => {
  try {
    const {
      name,
      sku,
      short_description,
      description,
      price,
      sale_price,
      featured_image_id,
      gallery_images,
      category_id,
      status,
      is_featured,
      specifications,
      seo_meta,
    } = req.body;

    const product = await productService.createProduct({
      name,
      sku,
      short_description,
      description,
      price,
      sale_price,
      featured_image_id,
      gallery_images,
      category_id,
      status,
      is_featured,
      specifications,
      seo_meta,
    });

    return successResponse(res, product, 'Product created successfully', 201);
  } catch (error) {
    console.error('Create product error:', error);
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Invalid category or image ID');
    }
    if (error.name === 'SequelizeUniqueConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'SKU already exists');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to create product');
  }
};

/**
 * Get products list
 * GET /api/admin/products
 */
const getProductsList = async (req, res) => {
  try {
    const { page, limit, search, category_id, status, is_featured, min_price, max_price, sortBy, sortOrder } = req.query;

    const result = await productService.getProductsList({
      page,
      limit,
      search,
      categoryId: category_id,
      status,
      isFeatured: is_featured !== undefined ? is_featured === 'true' : undefined,
      minPrice: min_price,
      maxPrice: max_price,
      sortBy,
      sortOrder,
    });

    return successResponse(res, result.data, 'Products retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get products list error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve products');
  }
};

/**
 * Get single product by ID
 * GET /api/admin/products/:id
 */
const getProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await productService.getProductById(id);

    if (!product) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Product not found');
    }

    return successResponse(res, product, 'Product retrieved successfully');
  } catch (error) {
    console.error('Get product error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve product');
  }
};

/**
 * Update product
 * PUT /api/admin/products/:id
 */
const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      sku,
      short_description,
      description,
      price,
      sale_price,
      featured_image_id,
      gallery_images,
      category_id,
      status,
      is_featured,
      specifications,
      seo_meta,
    } = req.body;

    const product = await productService.updateProduct(id, {
      name,
      sku,
      short_description,
      description,
      price,
      sale_price,
      featured_image_id,
      gallery_images,
      category_id,
      status,
      is_featured,
      specifications,
      seo_meta,
    });

    if (!product) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Product not found');
    }

    return successResponse(res, product, 'Product updated successfully');
  } catch (error) {
    console.error('Update product error:', error);
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Invalid category or image ID');
    }
    if (error.name === 'SequelizeUniqueConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'SKU already exists');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update product');
  }
};

/**
 * Delete product
 * DELETE /api/admin/products/:id
 */
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await productService.deleteProduct(id);

    if (!deleted) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Product not found');
    }

    return successResponse(res, null, 'Product deleted successfully');
  } catch (error) {
    console.error('Delete product error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete product');
  }
};

/**
 * Reorder products
 * PUT /api/admin/products/reorder
 */
const reorderProducts = async (req, res) => {
  try {
    const { orderData } = req.body;

    await productService.reorderProducts(orderData);

    return successResponse(res, null, 'Products reordered successfully');
  } catch (error) {
    console.error('Reorder products error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to reorder products');
  }
};

module.exports = {
  // Categories
  createCategory,
  getCategoriesList,
  getCategoriesTree,
  getCategory,
  updateCategory,
  deleteCategory,
  reorderCategories,
  // Products
  createProduct,
  getProductsList,
  getProduct,
  updateProduct,
  deleteProduct,
  reorderProducts,
};
