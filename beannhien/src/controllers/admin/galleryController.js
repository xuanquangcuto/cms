const galleryService = require('../../services/galleryService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Create a new album
 * POST /api/admin/gallery/albums
 */
const createAlbum = async (req, res) => {
  try {
    const { name, description, cover_image_id, is_published } = req.body;

    const album = await galleryService.createAlbum({
      name,
      description,
      cover_image_id,
      is_published,
    });

    return successResponse(res, album, 'Album created successfully', 201);
  } catch (error) {
    console.error('Create album error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to create album');
  }
};

/**
 * Get albums list
 * GET /api/admin/gallery/albums
 */
const getAlbumsList = async (req, res) => {
  try {
    const { page, limit, search, is_published, sortBy, sortOrder } = req.query;

    const result = await galleryService.getAlbumsList({
      page,
      limit,
      search,
      isPublished: is_published !== undefined ? is_published === 'true' : undefined,
      sortBy,
      sortOrder,
    });

    return successResponse(res, result.data, 'Albums retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get albums list error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve albums');
  }
};

/**
 * Get single album by ID
 * GET /api/admin/gallery/albums/:id
 */
const getAlbum = async (req, res) => {
  try {
    const { id } = req.params;

    const album = await galleryService.getAlbumWithImages(id);

    if (!album) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Album not found');
    }

    return successResponse(res, album, 'Album retrieved successfully');
  } catch (error) {
    console.error('Get album error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve album');
  }
};


/**
 * Update album
 * PUT /api/admin/gallery/albums/:id
 */
const updateAlbum = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, cover_image_id, is_published } = req.body;

    const album = await galleryService.updateAlbum(id, {
      name,
      description,
      cover_image_id,
      is_published,
    });

    if (!album) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Album not found');
    }

    return successResponse(res, album, 'Album updated successfully');
  } catch (error) {
    console.error('Update album error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update album');
  }
};

/**
 * Delete album
 * DELETE /api/admin/gallery/albums/:id
 */
const deleteAlbum = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await galleryService.deleteAlbum(id);

    if (!deleted) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Album not found');
    }

    return successResponse(res, null, 'Album deleted successfully');
  } catch (error) {
    console.error('Delete album error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete album');
  }
};

/**
 * Reorder albums
 * PUT /api/admin/gallery/albums/reorder
 */
const reorderAlbums = async (req, res) => {
  try {
    const { orders } = req.body;

    if (!Array.isArray(orders) || orders.length === 0) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Orders array is required');
    }

    await galleryService.reorderAlbums(orders);

    return successResponse(res, null, 'Albums reordered successfully');
  } catch (error) {
    console.error('Reorder albums error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to reorder albums');
  }
};

/**
 * Add images to album
 * POST /api/admin/gallery/albums/:id/images
 */
const addImagesToAlbum = async (req, res) => {
  try {
    const { id } = req.params;
    const { images } = req.body;

    if (!Array.isArray(images) || images.length === 0) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Images array is required');
    }

    const album = await galleryService.addImagesToAlbum(id, images);

    if (!album) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Album not found');
    }

    return successResponse(res, album, 'Images added to album successfully');
  } catch (error) {
    console.error('Add images to album error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return errorResponse(res, 409, 'CONFLICT', 'One or more images already exist in this album');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to add images to album');
  }
};

/**
 * Remove image from album
 * DELETE /api/admin/gallery/albums/:id/images/:imageId
 */
const removeImageFromAlbum = async (req, res) => {
  try {
    const { id, imageId } = req.params;

    const deleted = await galleryService.removeImageFromAlbum(id, imageId);

    if (!deleted) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Image not found in album');
    }

    return successResponse(res, null, 'Image removed from album successfully');
  } catch (error) {
    console.error('Remove image from album error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to remove image from album');
  }
};

/**
 * Update image in album
 * PUT /api/admin/gallery/albums/:id/images/:imageId
 */
const updateAlbumImage = async (req, res) => {
  try {
    const { id, imageId } = req.params;
    const { caption, display_order } = req.body;

    const image = await galleryService.updateAlbumImage(id, imageId, {
      caption,
      display_order,
    });

    if (!image) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Image not found in album');
    }

    return successResponse(res, image, 'Image updated successfully');
  } catch (error) {
    console.error('Update album image error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update image');
  }
};

/**
 * Reorder images in album
 * PUT /api/admin/gallery/albums/:id/images/reorder
 */
const reorderAlbumImages = async (req, res) => {
  try {
    const { id } = req.params;
    const { orders } = req.body;

    if (!Array.isArray(orders) || orders.length === 0) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Orders array is required');
    }

    // Check if album exists
    const album = await galleryService.getAlbumById(id);
    if (!album) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Album not found');
    }

    await galleryService.reorderAlbumImages(id, orders);

    return successResponse(res, null, 'Images reordered successfully');
  } catch (error) {
    console.error('Reorder album images error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to reorder images');
  }
};

module.exports = {
  createAlbum,
  getAlbumsList,
  getAlbum,
  updateAlbum,
  deleteAlbum,
  reorderAlbums,
  addImagesToAlbum,
  removeImageFromAlbum,
  updateAlbumImage,
  reorderAlbumImages,
};
