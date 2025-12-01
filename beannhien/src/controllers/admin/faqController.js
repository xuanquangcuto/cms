const faqService = require('../../services/faqService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

// ==================== FAQ CATEGORIES ====================

/**
 * Create a new FAQ category
 * POST /api/admin/faq/categories
 */
const createCategory = async (req, res) => {
  try {
    const { name, is_active } = req.body;

    const category = await faqService.createCategory({ name, is_active });

    return successResponse(res, category, 'FAQ category created successfully', 201);
  } catch (error) {
    console.error('Create FAQ category error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to create FAQ category');
  }
};

/**
 * Get FAQ categories list
 * GET /api/admin/faq/categories
 */
const getCategoriesList = async (req, res) => {
  try {
    const { page, limit, search, is_active, sortBy, sortOrder } = req.query;

    const result = await faqService.getCategoriesList({
      page,
      limit,
      search,
      isActive: is_active !== undefined ? is_active === 'true' : undefined,
      sortBy,
      sortOrder,
    });

    return successResponse(res, result.data, 'FAQ categories retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get FAQ categories list error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve FAQ categories');
  }
};

/**
 * Get single FAQ category by ID
 * GET /api/admin/faq/categories/:id
 */
const getCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await faqService.getCategoryById(id);

    if (!category) {
      return errorResponse(res, 404, 'NOT_FOUND', 'FAQ category not found');
    }

    return successResponse(res, category, 'FAQ category retrieved successfully');
  } catch (error) {
    console.error('Get FAQ category error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve FAQ category');
  }
};


/**
 * Update FAQ category
 * PUT /api/admin/faq/categories/:id
 */
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, is_active } = req.body;

    const category = await faqService.updateCategory(id, { name, is_active });

    if (!category) {
      return errorResponse(res, 404, 'NOT_FOUND', 'FAQ category not found');
    }

    return successResponse(res, category, 'FAQ category updated successfully');
  } catch (error) {
    console.error('Update FAQ category error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update FAQ category');
  }
};

/**
 * Delete FAQ category
 * DELETE /api/admin/faq/categories/:id
 */
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await faqService.deleteCategory(id);

    if (!deleted) {
      return errorResponse(res, 404, 'NOT_FOUND', 'FAQ category not found');
    }

    return successResponse(res, null, 'FAQ category deleted successfully');
  } catch (error) {
    console.error('Delete FAQ category error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete FAQ category');
  }
};

/**
 * Reorder FAQ categories
 * PUT /api/admin/faq/categories/reorder
 */
const reorderCategories = async (req, res) => {
  try {
    const { orders } = req.body;

    if (!Array.isArray(orders) || orders.length === 0) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Orders array is required');
    }

    await faqService.reorderCategories(orders);

    return successResponse(res, null, 'FAQ categories reordered successfully');
  } catch (error) {
    console.error('Reorder FAQ categories error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to reorder FAQ categories');
  }
};

// ==================== FAQ ITEMS ====================

/**
 * Create a new FAQ item
 * POST /api/admin/faq/items
 */
const createItem = async (req, res) => {
  try {
    const { category_id, question, answer, is_active } = req.body;

    const item = await faqService.createItem({ category_id, question, answer, is_active });

    return successResponse(res, item, 'FAQ item created successfully', 201);
  } catch (error) {
    console.error('Create FAQ item error:', error);
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Invalid category ID');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to create FAQ item');
  }
};

/**
 * Get FAQ items list
 * GET /api/admin/faq/items
 */
const getItemsList = async (req, res) => {
  try {
    const { page, limit, search, category_id, is_active, sortBy, sortOrder } = req.query;

    const result = await faqService.getItemsList({
      page,
      limit,
      search,
      categoryId: category_id,
      isActive: is_active !== undefined ? is_active === 'true' : undefined,
      sortBy,
      sortOrder,
    });

    return successResponse(res, result.data, 'FAQ items retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get FAQ items list error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve FAQ items');
  }
};

/**
 * Get single FAQ item by ID
 * GET /api/admin/faq/items/:id
 */
const getItem = async (req, res) => {
  try {
    const { id } = req.params;

    const item = await faqService.getItemById(id);

    if (!item) {
      return errorResponse(res, 404, 'NOT_FOUND', 'FAQ item not found');
    }

    return successResponse(res, item, 'FAQ item retrieved successfully');
  } catch (error) {
    console.error('Get FAQ item error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve FAQ item');
  }
};


/**
 * Update FAQ item
 * PUT /api/admin/faq/items/:id
 */
const updateItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { category_id, question, answer, is_active } = req.body;

    const item = await faqService.updateItem(id, { category_id, question, answer, is_active });

    if (!item) {
      return errorResponse(res, 404, 'NOT_FOUND', 'FAQ item not found');
    }

    return successResponse(res, item, 'FAQ item updated successfully');
  } catch (error) {
    console.error('Update FAQ item error:', error);
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Invalid category ID');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update FAQ item');
  }
};

/**
 * Delete FAQ item
 * DELETE /api/admin/faq/items/:id
 */
const deleteItem = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await faqService.deleteItem(id);

    if (!deleted) {
      return errorResponse(res, 404, 'NOT_FOUND', 'FAQ item not found');
    }

    return successResponse(res, null, 'FAQ item deleted successfully');
  } catch (error) {
    console.error('Delete FAQ item error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete FAQ item');
  }
};

/**
 * Reorder FAQ items
 * PUT /api/admin/faq/items/reorder
 */
const reorderItems = async (req, res) => {
  try {
    const { orders } = req.body;

    if (!Array.isArray(orders) || orders.length === 0) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Orders array is required');
    }

    await faqService.reorderItems(orders);

    return successResponse(res, null, 'FAQ items reordered successfully');
  } catch (error) {
    console.error('Reorder FAQ items error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to reorder FAQ items');
  }
};

module.exports = {
  // Categories
  createCategory,
  getCategoriesList,
  getCategory,
  updateCategory,
  deleteCategory,
  reorderCategories,
  // Items
  createItem,
  getItemsList,
  getItem,
  updateItem,
  deleteItem,
  reorderItems,
};
