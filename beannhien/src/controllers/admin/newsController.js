const newsService = require('../../services/newsService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

// ==================== NEWS CATEGORIES ====================

/**
 * Create a new news category
 * POST /api/admin/news/categories
 */
const createCategory = async (req, res) => {
  try {
    const { name, description, is_active } = req.body;

    const category = await newsService.createCategory({ name, description, is_active });

    return successResponse(res, category, 'News category created successfully', 201);
  } catch (error) {
    console.error('Create news category error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to create news category');
  }
};

/**
 * Get news categories list
 * GET /api/admin/news/categories
 */
const getCategoriesList = async (req, res) => {
  try {
    const { page, limit, search, is_active, sortBy, sortOrder } = req.query;

    const result = await newsService.getCategoriesList({
      page,
      limit,
      search,
      isActive: is_active !== undefined ? is_active === 'true' : undefined,
      sortBy,
      sortOrder,
    });

    return successResponse(res, result.data, 'News categories retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get news categories list error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve news categories');
  }
};

/**
 * Get single news category by ID
 * GET /api/admin/news/categories/:id
 */
const getCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await newsService.getCategoryById(id);

    if (!category) {
      return errorResponse(res, 404, 'NOT_FOUND', 'News category not found');
    }

    return successResponse(res, category, 'News category retrieved successfully');
  } catch (error) {
    console.error('Get news category error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve news category');
  }
};


/**
 * Update news category
 * PUT /api/admin/news/categories/:id
 */
const updateCategory = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, is_active } = req.body;

    const category = await newsService.updateCategory(id, { name, description, is_active });

    if (!category) {
      return errorResponse(res, 404, 'NOT_FOUND', 'News category not found');
    }

    return successResponse(res, category, 'News category updated successfully');
  } catch (error) {
    console.error('Update news category error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update news category');
  }
};

/**
 * Delete news category
 * DELETE /api/admin/news/categories/:id
 */
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await newsService.deleteCategory(id);

    if (!deleted) {
      return errorResponse(res, 404, 'NOT_FOUND', 'News category not found');
    }

    return successResponse(res, null, 'News category deleted successfully');
  } catch (error) {
    console.error('Delete news category error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete news category');
  }
};

// ==================== NEWS TAGS ====================

/**
 * Get all tags
 * GET /api/admin/news/tags
 */
const getAllTags = async (req, res) => {
  try {
    const tags = await newsService.getAllTags();

    return successResponse(res, tags, 'Tags retrieved successfully');
  } catch (error) {
    console.error('Get tags error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve tags');
  }
};

/**
 * Create tag
 * POST /api/admin/news/tags
 */
const createTag = async (req, res) => {
  try {
    const { name, slug } = req.body;

    const tag = await newsService.createTag({ name, slug });

    return successResponse(res, tag, 'Tag created successfully', 201);
  } catch (error) {
    console.error('Create tag error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Tag slug already exists');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to create tag');
  }
};

/**
 * Get single tag
 * GET /api/admin/news/tags/:id
 */
const getTag = async (req, res) => {
  try {
    const { id } = req.params;

    const tag = await newsService.getTagById(id);

    if (!tag) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Tag not found');
    }

    return successResponse(res, tag, 'Tag retrieved successfully');
  } catch (error) {
    console.error('Get tag error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve tag');
  }
};

/**
 * Update tag
 * PUT /api/admin/news/tags/:id
 */
const updateTag = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, slug } = req.body;

    const tag = await newsService.updateTag(id, { name, slug });

    if (!tag) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Tag not found');
    }

    return successResponse(res, tag, 'Tag updated successfully');
  } catch (error) {
    console.error('Update tag error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Tag slug already exists');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update tag');
  }
};

/**
 * Delete tag
 * DELETE /api/admin/news/tags/:id
 */
const deleteTag = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await newsService.deleteTag(id);

    if (!deleted) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Tag not found');
    }

    return successResponse(res, null, 'Tag deleted successfully');
  } catch (error) {
    console.error('Delete tag error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete tag');
  }
};

// ==================== NEWS ARTICLES ====================

/**
 * Create a new article
 * POST /api/admin/news/articles
 */
const createArticle = async (req, res) => {
  try {
    const {
      title,
      excerpt,
      content,
      featured_image_id,
      category_id,
      status,
      publish_date,
      seo_meta,
      tags,
    } = req.body;

    const article = await newsService.createArticle(
      {
        title,
        excerpt,
        content,
        featured_image_id,
        category_id,
        status,
        publish_date,
        seo_meta,
        tags,
      },
      req.user.id
    );

    return successResponse(res, article, 'Article created successfully', 201);
  } catch (error) {
    console.error('Create article error:', error);
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Invalid category or image ID');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to create article');
  }
};

/**
 * Get articles list
 * GET /api/admin/news/articles
 */
const getArticlesList = async (req, res) => {
  try {
    const { page, limit, search, category_id, status, author_id, sortBy, sortOrder } = req.query;

    const result = await newsService.getArticlesList({
      page,
      limit,
      search,
      categoryId: category_id,
      status,
      authorId: author_id,
      sortBy,
      sortOrder,
    });

    return successResponse(res, result.data, 'Articles retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get articles list error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve articles');
  }
};


/**
 * Get single article by ID
 * GET /api/admin/news/articles/:id
 */
const getArticle = async (req, res) => {
  try {
    const { id } = req.params;

    const article = await newsService.getArticleById(id);

    if (!article) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Article not found');
    }

    return successResponse(res, article, 'Article retrieved successfully');
  } catch (error) {
    console.error('Get article error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve article');
  }
};

/**
 * Update article
 * PUT /api/admin/news/articles/:id
 */
const updateArticle = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      excerpt,
      content,
      featured_image_id,
      category_id,
      status,
      publish_date,
      seo_meta,
      tags,
    } = req.body;

    const article = await newsService.updateArticle(id, {
      title,
      excerpt,
      content,
      featured_image_id,
      category_id,
      status,
      publish_date,
      seo_meta,
      tags,
    });

    if (!article) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Article not found');
    }

    return successResponse(res, article, 'Article updated successfully');
  } catch (error) {
    console.error('Update article error:', error);
    if (error.name === 'SequelizeForeignKeyConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Invalid category or image ID');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update article');
  }
};

/**
 * Delete article
 * DELETE /api/admin/news/articles/:id
 */
const deleteArticle = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await newsService.deleteArticle(id);

    if (!deleted) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Article not found');
    }

    return successResponse(res, null, 'Article deleted successfully');
  } catch (error) {
    console.error('Delete article error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete article');
  }
};

module.exports = {
  // Categories
  createCategory,
  getCategoriesList,
  getCategory,
  updateCategory,
  deleteCategory,
  // Tags
  getAllTags,
  createTag,
  getTag,
  updateTag,
  deleteTag,
  // Articles
  createArticle,
  getArticlesList,
  getArticle,
  updateArticle,
  deleteArticle,
};
