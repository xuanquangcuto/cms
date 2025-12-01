const mediaService = require('../../services/mediaService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Upload media file
 * POST /api/admin/media/upload
 */
const uploadMedia = async (req, res) => {
  try {
    if (!req.file) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'No file uploaded');
    }

    const media = await mediaService.createMedia(req.file, req.user.id);

    return successResponse(res, media, 'File uploaded successfully', 201);
  } catch (error) {
    console.error('Upload media error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to upload file');
  }
};

/**
 * Get media list with pagination and search
 * GET /api/admin/media
 */
const getMediaList = async (req, res) => {
  try {
    const { page, limit, search, mimeType, sortBy, sortOrder } = req.query;

    const result = await mediaService.getMediaList({
      page,
      limit,
      search,
      mimeType,
      sortBy,
      sortOrder,
    });

    return successResponse(res, result.data, 'Media list retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get media list error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve media list');
  }
};

/**
 * Get single media by ID
 * GET /api/admin/media/:id
 */
const getMedia = async (req, res) => {
  try {
    const { id } = req.params;

    const media = await mediaService.getMediaById(id);

    if (!media) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Media not found');
    }

    return successResponse(res, media, 'Media retrieved successfully');
  } catch (error) {
    console.error('Get media error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve media');
  }
};

/**
 * Update media metadata
 * PUT /api/admin/media/:id
 */
const updateMedia = async (req, res) => {
  try {
    const { id } = req.params;
    const { alt_text, title } = req.body;

    const media = await mediaService.updateMedia(id, { alt_text, title });

    if (!media) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Media not found');
    }

    return successResponse(res, media, 'Media updated successfully');
  } catch (error) {
    console.error('Update media error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update media');
  }
};

/**
 * Delete media
 * DELETE /api/admin/media/:id
 */
const deleteMedia = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if media exists
    const media = await mediaService.getMediaById(id);
    if (!media) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Media not found');
    }

    // Check if media is in use
    const usage = await mediaService.checkMediaUsage(id);
    if (usage.inUse) {
      return errorResponse(
        res,
        409,
        'CONFLICT',
        'Cannot delete media that is in use by other content',
        { usage: usage.usage }
      );
    }

    const deleted = await mediaService.deleteMedia(id);

    if (!deleted) {
      return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete media');
    }

    return successResponse(res, null, 'Media deleted successfully');
  } catch (error) {
    console.error('Delete media error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete media');
  }
};

/**
 * Check media usage
 * GET /api/admin/media/:id/usage
 */
const checkMediaUsage = async (req, res) => {
  try {
    const { id } = req.params;

    const media = await mediaService.getMediaById(id);
    if (!media) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Media not found');
    }

    const usage = await mediaService.checkMediaUsage(id);

    return successResponse(res, usage, 'Media usage retrieved successfully');
  } catch (error) {
    console.error('Check media usage error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to check media usage');
  }
};

module.exports = {
  uploadMedia,
  getMediaList,
  getMedia,
  updateMedia,
  deleteMedia,
  checkMediaUsage,
};
