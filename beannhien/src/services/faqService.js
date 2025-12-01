const { Op } = require('sequelize');
const { FaqCategory, FaqItem } = require('../models');
const { generateSlug } = require('../utils/slugify');

// ==================== FAQ CATEGORIES ====================

/**
 * Create a new FAQ category
 * @param {Object} data - Category data
 * @returns {Promise<Object>} - Created category
 */
const createCategory = async (data) => {
  const { name, is_active } = data;

  // Generate slug from name
  let slug = generateSlug(name);

  // Check for slug uniqueness
  let slugExists = await FaqCategory.findOne({ where: { slug } });
  let counter = 1;
  while (slugExists) {
    slug = `${generateSlug(name)}-${counter}`;
    slugExists = await FaqCategory.findOne({ where: { slug } });
    counter++;
  }

  // Get max display_order
  const maxOrder = (await FaqCategory.max('display_order')) || 0;

  const category = await FaqCategory.create({
    name,
    slug,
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
  return FaqCategory.findByPk(id);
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

  const { count, rows } = await FaqCategory.findAndCountAll({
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
  const category = await FaqCategory.findByPk(id);

  if (!category) {
    return null;
  }

  const { name, is_active } = data;
  const updateData = {};

  if (name !== undefined) {
    updateData.name = name;
    // Generate new slug if name changed
    if (name !== category.name) {
      let slug = generateSlug(name);
      let slugExists = await FaqCategory.findOne({ where: { slug, id: { [Op.ne]: id } } });
      let counter = 1;
      while (slugExists) {
        slug = `${generateSlug(name)}-${counter}`;
        slugExists = await FaqCategory.findOne({ where: { slug, id: { [Op.ne]: id } } });
        counter++;
      }
      updateData.slug = slug;
    }
  }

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
  const category = await FaqCategory.findByPk(id);

  if (!category) {
    return false;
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
  const updates = orderData.map(({ id, display_order }) =>
    FaqCategory.update({ display_order }, { where: { id } })
  );

  await Promise.all(updates);
  return true;
};


// ==================== FAQ ITEMS ====================

/**
 * Create a new FAQ item
 * @param {Object} data - Item data
 * @returns {Promise<Object>} - Created item with category
 */
const createItem = async (data) => {
  const { category_id, question, answer, is_active } = data;

  // Get max display_order for this category
  const maxOrder = (await FaqItem.max('display_order', { where: { category_id } })) || 0;

  const item = await FaqItem.create({
    category_id,
    question,
    answer,
    display_order: maxOrder + 1,
    is_active: is_active !== undefined ? is_active : true,
  });

  return getItemById(item.id);
};

/**
 * Get item by ID with category
 * @param {number} id - Item ID
 * @returns {Promise<Object|null>} - Item or null
 */
const getItemById = async (id) => {
  return FaqItem.findByPk(id, {
    include: [
      {
        model: FaqCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
      },
    ],
  });
};

/**
 * Get items list with pagination
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Paginated items list
 */
const getItemsList = async (options = {}) => {
  const {
    page = 1,
    limit = 20,
    search = '',
    categoryId,
    isActive,
    sortBy = 'display_order',
    sortOrder = 'ASC',
  } = options;

  const offset = (page - 1) * limit;
  const where = {};

  if (search) {
    where[Op.or] = [
      { question: { [Op.like]: `%${search}%` } },
      { answer: { [Op.like]: `%${search}%` } },
    ];
  }

  if (categoryId) {
    where.category_id = categoryId;
  }

  if (isActive !== undefined) {
    where.is_active = isActive;
  }

  const { count, rows } = await FaqItem.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [[sortBy, sortOrder.toUpperCase()]],
    include: [
      {
        model: FaqCategory,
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
 * Update item
 * @param {number} id - Item ID
 * @param {Object} data - Update data
 * @returns {Promise<Object|null>} - Updated item or null
 */
const updateItem = async (id, data) => {
  const item = await FaqItem.findByPk(id);

  if (!item) {
    return null;
  }

  const { category_id, question, answer, is_active } = data;
  const updateData = {};

  if (category_id !== undefined) updateData.category_id = category_id;
  if (question !== undefined) updateData.question = question;
  if (answer !== undefined) updateData.answer = answer;
  if (is_active !== undefined) updateData.is_active = is_active;

  await item.update(updateData);
  return getItemById(id);
};

/**
 * Delete item
 * @param {number} id - Item ID
 * @returns {Promise<boolean>} - Success status
 */
const deleteItem = async (id) => {
  const item = await FaqItem.findByPk(id);

  if (!item) {
    return false;
  }

  await item.destroy();
  return true;
};

/**
 * Reorder items within a category
 * @param {Array} orderData - Array of { id, display_order }
 * @returns {Promise<boolean>} - Success status
 */
const reorderItems = async (orderData) => {
  const updates = orderData.map(({ id, display_order }) =>
    FaqItem.update({ display_order }, { where: { id } })
  );

  await Promise.all(updates);
  return true;
};


// ==================== PUBLIC API ====================

/**
 * Get FAQ list grouped by category for public API
 * @returns {Promise<Array>} - FAQ grouped by category
 */
const getFaqGroupedByCategory = async () => {
  const categories = await FaqCategory.findAll({
    where: { is_active: true },
    order: [
      ['display_order', 'ASC'],
      [{ model: FaqItem, as: 'items' }, 'display_order', 'ASC'],
    ],
    include: [
      {
        model: FaqItem,
        as: 'items',
        where: { is_active: true },
        required: false,
        attributes: ['id', 'question', 'answer', 'display_order'],
      },
    ],
  });

  return categories;
};

module.exports = {
  // Categories
  createCategory,
  getCategoryById,
  getCategoriesList,
  updateCategory,
  deleteCategory,
  reorderCategories,
  // Items
  createItem,
  getItemById,
  getItemsList,
  updateItem,
  deleteItem,
  reorderItems,
  // Public
  getFaqGroupedByCategory,
};
