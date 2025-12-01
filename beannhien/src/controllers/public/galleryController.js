const galleryService = require('../../services/galleryService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Get published albums list (public)
 * GET /api/gallery/albums
 */
const getAlbums = async (req, res) => {
  try {
    const { page, limit } = req.query;

    const result = await galleryService.getPublishedAlbums({ page, limit });

    return successResponse(res, result.data, 'Albums retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get public albums error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve albums');
  }
};

/**
 * Get album detail by slug with all images (public)
 * GET /api/gallery/albums/:slug
 */
const getAlbumBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const album = await galleryService.getPublishedAlbumBySlug(slug);

    if (!album) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Album not found');
    }

    return successResponse(res, album, 'Album retrieved successfully');
  } catch (error) {
    console.error('Get public album error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve album');
  }
};

module.exports = {
  getAlbums,
  getAlbumBySlug,
};
