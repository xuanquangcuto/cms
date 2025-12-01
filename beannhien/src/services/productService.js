const { Op } = require('sequelize');
const { ProductCategory, Product, Media } = require('../models');
const { generateSlug } = require('../utils/slugify');

// ==================== PRODUCT CATEGORIES ====================

/**
 * Create a new product category
 * @param {Object} data - Category data
 * @returns {Promise<Object>} - Created category
 */
const createCategory = async (data) => {
  const { name, description, featured_image_id, parent_id, is_active, seo_meta } = data;

  // Generate slug from name
  let slug = generateSlug(name);

  // Check for slug uniqueness
  let slugExists = await ProductCategory.findOne({ where: { slug } });
  let counter = 1;
  while (slugExists) {
    slug = `${generateSlug(name)}-${counter}`;
    slugExists = await ProductCategory.findOne({ where: { slug } });
    counter++;
  }

  // Get max display_order
  const maxOrder = (await ProductCategory.max('display_order')) || 0;

  const category = await ProductCategory.create({
    name,
    slug,
    description,
    featured_image_id,
    parent_id,
    display_order: maxOrder + 1,
    is_active: is_active !== undefined ? is_active : true,
    seo_meta,
  });

  return getCategoryById(category.id);
};

/**
 * Get category by ID with associations
 * @param {number} id - Category ID
 * @returns {Promise<Object|null>} - Category or null
 */
const getCategoryById = async (id) => {
  return ProductCategory.findByPk(id, {
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
      },
      {
        model: ProductCategory,
        as: 'parent',
        attributes: ['id', 'name', 'slug'],
      },
      {
        model: ProductCategory,
        as: 'children',
        attributes: ['id', 'name', 'slug', 'is_active'],
      },
    ],
  });
};

/**
 * Get categories list with pagination
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Paginated categories list
 */
const getCategoriesList = async (options = {}) => {
  const {
    page = 1,
    limit = 20,
    search = '',
    isActive,
    parentId,
    sortBy = 'display_order',
    sortOrder = 'ASC',
  } = options;

  const offset = (page - 1) * limit;
  const where = {};

  if (search) {
    where.name = { [Op.like]: `%${search}%` };
  }

  if (isActive !== undefined) {
    where.is_active = isActive;
  }

  if (parentId !== undefined) {
    where.parent_id = parentId === 'null' ? null : parentId;
  }

  const { count, rows } = await ProductCategory.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [[sortBy, sortOrder.toUpperCase()]],
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium'],
      },
      {
        model: ProductCategory,
        as: 'parent',
        attributes: ['id', 'name', 'slug'],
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
 * Get all categories in tree structure
 * @returns {Promise<Array>} - Categories tree
 */
const getCategoriesTree = async () => {
  const categories = await ProductCategory.findAll({
    where: { is_active: true },
    order: [['display_order', 'ASC']],
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium'],
      },
    ],
  });

  // Build tree structure
  const categoryMap = {};
  const tree = [];

  categories.forEach((cat) => {
    categoryMap[cat.id] = { ...cat.toJSON(), children: [] };
  });

  categories.forEach((cat) => {
    if (cat.parent_id && categoryMap[cat.parent_id]) {
      categoryMap[cat.parent_id].children.push(categoryMap[cat.id]);
    } else if (!cat.parent_id) {
      tree.push(categoryMap[cat.id]);
    }
  });

  return tree;
};

/**
 * Update category
 * @param {number} id - Category ID
 * @param {Object} data - Update data
 * @returns {Promise<Object|null>} - Updated category or null
 */
const updateCategory = async (id, data) => {
  const category = await ProductCategory.findByPk(id);

  if (!category) {
    return null;
  }

  const { name, description, featured_image_id, parent_id, is_active, seo_meta } = data;
  const updateData = {};

  if (name !== undefined) {
    updateData.name = name;
    // Generate new slug if name changed
    if (name !== category.name) {
      let slug = generateSlug(name);
      let slugExists = await ProductCategory.findOne({ where: { slug, id: { [Op.ne]: id } } });
      let counter = 1;
      while (slugExists) {
        slug = `${generateSlug(name)}-${counter}`;
        slugExists = await ProductCategory.findOne({ where: { slug, id: { [Op.ne]: id } } });
        counter++;
      }
      updateData.slug = slug;
    }
  }

  if (description !== undefined) updateData.description = description;
  if (featured_image_id !== undefined) updateData.featured_image_id = featured_image_id;
  if (parent_id !== undefined) updateData.parent_id = parent_id;
  if (is_active !== undefined) updateData.is_active = is_active;
  if (seo_meta !== undefined) updateData.seo_meta = seo_meta;

  await category.update(updateData);
  return getCategoryById(id);
};

/**
 * Delete category
 * @param {number} id - Category ID
 * @returns {Promise<boolean>} - Success status
 */
const deleteCategory = async (id) => {
  const category = await ProductCategory.findByPk(id);

  if (!category) {
    return false;
  }

  // Check for child categories
  const childCount = await ProductCategory.count({ where: { parent_id: id } });
  if (childCount > 0) {
    throw new Error('Cannot delete category with child categories');
  }

  // Check for products in this category
  const productCount = await Product.count({ where: { category_id: id } });
  if (productCount > 0) {
    throw new Error('Cannot delete category with products');
  }

  await category.destroy();
  return true;
};

/**
 * Reorder categories
 * @param {Array} orderData - Array of { id, display_order }
 * @returns {Promise<boolean>} - Success status
 */
const reorderCategories = async (orderData) => {
  for (const item of orderData) {
    await ProductCategory.update({ display_order: item.display_order }, { where: { id: item.id } });
  }
  return true;
};

// ==================== PRODUCTS ====================

/**
 * Create a new product
 * @param {Object} data - Product data
 * @returns {Promise<Object>} - Created product with associations
 */
const createProduct = async (data) => {
  const {
    name,
    sku,
    short_description,
    description,
    price,
    sale_price,
    featured_image_id,
    gallery_images,
    category_id,
    status,
    is_featured,
    specifications,
    seo_meta,
  } = data;

  // Generate slug from name
  let slug = generateSlug(name);

  // Check for slug uniqueness
  let slugExists = await Product.findOne({ where: { slug } });
  let counter = 1;
  while (slugExists) {
    slug = `${generateSlug(name)}-${counter}`;
    slugExists = await Product.findOne({ where: { slug } });
    counter++;
  }

  // Get max display_order
  const maxOrder = (await Product.max('display_order')) || 0;

  const product = await Product.create({
    name,
    slug,
    sku,
    short_description,
    description,
    price,
    sale_price,
    featured_image_id,
    gallery_images,
    category_id,
    status: status || 'draft',
    is_featured: is_featured || false,
    display_order: maxOrder + 1,
    specifications,
    seo_meta,
  });

  return getProductById(product.id);
};

/**
 * Get product by ID with associations
 * @param {number} id - Product ID
 * @returns {Promise<Object|null>} - Product or null
 */
const getProductById = async (id) => {
  return Product.findByPk(id, {
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
      },
      {
        model: ProductCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
      },
    ],
  });
};

/**
 * Get product by slug
 * @param {string} slug - Product slug
 * @returns {Promise<Object|null>} - Product or null
 */
const getProductBySlug = async (slug) => {
  return Product.findOne({
    where: { slug },
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
      },
      {
        model: ProductCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
      },
    ],
  });
};

/**
 * Get products list with pagination
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Paginated products list
 */
const getProductsList = async (options = {}) => {
  const {
    page = 1,
    limit = 20,
    search = '',
    categoryId,
    status,
    isFeatured,
    minPrice,
    maxPrice,
    sortBy = 'created_at',
    sortOrder = 'DESC',
  } = options;

  const offset = (page - 1) * limit;
  const where = {};

  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { short_description: { [Op.like]: `%${search}%` } },
      { sku: { [Op.like]: `%${search}%` } },
    ];
  }

  if (categoryId) {
    where.category_id = categoryId;
  }

  if (status) {
    where.status = status;
  }

  if (isFeatured !== undefined) {
    where.is_featured = isFeatured;
  }

  if (minPrice !== undefined) {
    where.price = { ...where.price, [Op.gte]: minPrice };
  }

  if (maxPrice !== undefined) {
    where.price = { ...where.price, [Op.lte]: maxPrice };
  }

  const { count, rows } = await Product.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [[sortBy, sortOrder.toUpperCase()]],
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium'],
      },
      {
        model: ProductCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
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
 * Update product
 * @param {number} id - Product ID
 * @param {Object} data - Update data
 * @returns {Promise<Object|null>} - Updated product or null
 */
const updateProduct = async (id, data) => {
  const product = await Product.findByPk(id);

  if (!product) {
    return null;
  }

  const {
    name,
    sku,
    short_description,
    description,
    price,
    sale_price,
    featured_image_id,
    gallery_images,
    category_id,
    status,
    is_featured,
    specifications,
    seo_meta,
  } = data;

  const updateData = {};

  if (name !== undefined) {
    updateData.name = name;
    // Generate new slug if name changed
    if (name !== product.name) {
      let slug = generateSlug(name);
      let slugExists = await Product.findOne({ where: { slug, id: { [Op.ne]: id } } });
      let counter = 1;
      while (slugExists) {
        slug = `${generateSlug(name)}-${counter}`;
        slugExists = await Product.findOne({ where: { slug, id: { [Op.ne]: id } } });
        counter++;
      }
      updateData.slug = slug;
    }
  }

  if (sku !== undefined) updateData.sku = sku;
  if (short_description !== undefined) updateData.short_description = short_description;
  if (description !== undefined) updateData.description = description;
  if (price !== undefined) updateData.price = price;
  if (sale_price !== undefined) updateData.sale_price = sale_price;
  if (featured_image_id !== undefined) updateData.featured_image_id = featured_image_id;
  if (gallery_images !== undefined) updateData.gallery_images = gallery_images;
  if (category_id !== undefined) updateData.category_id = category_id;
  if (status !== undefined) updateData.status = status;
  if (is_featured !== undefined) updateData.is_featured = is_featured;
  if (specifications !== undefined) updateData.specifications = specifications;
  if (seo_meta !== undefined) updateData.seo_meta = seo_meta;

  await product.update(updateData);
  return getProductById(id);
};

/**
 * Delete product
 * @param {number} id - Product ID
 * @returns {Promise<boolean>} - Success status
 */
const deleteProduct = async (id) => {
  const product = await Product.findByPk(id);

  if (!product) {
    return false;
  }

  await product.destroy();
  return true;
};

/**
 * Reorder products
 * @param {Array} orderData - Array of { id, display_order }
 * @returns {Promise<boolean>} - Success status
 */
const reorderProducts = async (orderData) => {
  for (const item of orderData) {
    await Product.update({ display_order: item.display_order }, { where: { id: item.id } });
  }
  return true;
};

// ==================== PUBLIC API ====================

/**
 * Get published products for public API
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Paginated products list
 */
const getPublishedProducts = async (options = {}) => {
  const {
    page = 1,
    limit = 12,
    categorySlug,
    search,
    isFeatured,
    minPrice,
    maxPrice,
    sortBy = 'display_order',
    sortOrder = 'ASC',
  } = options;

  const offset = (page - 1) * limit;
  const where = {
    status: 'published',
  };

  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { short_description: { [Op.like]: `%${search}%` } },
    ];
  }

  if (isFeatured !== undefined) {
    where.is_featured = isFeatured;
  }

  if (minPrice !== undefined) {
    where.price = { ...where.price, [Op.gte]: minPrice };
  }

  if (maxPrice !== undefined) {
    where.price = { ...where.price, [Op.lte]: maxPrice };
  }

  const include = [
    {
      model: Media,
      as: 'featuredImage',
      attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
    },
    {
      model: ProductCategory,
      as: 'category',
      attributes: ['id', 'name', 'slug'],
    },
  ];

  // Filter by category slug if provided
  if (categorySlug) {
    include[1].where = { slug: categorySlug, is_active: true };
    include[1].required = true;
  }

  const { count, rows } = await Product.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [[sortBy, sortOrder.toUpperCase()]],
    include,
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
 * Get published product by slug for public API
 * @param {string} slug - Product slug
 * @param {boolean} incrementView - Whether to increment view count
 * @returns {Promise<Object|null>} - Product or null
 */
const getPublishedProductBySlug = async (slug, incrementView = true) => {
  const product = await Product.findOne({
    where: {
      slug,
      status: 'published',
    },
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
      },
      {
        model: ProductCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
      },
    ],
  });

  if (product && incrementView) {
    await product.increment('view_count');
  }

  return product;
};

/**
 * Get active categories for public API
 * @returns {Promise<Array>} - Array of active categories
 */
const getActiveCategories = async () => {
  return ProductCategory.findAll({
    where: { is_active: true },
    order: [['display_order', 'ASC']],
    attributes: ['id', 'name', 'slug', 'description', 'parent_id'],
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium'],
      },
    ],
  });
};

/**
 * Get featured products for public API
 * @param {number} limit - Number of products to return
 * @returns {Promise<Array>} - Array of featured products
 */
const getFeaturedProducts = async (limit = 8) => {
  return Product.findAll({
    where: {
      status: 'published',
      is_featured: true,
    },
    limit: parseInt(limit),
    order: [['display_order', 'ASC']],
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
      },
      {
        model: ProductCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
      },
    ],
  });
};

/**
 * Get related products for public API
 * @param {number} productId - Current product ID
 * @param {number} categoryId - Category ID
 * @param {number} limit - Number of products to return
 * @returns {Promise<Array>} - Array of related products
 */
const getRelatedProducts = async (productId, categoryId, limit = 4) => {
  return Product.findAll({
    where: {
      status: 'published',
      id: { [Op.ne]: productId },
      category_id: categoryId,
    },
    limit: parseInt(limit),
    order: [['display_order', 'ASC']],
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium'],
      },
    ],
  });
};

module.exports = {
  // Categories
  createCategory,
  getCategoryById,
  getCategoriesList,
  getCategoriesTree,
  updateCategory,
  deleteCategory,
  reorderCategories,
  // Products
  createProduct,
  getProductById,
  getProductBySlug,
  getProductsList,
  updateProduct,
  deleteProduct,
  reorderProducts,
  // Public
  getPublishedProducts,
  getPublishedProductBySlug,
  getActiveCategories,
  getFeaturedProducts,
  getRelatedProducts,
};
