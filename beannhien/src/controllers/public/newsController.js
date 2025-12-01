const newsService = require('../../services/newsService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Get published news articles list (public)
 * GET /api/news
 */
const getNewsList = async (req, res) => {
  try {
    const { page, limit, search } = req.query;

    const result = await newsService.getPublishedArticles({
      page,
      limit,
      search,
    });

    return successResponse(res, result.data, 'News articles retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get public news list error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve news articles');
  }
};

/**
 * Get news article by slug (public)
 * GET /api/news/:slug
 */
const getArticleBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const article = await newsService.getPublishedArticleBySlug(slug);

    if (!article) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Article not found');
    }

    return successResponse(res, article, 'Article retrieved successfully');
  } catch (error) {
    console.error('Get public article error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve article');
  }
};

/**
 * Get news articles by category slug (public)
 * GET /api/news/categories/:slug
 */
const getArticlesByCategory = async (req, res) => {
  try {
    const { slug } = req.params;
    const { page, limit } = req.query;

    const result = await newsService.getPublishedArticles({
      page,
      limit,
      categorySlug: slug,
    });

    return successResponse(res, result.data, 'News articles retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get articles by category error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve news articles');
  }
};

/**
 * Get active news categories (public)
 * GET /api/news/categories
 */
const getCategories = async (req, res) => {
  try {
    const categories = await newsService.getActiveCategories();

    return successResponse(res, categories, 'Categories retrieved successfully');
  } catch (error) {
    console.error('Get public categories error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve categories');
  }
};

module.exports = {
  getNewsList,
  getArticleBySlug,
  getArticlesByCategory,
  getCategories,
};
