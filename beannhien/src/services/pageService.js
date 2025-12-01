const { Page, PageRevision, User } = require('../models');
const { Op } = require('sequelize');

/**
 * Get all pages with pagination
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Paginated pages
 */
const getAllPages = async (options = {}) => {
  const { page = 1, limit = 20, search, is_active } = options;
  const offset = (page - 1) * limit;

  const where = {};
  if (search) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search}%` } },
      { slug: { [Op.like]: `%${search}%` } },
    ];
  }
  if (is_active !== undefined) {
    where.is_active = is_active === 'true' || is_active === true;
  }

  const { count, rows } = await Page.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [['sort_order', 'ASC'], ['created_at', 'DESC']],
  });

  return {
    pages: rows,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: count,
      totalPages: Math.ceil(count / limit),
    },
  };
};

/**
 * Create a new page
 * @param {Object} data - Page data
 * @returns {Promise<Object>} - Created page
 */
const createPage = async (data) => {
  const { slug, title, content, seo_meta, is_active = true } = data;

  // Check if slug already exists
  const existingPage = await Page.findOne({ where: { slug } });
  if (existingPage) {
    return { error: 'SLUG_EXISTS' };
  }

  const page = await Page.create({
    slug,
    title,
    content: content || {},
    seo_meta: seo_meta || {},
    is_active,
  });

  return page;
};

/**
 * Delete a page by slug
 * @param {string} slug - Page slug
 * @returns {Promise<Object>} - Result
 */
const deletePage = async (slug) => {
  const page = await Page.findOne({ where: { slug } });

  if (!page) {
    return { error: 'PAGE_NOT_FOUND' };
  }

  // Delete all revisions first
  await PageRevision.destroy({ where: { page_id: page.id } });

  // Delete the page
  await page.destroy();

  return { success: true };
};

/**
 * Get page by slug
 * @param {string} slug - Page slug
 * @returns {Promise<Object|null>} - Page record or null
 */
const getPageBySlug = async (slug) => {
  return Page.findOne({
    where: { slug },
    include: [
      {
        model: PageRevision,
        as: 'revisions',
        limit: 1,
        order: [['created_at', 'DESC']],
        include: [
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'full_name', 'email'],
          },
        ],
      },
    ],
  });
};

/**
 * Update page content and create revision
 * @param {string} slug - Page slug
 * @param {Object} data - Update data
 * @param {number} userId - User ID making the update
 * @returns {Promise<Object|null>} - Updated page or null
 */
const updatePage = async (slug, data, userId) => {
  const page = await Page.findOne({ where: { slug } });

  if (!page) {
    return null;
  }

  // Create revision before updating
  await PageRevision.create({
    page_id: page.id,
    content: page.content,
    created_by: userId,
    change_note: data.change_note || null,
  });

  // Update page content
  const updateData = {};
  if (data.title !== undefined) updateData.title = data.title;
  if (data.content !== undefined) updateData.content = data.content;
  if (data.seo_meta !== undefined) updateData.seo_meta = data.seo_meta;
  if (data.is_active !== undefined) updateData.is_active = data.is_active;

  await page.update(updateData);

  return getPageBySlug(slug);
};


/**
 * Get page revisions with pagination
 * @param {string} slug - Page slug
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Paginated revisions
 */
const getPageRevisions = async (slug, options = {}) => {
  const { page = 1, limit = 20 } = options;
  const offset = (page - 1) * limit;

  const pageRecord = await Page.findOne({ where: { slug } });

  if (!pageRecord) {
    return null;
  }

  const { count, rows } = await PageRevision.findAndCountAll({
    where: { page_id: pageRecord.id },
    limit: parseInt(limit),
    offset,
    order: [['created_at', 'DESC']],
    include: [
      {
        model: User,
        as: 'creator',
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
 * Restore page content from revision
 * @param {string} slug - Page slug
 * @param {number} revisionId - Revision ID to restore
 * @param {number} userId - User ID making the restore
 * @returns {Promise<Object|null>} - Updated page or null
 */
const restoreRevision = async (slug, revisionId, userId) => {
  const page = await Page.findOne({ where: { slug } });

  if (!page) {
    return { error: 'PAGE_NOT_FOUND' };
  }

  const revision = await PageRevision.findOne({
    where: { id: revisionId, page_id: page.id },
  });

  if (!revision) {
    return { error: 'REVISION_NOT_FOUND' };
  }

  // Create a new revision with current content before restoring
  await PageRevision.create({
    page_id: page.id,
    content: page.content,
    created_by: userId,
    change_note: `Restored from revision #${revisionId}`,
  });

  // Restore content from the selected revision
  await page.update({ content: revision.content });

  return getPageBySlug(slug);
};

/**
 * Update pages sort order
 * @param {Array} pageOrders - Array of {id, sort_order}
 * @returns {Promise<Object>} - Result
 */
const updatePagesOrder = async (pageOrders) => {
  try {
    // Update each page's sort_order
    const updatePromises = pageOrders.map(({ id, sort_order }) =>
      Page.update({ sort_order }, { where: { id } })
    );
    
    await Promise.all(updatePromises);
    return { success: true };
  } catch (error) {
    return { error: 'UPDATE_FAILED', details: error.message };
  }
};

/**
 * Get page by slug for public API (only active pages)
 * @param {string} slug - Page slug
 * @returns {Promise<Object|null>} - Page record or null
 */
const getPublicPageBySlug = async (slug) => {
  return Page.findOne({
    where: { slug, is_active: true },
    attributes: ['id', 'slug', 'title', 'content', 'seo_meta', 'updated_at'],
  });
};

/**
 * Get all active pages for public navigation menu
 * @returns {Promise<Array>} - Array of pages
 */
const getPublicPages = async () => {
  return Page.findAll({
    where: { is_active: true },
    attributes: ['id', 'slug', 'title', 'sort_order'],
    order: [['sort_order', 'ASC']],
  });
};

module.exports = {
  getAllPages,
  createPage,
  deletePage,
  getPageBySlug,
  updatePage,
  getPageRevisions,
  restoreRevision,
  updatePagesOrder,
  getPublicPageBySlug,
  getPublicPages,
};
