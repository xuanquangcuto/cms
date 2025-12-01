const path = require('path');
const { Op } = require('sequelize');
const { Media } = require('../models');
const { processImage, deleteImageFiles } = require('../utils/imageProcessor');
const { UPLOAD_DIRS } = require('../config/multer');

/**
 * Create a new media record after file upload
 * @param {Object} file - Multer file object
 * @param {number} uploadedBy - User ID who uploaded the file
 * @returns {Promise<Object>} - Created media record
 */
const createMedia = async (file, uploadedBy) => {
  const sourcePath = file.path;
  const filename = file.filename;
  const relativePath = `uploads/original/${filename}`;

  // Process image - extract metadata and generate thumbnails
  const { metadata, thumbnails } = await processImage(filename, sourcePath);

  // Create media record
  const media = await Media.create({
    filename,
    original_name: file.originalname,
    mime_type: file.mimetype,
    file_size: file.size,
    path: relativePath,
    thumbnail_small: thumbnails.small,
    thumbnail_medium: thumbnails.medium,
    thumbnail_large: thumbnails.large,
    width: metadata.width,
    height: metadata.height,
    uploaded_by: uploadedBy,
  });

  return media;
};

/**
 * Get media list with pagination and search
 * @param {Object} options - Query options
 * @param {number} options.page - Page number (default: 1)
 * @param {number} options.limit - Items per page (default: 20)
 * @param {string} options.search - Search term for filename/alt_text/title
 * @param {string} options.mimeType - Filter by MIME type
 * @param {string} options.sortBy - Sort field (default: created_at)
 * @param {string} options.sortOrder - Sort order (default: DESC)
 * @returns {Promise<Object>} - Paginated media list
 */
const getMediaList = async (options = {}) => {
  const {
    page = 1,
    limit = 20,
    search = '',
    mimeType = '',
    sortBy = 'created_at',
    sortOrder = 'DESC',
  } = options;

  const offset = (page - 1) * limit;
  const where = {};

  // Search filter
  if (search) {
    where[Op.or] = [
      { original_name: { [Op.like]: `%${search}%` } },
      { alt_text: { [Op.like]: `%${search}%` } },
      { title: { [Op.like]: `%${search}%` } },
    ];
  }

  // MIME type filter
  if (mimeType) {
    where.mime_type = mimeType;
  }

  const { count, rows } = await Media.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [[sortBy, sortOrder.toUpperCase()]],
    include: [
      {
        association: 'uploader',
        attributes: ['id', 'full_name', 'email'],
      },
    ],
  });

  return {
    data: rows,
    meta: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: count,
      totalPages: Math.ceil(count / limit),
    },
  };
};

/**
 * Get media by ID
 * @param {number} id - Media ID
 * @returns {Promise<Object|null>} - Media record or null
 */
const getMediaById = async (id) => {
  return Media.findByPk(id, {
    include: [
      {
        association: 'uploader',
        attributes: ['id', 'full_name', 'email'],
      },
    ],
  });
};

/**
 * Update media metadata
 * @param {number} id - Media ID
 * @param {Object} data - Update data (alt_text, title)
 * @returns {Promise<Object|null>} - Updated media record or null
 */
const updateMedia = async (id, data) => {
  const media = await Media.findByPk(id);

  if (!media) {
    return null;
  }

  const allowedFields = ['alt_text', 'title'];
  const updateData = {};

  allowedFields.forEach((field) => {
    if (data[field] !== undefined) {
      updateData[field] = data[field];
    }
  });

  await media.update(updateData);
  return media.reload({
    include: [
      {
        association: 'uploader',
        attributes: ['id', 'full_name', 'email'],
      },
    ],
  });
};

/**
 * Delete media and associated files
 * @param {number} id - Media ID
 * @returns {Promise<boolean>} - Success status
 */
const deleteMedia = async (id) => {
  const media = await Media.findByPk(id);

  if (!media) {
    return false;
  }

  // Get full path to original file
  const originalPath = path.join(UPLOAD_DIRS.original, media.filename);

  // Delete files from filesystem
  await deleteImageFiles(media.filename, originalPath);

  // Delete database record
  await media.destroy();

  return true;
};

/**
 * Check if media is in use by other entities
 * @param {number} id - Media ID
 * @returns {Promise<Object>} - Usage information
 */
const checkMediaUsage = async (id) => {
  const { Service, GalleryAlbum, GalleryImage, NewsArticle } = require('../models');

  const [services, albums, galleryImages, articles] = await Promise.all([
    Service.count({ where: { featured_image_id: id } }),
    GalleryAlbum.count({ where: { cover_image_id: id } }),
    GalleryImage.count({ where: { media_id: id } }),
    NewsArticle.count({ where: { featured_image_id: id } }),
  ]);

  const totalUsage = services + albums + galleryImages + articles;

  return {
    inUse: totalUsage > 0,
    usage: {
      services,
      albums,
      galleryImages,
      articles,
    },
  };
};

module.exports = {
  createMedia,
  getMediaList,
  getMediaById,
  updateMedia,
  deleteMedia,
  checkMediaUsage,
};
