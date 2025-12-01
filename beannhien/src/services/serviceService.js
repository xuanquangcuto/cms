const { Op } = require('sequelize');
const { Service, Media } = require('../models');
const { generateSlug } = require('../utils/slugify');

/**
 * Create a new service
 * @param {Object} data - Service data
 * @returns {Promise<Object>} - Created service
 */
const createService = async (data) => {
  const { title, description, short_description, icon, featured_image_id, is_active, seo_meta } = data;

  // Generate slug from title
  let slug = generateSlug(title);

  // Check for slug uniqueness and append number if needed
  let slugExists = await Service.findOne({ where: { slug } });
  let counter = 1;
  while (slugExists) {
    slug = `${generateSlug(title)}-${counter}`;
    slugExists = await Service.findOne({ where: { slug } });
    counter++;
  }

  // Get max display_order
  const maxOrder = await Service.max('display_order') || 0;

  const service = await Service.create({
    title,
    slug,
    description,
    short_description,
    icon,
    featured_image_id,
    display_order: maxOrder + 1,
    is_active: is_active !== undefined ? is_active : true,
    seo_meta,
  });

  return getServiceById(service.id);
};

/**
 * Get service by ID with associations
 * @param {number} id - Service ID
 * @returns {Promise<Object|null>} - Service or null
 */
const getServiceById = async (id) => {
  return Service.findByPk(id, {
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
      },
    ],
  });
};

/**
 * Get service by slug
 * @param {string} slug - Service slug
 * @returns {Promise<Object|null>} - Service or null
 */
const getServiceBySlug = async (slug) => {
  return Service.findOne({
    where: { slug },
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
      },
    ],
  });
};


/**
 * Get services list with pagination
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Paginated services list
 */
const getServicesList = async (options = {}) => {
  const {
    page = 1,
    limit = 20,
    search = '',
    isActive,
    sortBy = 'display_order',
    sortOrder = 'ASC',
  } = options;

  const offset = (page - 1) * limit;
  const where = {};

  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { description: { [Op.like]: `%${search}%` } },
    ];
  }

  if (isActive !== undefined) {
    where.is_active = isActive;
  }

  const { count, rows } = await Service.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [[sortBy, sortOrder.toUpperCase()]],
    include: [
      {
        model: Media,
        as: 'featuredImage',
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
 * Update service
 * @param {number} id - Service ID
 * @param {Object} data - Update data
 * @returns {Promise<Object|null>} - Updated service or null
 */
const updateService = async (id, data) => {
  const service = await Service.findByPk(id);

  if (!service) {
    return null;
  }

  const { title, description, short_description, icon, featured_image_id, is_active, seo_meta } = data;

  const updateData = {};

  if (title !== undefined) {
    updateData.title = title;
    // Generate new slug if title changed
    if (title !== service.title) {
      let slug = generateSlug(title);
      let slugExists = await Service.findOne({ where: { slug, id: { [Op.ne]: id } } });
      let counter = 1;
      while (slugExists) {
        slug = `${generateSlug(title)}-${counter}`;
        slugExists = await Service.findOne({ where: { slug, id: { [Op.ne]: id } } });
        counter++;
      }
      updateData.slug = slug;
    }
  }

  if (description !== undefined) updateData.description = description;
  if (short_description !== undefined) updateData.short_description = short_description;
  if (icon !== undefined) updateData.icon = icon;
  if (featured_image_id !== undefined) updateData.featured_image_id = featured_image_id;
  if (is_active !== undefined) updateData.is_active = is_active;
  if (seo_meta !== undefined) updateData.seo_meta = seo_meta;

  await service.update(updateData);
  return getServiceById(id);
};

/**
 * Delete service
 * @param {number} id - Service ID
 * @returns {Promise<boolean>} - Success status
 */
const deleteService = async (id) => {
  const service = await Service.findByPk(id);

  if (!service) {
    return false;
  }

  await service.destroy();
  return true;
};

/**
 * Toggle service status
 * @param {number} id - Service ID
 * @returns {Promise<Object|null>} - Updated service or null
 */
const toggleServiceStatus = async (id) => {
  const service = await Service.findByPk(id);

  if (!service) {
    return null;
  }

  await service.update({ is_active: !service.is_active });
  return getServiceById(id);
};

/**
 * Reorder services
 * @param {Array} orderData - Array of { id, display_order }
 * @returns {Promise<boolean>} - Success status
 */
const reorderServices = async (orderData) => {
  const updates = orderData.map(({ id, display_order }) =>
    Service.update({ display_order }, { where: { id } })
  );

  await Promise.all(updates);
  return true;
};

/**
 * Get active services for public API
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Paginated active services
 */
const getActiveServices = async (options = {}) => {
  const { page = 1, limit = 20 } = options;
  const offset = (page - 1) * limit;

  const { count, rows } = await Service.findAndCountAll({
    where: { is_active: true },
    limit: parseInt(limit),
    offset,
    order: [['display_order', 'ASC']],
    include: [
      {
        model: Media,
        as: 'featuredImage',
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
 * Get active service by slug for public API
 * @param {string} slug - Service slug
 * @returns {Promise<Object|null>} - Service or null
 */
const getActiveServiceBySlug = async (slug) => {
  return Service.findOne({
    where: { slug, is_active: true },
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
      },
    ],
  });
};

module.exports = {
  createService,
  getServiceById,
  getServiceBySlug,
  getServicesList,
  updateService,
  deleteService,
  toggleServiceStatus,
  reorderServices,
  getActiveServices,
  getActiveServiceBySlug,
};
