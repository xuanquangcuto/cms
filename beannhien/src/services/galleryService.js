const { Op } = require('sequelize');
const { GalleryAlbum, GalleryImage, Media } = require('../models');
const { generateSlug } = require('../utils/slugify');

/**
 * Create a new album
 * @param {Object} data - Album data
 * @returns {Promise<Object>} - Created album
 */
const createAlbum = async (data) => {
  const { name, description, cover_image_id, is_published } = data;

  // Generate slug from name
  let slug = generateSlug(name);

  // Check for slug uniqueness
  let slugExists = await GalleryAlbum.findOne({ where: { slug } });
  let counter = 1;
  while (slugExists) {
    slug = `${generateSlug(name)}-${counter}`;
    slugExists = await GalleryAlbum.findOne({ where: { slug } });
    counter++;
  }

  // Get max display_order
  const maxOrder = (await GalleryAlbum.max('display_order')) || 0;

  const album = await GalleryAlbum.create({
    name,
    slug,
    description,
    cover_image_id,
    display_order: maxOrder + 1,
    is_published: is_published !== undefined ? is_published : false,
  });

  return getAlbumById(album.id);
};

/**
 * Get album by ID with associations
 * @param {number} id - Album ID
 * @returns {Promise<Object|null>} - Album or null
 */
const getAlbumById = async (id) => {
  return GalleryAlbum.findByPk(id, {
    include: [
      {
        model: Media,
        as: 'coverImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
      },
    ],
  });
};


/**
 * Get album by slug
 * @param {string} slug - Album slug
 * @returns {Promise<Object|null>} - Album or null
 */
const getAlbumBySlug = async (slug) => {
  return GalleryAlbum.findOne({
    where: { slug },
    include: [
      {
        model: Media,
        as: 'coverImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
      },
    ],
  });
};

/**
 * Get albums list with pagination
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Paginated albums list
 */
const getAlbumsList = async (options = {}) => {
  const {
    page = 1,
    limit = 20,
    search = '',
    isPublished,
    sortBy = 'display_order',
    sortOrder = 'ASC',
  } = options;

  const offset = (page - 1) * limit;
  const where = {};

  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { description: { [Op.like]: `%${search}%` } },
    ];
  }

  if (isPublished !== undefined) {
    where.is_published = isPublished;
  }

  const { count, rows } = await GalleryAlbum.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [[sortBy, sortOrder.toUpperCase()]],
    include: [
      {
        model: Media,
        as: 'coverImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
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
 * Update album
 * @param {number} id - Album ID
 * @param {Object} data - Update data
 * @returns {Promise<Object|null>} - Updated album or null
 */
const updateAlbum = async (id, data) => {
  const album = await GalleryAlbum.findByPk(id);

  if (!album) {
    return null;
  }

  const { name, description, cover_image_id, is_published } = data;
  const updateData = {};

  if (name !== undefined) {
    updateData.name = name;
    // Generate new slug if name changed
    if (name !== album.name) {
      let slug = generateSlug(name);
      let slugExists = await GalleryAlbum.findOne({ where: { slug, id: { [Op.ne]: id } } });
      let counter = 1;
      while (slugExists) {
        slug = `${generateSlug(name)}-${counter}`;
        slugExists = await GalleryAlbum.findOne({ where: { slug, id: { [Op.ne]: id } } });
        counter++;
      }
      updateData.slug = slug;
    }
  }

  if (description !== undefined) updateData.description = description;
  if (cover_image_id !== undefined) updateData.cover_image_id = cover_image_id;
  if (is_published !== undefined) updateData.is_published = is_published;

  await album.update(updateData);
  return getAlbumById(id);
};

/**
 * Delete album
 * @param {number} id - Album ID
 * @returns {Promise<boolean>} - Success status
 */
const deleteAlbum = async (id) => {
  const album = await GalleryAlbum.findByPk(id);

  if (!album) {
    return false;
  }

  await album.destroy();
  return true;
};

/**
 * Reorder albums
 * @param {Array} orderData - Array of { id, display_order }
 * @returns {Promise<boolean>} - Success status
 */
const reorderAlbums = async (orderData) => {
  const updates = orderData.map(({ id, display_order }) =>
    GalleryAlbum.update({ display_order }, { where: { id } })
  );

  await Promise.all(updates);
  return true;
};


/**
 * Add images to album
 * @param {number} albumId - Album ID
 * @param {Array} images - Array of { media_id, caption }
 * @returns {Promise<Object|null>} - Updated album with images or null
 */
const addImagesToAlbum = async (albumId, images) => {
  const album = await GalleryAlbum.findByPk(albumId);

  if (!album) {
    return null;
  }

  // Get max display_order for this album
  const maxOrder = (await GalleryImage.max('display_order', { where: { album_id: albumId } })) || 0;

  // Create gallery images
  const galleryImages = images.map((img, index) => ({
    album_id: albumId,
    media_id: img.media_id,
    caption: img.caption || null,
    display_order: maxOrder + index + 1,
  }));

  await GalleryImage.bulkCreate(galleryImages, { ignoreDuplicates: true });

  return getAlbumWithImages(albumId);
};

/**
 * Remove image from album
 * @param {number} albumId - Album ID
 * @param {number} imageId - GalleryImage ID
 * @returns {Promise<boolean>} - Success status
 */
const removeImageFromAlbum = async (albumId, imageId) => {
  const image = await GalleryImage.findOne({
    where: { id: imageId, album_id: albumId },
  });

  if (!image) {
    return false;
  }

  await image.destroy();
  return true;
};

/**
 * Update image in album
 * @param {number} albumId - Album ID
 * @param {number} imageId - GalleryImage ID
 * @param {Object} data - Update data
 * @returns {Promise<Object|null>} - Updated image or null
 */
const updateAlbumImage = async (albumId, imageId, data) => {
  const image = await GalleryImage.findOne({
    where: { id: imageId, album_id: albumId },
  });

  if (!image) {
    return null;
  }

  const { caption, display_order } = data;
  const updateData = {};

  if (caption !== undefined) updateData.caption = caption;
  if (display_order !== undefined) updateData.display_order = display_order;

  await image.update(updateData);
  return image;
};

/**
 * Reorder images in album
 * @param {number} albumId - Album ID
 * @param {Array} orderData - Array of { id, display_order }
 * @returns {Promise<boolean>} - Success status
 */
const reorderAlbumImages = async (albumId, orderData) => {
  const updates = orderData.map(({ id, display_order }) =>
    GalleryImage.update({ display_order }, { where: { id, album_id: albumId } })
  );

  await Promise.all(updates);
  return true;
};

/**
 * Get album with all images
 * @param {number} id - Album ID
 * @returns {Promise<Object|null>} - Album with images or null
 */
const getAlbumWithImages = async (id) => {
  return GalleryAlbum.findByPk(id, {
    include: [
      {
        model: Media,
        as: 'coverImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
      },
      {
        model: GalleryImage,
        as: 'images',
        include: [
          {
            model: Media,
            as: 'media',
            attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text', 'width', 'height'],
          },
        ],
        order: [['display_order', 'ASC']],
      },
    ],
    order: [[{ model: GalleryImage, as: 'images' }, 'display_order', 'ASC']],
  });
};


/**
 * Get published albums for public API
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Paginated published albums
 */
const getPublishedAlbums = async (options = {}) => {
  const { page = 1, limit = 20 } = options;
  const offset = (page - 1) * limit;

  const { count, rows } = await GalleryAlbum.findAndCountAll({
    where: { is_published: true },
    limit: parseInt(limit),
    offset,
    order: [['display_order', 'ASC']],
    include: [
      {
        model: Media,
        as: 'coverImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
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
 * Get published album by slug with all images for public API
 * @param {string} slug - Album slug
 * @returns {Promise<Object|null>} - Album with images or null
 */
const getPublishedAlbumBySlug = async (slug) => {
  return GalleryAlbum.findOne({
    where: { slug, is_published: true },
    include: [
      {
        model: Media,
        as: 'coverImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
      },
      {
        model: GalleryImage,
        as: 'images',
        include: [
          {
            model: Media,
            as: 'media',
            attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text', 'width', 'height'],
          },
        ],
      },
    ],
    order: [[{ model: GalleryImage, as: 'images' }, 'display_order', 'ASC']],
  });
};

module.exports = {
  createAlbum,
  getAlbumById,
  getAlbumBySlug,
  getAlbumsList,
  updateAlbum,
  deleteAlbum,
  reorderAlbums,
  addImagesToAlbum,
  removeImageFromAlbum,
  updateAlbumImage,
  reorderAlbumImages,
  getAlbumWithImages,
  getPublishedAlbums,
  getPublishedAlbumBySlug,
};
