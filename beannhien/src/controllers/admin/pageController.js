const pageService = require('../../services/pageService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Get all pages
 * GET /api/admin/pages
 */
const getAllPages = async (req, res) => {
  try {
    const { page, limit, search, is_active } = req.query;
    const result = await pageService.getAllPages({ page, limit, search, is_active });
    return successResponse(res, result, 'Pages retrieved successfully');
  } catch (error) {
    console.error('Get all pages error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve pages');
  }
};

/**
 * Create a new page
 * POST /api/admin/pages
 */
const createPage = async (req, res) => {
  try {
    const { slug, title, content, seo_meta, is_active } = req.body;

    if (!slug || !title) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Slug and title are required');
    }

    const result = await pageService.createPage({ slug, title, content, seo_meta, is_active });

    if (result.error === 'SLUG_EXISTS') {
      return errorResponse(res, 400, 'SLUG_EXISTS', 'A page with this slug already exists');
    }

    return successResponse(res, result, 'Page created successfully', 201);
  } catch (error) {
    console.error('Create page error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to create page');
  }
};

/**
 * Delete a page
 * DELETE /api/admin/pages/:slug
 */
const deletePage = async (req, res) => {
  try {
    const { slug } = req.params;
    const result = await pageService.deletePage(slug);

    if (result.error === 'PAGE_NOT_FOUND') {
      return errorResponse(res, 404, 'NOT_FOUND', 'Page not found');
    }

    return successResponse(res, null, 'Page deleted successfully');
  } catch (error) {
    console.error('Delete page error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete page');
  }
};

/**
 * Get page by slug
 * GET /api/admin/pages/:slug
 */
const getPage = async (req, res) => {
  try {
    const { slug } = req.params;

    const page = await pageService.getPageBySlug(slug);

    if (!page) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Page not found');
    }

    return successResponse(res, page, 'Page retrieved successfully');
  } catch (error) {
    console.error('Get page error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve page');
  }
};

/**
 * Update page content
 * PUT /api/admin/pages/:slug
 */
const updatePage = async (req, res) => {
  try {
    const { slug } = req.params;
    const { title, content, seo_meta, is_active, change_note } = req.body;

    const page = await pageService.updatePage(
      slug,
      { title, content, seo_meta, is_active, change_note },
      req.user.id
    );

    if (!page) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Page not found');
    }

    return successResponse(res, page, 'Page updated successfully');
  } catch (error) {
    console.error('Update page error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update page');
  }
};


/**
 * Get page revisions
 * GET /api/admin/pages/:slug/revisions
 */
const getPageRevisions = async (req, res) => {
  try {
    const { slug } = req.params;
    const { page, limit } = req.query;

    const result = await pageService.getPageRevisions(slug, { page, limit });

    if (!result) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Page not found');
    }

    return successResponse(res, result.data, 'Page revisions retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get page revisions error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve page revisions');
  }
};

/**
 * Restore page from revision
 * POST /api/admin/pages/:slug/restore/:revisionId
 */
const restoreRevision = async (req, res) => {
  try {
    const { slug, revisionId } = req.params;

    const result = await pageService.restoreRevision(slug, revisionId, req.user.id);

    if (result.error === 'PAGE_NOT_FOUND') {
      return errorResponse(res, 404, 'NOT_FOUND', 'Page not found');
    }

    if (result.error === 'REVISION_NOT_FOUND') {
      return errorResponse(res, 404, 'NOT_FOUND', 'Revision not found');
    }

    return successResponse(res, result, 'Page restored successfully');
  } catch (error) {
    console.error('Restore revision error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to restore page');
  }
};

/**
 * Update pages sort order
 * PUT /api/admin/pages/reorder
 */
const updatePagesOrder = async (req, res) => {
  try {
    const { pageOrders } = req.body;
    
    if (!Array.isArray(pageOrders)) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'pageOrders must be an array');
    }

    const result = await pageService.updatePagesOrder(pageOrders);
    
    if (result.error) {
      return errorResponse(res, 500, result.error, result.details || 'Failed to update pages order');
    }

    return successResponse(res, null, 'Pages order updated successfully');
  } catch (error) {
    console.error('Update pages order error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update pages order');
  }
};

module.exports = {
  getAllPages,
  createPage,
  deletePage,
  getPage,
  updatePage,
  getPageRevisions,
  restoreRevision,
  updatePagesOrder,
};
