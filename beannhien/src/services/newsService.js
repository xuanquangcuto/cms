const { Op } = require('sequelize');
const { NewsCategory, NewsArticle, NewsTag, Media, User } = require('../models');
const { generateSlug } = require('../utils/slugify');

// ==================== NEWS CATEGORIES ====================

/**
 * Create a new news category
 * @param {Object} data - Category data
 * @returns {Promise<Object>} - Created category
 */
const createCategory = async (data) => {
  const { name, description, is_active } = data;

  // Generate slug from name
  let slug = generateSlug(name);

  // Check for slug uniqueness
  let slugExists = await NewsCategory.findOne({ where: { slug } });
  let counter = 1;
  while (slugExists) {
    slug = `${generateSlug(name)}-${counter}`;
    slugExists = await NewsCategory.findOne({ where: { slug } });
    counter++;
  }

  // Get max display_order
  const maxOrder = (await NewsCategory.max('display_order')) || 0;

  const category = await NewsCategory.create({
    name,
    slug,
    description,
    display_order: maxOrder + 1,
    is_active: is_active !== undefined ? is_active : true,
  });

  return category;
};

/**
 * Get category by ID
 * @param {number} id - Category ID
 * @returns {Promise<Object|null>} - Category or null
 */
const getCategoryById = async (id) => {
  return NewsCategory.findByPk(id);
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

  const { count, rows } = await NewsCategory.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [[sortBy, sortOrder.toUpperCase()]],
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
 * Update category
 * @param {number} id - Category ID
 * @param {Object} data - Update data
 * @returns {Promise<Object|null>} - Updated category or null
 */
const updateCategory = async (id, data) => {
  const category = await NewsCategory.findByPk(id);

  if (!category) {
    return null;
  }

  const { name, description, is_active } = data;
  const updateData = {};

  if (name !== undefined) {
    updateData.name = name;
    // Generate new slug if name changed
    if (name !== category.name) {
      let slug = generateSlug(name);
      let slugExists = await NewsCategory.findOne({ where: { slug, id: { [Op.ne]: id } } });
      let counter = 1;
      while (slugExists) {
        slug = `${generateSlug(name)}-${counter}`;
        slugExists = await NewsCategory.findOne({ where: { slug, id: { [Op.ne]: id } } });
        counter++;
      }
      updateData.slug = slug;
    }
  }

  if (description !== undefined) updateData.description = description;
  if (is_active !== undefined) updateData.is_active = is_active;

  await category.update(updateData);
  return category;
};

/**
 * Delete category
 * @param {number} id - Category ID
 * @returns {Promise<boolean>} - Success status
 */
const deleteCategory = async (id) => {
  const category = await NewsCategory.findByPk(id);

  if (!category) {
    return false;
  }

  await category.destroy();
  return true;
};

// ==================== NEWS TAGS ====================

/**
 * Find or create tags by names
 * @param {Array<string>} tagNames - Array of tag names
 * @returns {Promise<Array>} - Array of tag instances
 */
const findOrCreateTags = async (tagNames) => {
  const tags = [];
  for (const name of tagNames) {
    const slug = generateSlug(name);
    const [tag] = await NewsTag.findOrCreate({
      where: { slug },
      defaults: { name, slug },
    });
    tags.push(tag);
  }
  return tags;
};

/**
 * Get all tags
 * @returns {Promise<Array>} - Array of tags
 */
const getAllTags = async () => {
  return NewsTag.findAll({
    order: [['name', 'ASC']],
  });
};

/**
 * Create a new tag
 * @param {Object} tagData - Tag data
 * @returns {Promise<Object>} - Created tag
 */
const createTag = async (tagData) => {
  return NewsTag.create(tagData);
};

/**
 * Get tag by ID
 * @param {number} id - Tag ID
 * @returns {Promise<Object|null>} - Tag or null
 */
const getTagById = async (id) => {
  return NewsTag.findByPk(id);
};

/**
 * Update tag
 * @param {number} id - Tag ID
 * @param {Object} updateData - Update data
 * @returns {Promise<Object|null>} - Updated tag or null
 */
const updateTag = async (id, updateData) => {
  const [updatedRowsCount] = await NewsTag.update(updateData, {
    where: { id },
  });

  if (updatedRowsCount === 0) {
    return null;
  }

  return getTagById(id);
};

/**
 * Delete tag
 * @param {number} id - Tag ID
 * @returns {Promise<boolean>} - Success status
 */
const deleteTag = async (id) => {
  const deletedRowsCount = await NewsTag.destroy({
    where: { id },
  });

  return deletedRowsCount > 0;
};


// ==================== NEWS ARTICLES ====================

/**
 * Create a new article
 * @param {Object} data - Article data
 * @param {number} authorId - Author user ID
 * @returns {Promise<Object>} - Created article with associations
 */
const createArticle = async (data, authorId) => {
  const {
    title,
    excerpt,
    content,
    featured_image_id,
    category_id,
    status,
    publish_date,
    seo_meta,
    tags,
  } = data;

  // Generate slug from title
  let slug = generateSlug(title);

  // Check for slug uniqueness
  let slugExists = await NewsArticle.findOne({ where: { slug } });
  let counter = 1;
  while (slugExists) {
    slug = `${generateSlug(title)}-${counter}`;
    slugExists = await NewsArticle.findOne({ where: { slug } });
    counter++;
  }

  // Determine publish_date based on status
  let finalPublishDate = publish_date;
  if (status === 'published' && !publish_date) {
    finalPublishDate = new Date();
  }

  const article = await NewsArticle.create({
    title,
    slug,
    excerpt,
    content,
    featured_image_id,
    category_id,
    author_id: authorId,
    status: status || 'draft',
    publish_date: finalPublishDate,
    seo_meta,
  });

  // Handle tags
  if (tags && Array.isArray(tags) && tags.length > 0) {
    const tagInstances = await findOrCreateTags(tags);
    await article.setTags(tagInstances);
  }

  return getArticleById(article.id);
};

/**
 * Get article by ID with associations
 * @param {number} id - Article ID
 * @returns {Promise<Object|null>} - Article or null
 */
const getArticleById = async (id) => {
  return NewsArticle.findByPk(id, {
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
      },
      {
        model: NewsCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
      },
      {
        model: User,
        as: 'author',
        attributes: ['id', 'full_name', 'email'],
      },
      {
        model: NewsTag,
        as: 'tags',
        attributes: ['id', 'name', 'slug'],
        through: { attributes: [] },
      },
    ],
  });
};

/**
 * Get articles list with pagination
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Paginated articles list
 */
const getArticlesList = async (options = {}) => {
  const {
    page = 1,
    limit = 20,
    search = '',
    categoryId,
    status,
    authorId,
    sortBy = 'created_at',
    sortOrder = 'DESC',
  } = options;

  const offset = (page - 1) * limit;
  const where = {};

  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { excerpt: { [Op.like]: `%${search}%` } },
    ];
  }

  if (categoryId) {
    where.category_id = categoryId;
  }

  if (status) {
    where.status = status;
  }

  if (authorId) {
    where.author_id = authorId;
  }

  const { count, rows } = await NewsArticle.findAndCountAll({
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
        model: NewsCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
      },
      {
        model: User,
        as: 'author',
        attributes: ['id', 'full_name'],
      },
      {
        model: NewsTag,
        as: 'tags',
        attributes: ['id', 'name', 'slug'],
        through: { attributes: [] },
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
 * Update article
 * @param {number} id - Article ID
 * @param {Object} data - Update data
 * @returns {Promise<Object|null>} - Updated article or null
 */
const updateArticle = async (id, data) => {
  const article = await NewsArticle.findByPk(id);

  if (!article) {
    return null;
  }

  const {
    title,
    excerpt,
    content,
    featured_image_id,
    category_id,
    status,
    publish_date,
    seo_meta,
    tags,
  } = data;

  const updateData = {};

  if (title !== undefined) {
    updateData.title = title;
    // Generate new slug if title changed
    if (title !== article.title) {
      let slug = generateSlug(title);
      let slugExists = await NewsArticle.findOne({ where: { slug, id: { [Op.ne]: id } } });
      let counter = 1;
      while (slugExists) {
        slug = `${generateSlug(title)}-${counter}`;
        slugExists = await NewsArticle.findOne({ where: { slug, id: { [Op.ne]: id } } });
        counter++;
      }
      updateData.slug = slug;
    }
  }

  if (excerpt !== undefined) updateData.excerpt = excerpt;
  if (content !== undefined) updateData.content = content;
  if (featured_image_id !== undefined) updateData.featured_image_id = featured_image_id;
  if (category_id !== undefined) updateData.category_id = category_id;
  if (seo_meta !== undefined) updateData.seo_meta = seo_meta;

  // Handle status and publish_date
  if (status !== undefined) {
    updateData.status = status;
    // If publishing now and no publish_date set, set it to now
    if (status === 'published' && !article.publish_date && !publish_date) {
      updateData.publish_date = new Date();
    }
  }

  if (publish_date !== undefined) {
    updateData.publish_date = publish_date;
  }

  await article.update(updateData);

  // Handle tags
  if (tags !== undefined) {
    if (Array.isArray(tags) && tags.length > 0) {
      const tagInstances = await findOrCreateTags(tags);
      await article.setTags(tagInstances);
    } else {
      await article.setTags([]);
    }
  }

  return getArticleById(id);
};

/**
 * Delete article
 * @param {number} id - Article ID
 * @returns {Promise<boolean>} - Success status
 */
const deleteArticle = async (id) => {
  const article = await NewsArticle.findByPk(id);

  if (!article) {
    return false;
  }

  await article.destroy();
  return true;
};

/**
 * Publish scheduled articles
 * Called by cron job to publish articles with scheduled status and past publish_date
 * @returns {Promise<number>} - Number of articles published
 */
const publishScheduledArticles = async () => {
  const now = new Date();

  const [affectedCount] = await NewsArticle.update(
    { status: 'published' },
    {
      where: {
        status: 'scheduled',
        publish_date: { [Op.lte]: now },
      },
    }
  );

  return affectedCount;
};

// ==================== PUBLIC API ====================

/**
 * Get published articles for public API
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Paginated articles list
 */
const getPublishedArticles = async (options = {}) => {
  const {
    page = 1,
    limit = 10,
    categorySlug,
    search,
  } = options;

  const offset = (page - 1) * limit;
  const where = {
    status: 'published',
    publish_date: { [Op.lte]: new Date() },
  };

  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { excerpt: { [Op.like]: `%${search}%` } },
      { content: { [Op.like]: `%${search}%` } },
    ];
  }

  const include = [
    {
      model: Media,
      as: 'featuredImage',
      attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
    },
    {
      model: NewsCategory,
      as: 'category',
      attributes: ['id', 'name', 'slug'],
    },
    {
      model: User,
      as: 'author',
      attributes: ['id', 'full_name'],
    },
    {
      model: NewsTag,
      as: 'tags',
      attributes: ['id', 'name', 'slug'],
      through: { attributes: [] },
    },
  ];

  // Filter by category slug if provided
  if (categorySlug) {
    include[1].where = { slug: categorySlug, is_active: true };
    include[1].required = true;
  }

  const { count, rows } = await NewsArticle.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [['publish_date', 'DESC']],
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
 * Get published article by slug for public API
 * @param {string} slug - Article slug
 * @param {boolean} incrementView - Whether to increment view count
 * @returns {Promise<Object|null>} - Article or null
 */
const getPublishedArticleBySlug = async (slug, incrementView = true) => {
  const article = await NewsArticle.findOne({
    where: {
      slug,
      status: 'published',
      publish_date: { [Op.lte]: new Date() },
    },
    include: [
      {
        model: Media,
        as: 'featuredImage',
        attributes: ['id', 'filename', 'path', 'thumbnail_small', 'thumbnail_medium', 'thumbnail_large', 'alt_text'],
      },
      {
        model: NewsCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
      },
      {
        model: User,
        as: 'author',
        attributes: ['id', 'full_name'],
      },
      {
        model: NewsTag,
        as: 'tags',
        attributes: ['id', 'name', 'slug'],
        through: { attributes: [] },
      },
    ],
  });

  if (article && incrementView) {
    await article.increment('view_count');
  }

  return article;
};

/**
 * Get active categories for public API
 * @returns {Promise<Array>} - Array of active categories
 */
const getActiveCategories = async () => {
  return NewsCategory.findAll({
    where: { is_active: true },
    order: [['display_order', 'ASC']],
    attributes: ['id', 'name', 'slug', 'description'],
  });
};

module.exports = {
  // Categories
  createCategory,
  getCategoryById,
  getCategoriesList,
  updateCategory,
  deleteCategory,
  // Tags
  findOrCreateTags,
  getAllTags,
  createTag,
  getTagById,
  updateTag,
  deleteTag,
  // Articles
  createArticle,
  getArticleById,
  getArticlesList,
  updateArticle,
  deleteArticle,
  publishScheduledArticles,
  // Public
  getPublishedArticles,
  getPublishedArticleBySlug,
  getActiveCategories,
};
