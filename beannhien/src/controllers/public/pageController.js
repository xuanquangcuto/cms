const pageService = require('../../services/pageService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Get all pages for navigation menu (public)
 * GET /api/pages
 */
const getPages = async (req, res) => {
  try {
    const pages = await pageService.getPublicPages();
    return successResponse(res, pages, 'Pages retrieved successfully');
  } catch (error) {
    console.error('Get public pages error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve pages');
  }
};

/**
 * Get page content by slug (public)
 * GET /api/pages/:slug
 */
const getPage = async (req, res) => {
  try {
    const { slug } = req.params;

    const page = await pageService.getPublicPageBySlug(slug);

    if (!page) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Page not found');
    }

    return successResponse(res, page, 'Page retrieved successfully');
  } catch (error) {
    console.error('Get public page error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve page');
  }
};

module.exports = {
  getPages,
  getPage,
};
