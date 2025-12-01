const productService = require('../../services/productService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Get published products list (public)
 * GET /api/products
 */
const getProductsList = async (req, res) => {
  try {
    const { page, limit, search, is_featured, min_price, max_price, sortBy, sortOrder } = req.query;

    const result = await productService.getPublishedProducts({
      page,
      limit,
      search,
      isFeatured: is_featured !== undefined ? is_featured === 'true' : undefined,
      minPrice: min_price,
      maxPrice: max_price,
      sortBy,
      sortOrder,
    });

    return successResponse(res, result.data, 'Products retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get public products list error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve products');
  }
};

/**
 * Get product by slug (public)
 * GET /api/products/:slug
 */
const getProductBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const product = await productService.getPublishedProductBySlug(slug);

    if (!product) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Product not found');
    }

    return successResponse(res, product, 'Product retrieved successfully');
  } catch (error) {
    console.error('Get public product error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve product');
  }
};

/**
 * Get products by category slug (public)
 * GET /api/products/categories/:slug
 */
const getProductsByCategory = async (req, res) => {
  try {
    const { slug } = req.params;
    const { page, limit, sortBy, sortOrder } = req.query;

    const result = await productService.getPublishedProducts({
      page,
      limit,
      categorySlug: slug,
      sortBy,
      sortOrder,
    });

    return successResponse(res, result.data, 'Products retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get products by category error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve products');
  }
};

/**
 * Get active product categories (public)
 * GET /api/products/categories
 */
const getCategories = async (req, res) => {
  try {
    const categories = await productService.getActiveCategories();

    return successResponse(res, categories, 'Categories retrieved successfully');
  } catch (error) {
    console.error('Get public categories error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve categories');
  }
};

/**
 * Get categories tree (public)
 * GET /api/products/categories/tree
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
 * Get featured products (public)
 * GET /api/products/featured
 */
const getFeaturedProducts = async (req, res) => {
  try {
    const { limit } = req.query;

    const products = await productService.getFeaturedProducts(limit);

    return successResponse(res, products, 'Featured products retrieved successfully');
  } catch (error) {
    console.error('Get featured products error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve featured products');
  }
};

/**
 * Get related products (public)
 * GET /api/products/:slug/related
 */
const getRelatedProducts = async (req, res) => {
  try {
    const { slug } = req.params;
    const { limit } = req.query;

    // First get the current product
    const product = await productService.getPublishedProductBySlug(slug, false);

    if (!product) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Product not found');
    }

    const relatedProducts = await productService.getRelatedProducts(
      product.id,
      product.category_id,
      limit
    );

    return successResponse(res, relatedProducts, 'Related products retrieved successfully');
  } catch (error) {
    console.error('Get related products error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve related products');
  }
};

module.exports = {
  getProductsList,
  getProductBySlug,
  getProductsByCategory,
  getCategories,
  getCategoriesTree,
  getFeaturedProducts,
  getRelatedProducts,
};
