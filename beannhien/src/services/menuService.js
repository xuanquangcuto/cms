const { Menu, MenuItem, Page } = require('../models');
const { Op } = require('sequelize');

/**
 * Get all menus
 */
const getAllMenus = async () => {
  return await Menu.findAll({
    include: [{
      model: MenuItem,
      as: 'items',
      where: { parent_id: null },
      required: false,
      order: [['sort_order', 'ASC']],
      include: [{
        model: MenuItem,
        as: 'children',
        order: [['sort_order', 'ASC']]
      }]
    }],
    order: [['id', 'ASC']]
  });
};

/**
 * Get menu by location (for public use)
 */
const getMenuByLocation = async (location) => {
  const menu = await Menu.findOne({
    where: { location, status: true },
    include: [{
      model: MenuItem,
      as: 'items',
      where: { parent_id: null, status: true },
      required: false,
      order: [['sort_order', 'ASC']],
      include: [{
        model: MenuItem,
        as: 'children',
        where: { status: true },
        required: false,
        order: [['sort_order', 'ASC']]
      }]
    }]
  });

  if (!menu) return null;

  // Build URLs for page items
  const items = await buildMenuItemUrls(menu.items);
  return { ...menu.toJSON(), items };
};

/**
 * Build URLs for menu items based on type
 */
const buildMenuItemUrls = async (items) => {
  const result = [];
  
  for (const item of items) {
    const itemData = item.toJSON ? item.toJSON() : item;
    
    // Build URL based on type
    if (itemData.type === 'home') {
      itemData.url = '/';
    } else if (itemData.type === 'page' && itemData.reference_id) {
      const page = await Page.findByPk(itemData.reference_id);
      if (page) {
        itemData.url = `/${page.slug}`;
      }
    }
    // For 'custom' type, url is already set
    // For 'category' type, would need to build category URL

    // Process children recursively
    if (itemData.children && itemData.children.length > 0) {
      itemData.children = await buildMenuItemUrls(itemData.children);
    }

    result.push(itemData);
  }

  return result;
};

/**
 * Get menu by ID
 */
const getMenuById = async (id) => {
  return await Menu.findByPk(id, {
    include: [{
      model: MenuItem,
      as: 'items',
      where: { parent_id: null },
      required: false,
      order: [['sort_order', 'ASC']],
      include: [{
        model: MenuItem,
        as: 'children',
        order: [['sort_order', 'ASC']]
      }]
    }]
  });
};

/**
 * Create a new menu
 */
const createMenu = async (data) => {
  return await Menu.create(data);
};

/**
 * Update a menu
 */
const updateMenu = async (id, data) => {
  const menu = await Menu.findByPk(id);
  if (!menu) return null;
  
  await menu.update(data);
  return menu;
};

/**
 * Delete a menu
 */
const deleteMenu = async (id) => {
  const menu = await Menu.findByPk(id);
  if (!menu) return false;
  
  // Delete all menu items first
  await MenuItem.destroy({ where: { menu_id: id } });
  await menu.destroy();
  return true;
};

/**
 * Add menu item
 */
const addMenuItem = async (menuId, data) => {
  const menu = await Menu.findByPk(menuId);
  if (!menu) return null;

  // Get max sort_order for this menu
  const maxOrder = await MenuItem.max('sort_order', {
    where: { menu_id: menuId, parent_id: data.parent_id || null }
  });

  return await MenuItem.create({
    ...data,
    menu_id: menuId,
    sort_order: (maxOrder || 0) + 1
  });
};

/**
 * Update menu item
 */
const updateMenuItem = async (itemId, data) => {
  const item = await MenuItem.findByPk(itemId);
  if (!item) return null;
  
  await item.update(data);
  return item;
};

/**
 * Delete menu item
 */
const deleteMenuItem = async (itemId) => {
  const item = await MenuItem.findByPk(itemId);
  if (!item) return false;
  
  // Delete children first
  await MenuItem.destroy({ where: { parent_id: itemId } });
  await item.destroy();
  return true;
};

/**
 * Reorder menu items
 */
const reorderMenuItems = async (items) => {
  for (let i = 0; i < items.length; i++) {
    const { id, parent_id } = items[i];
    await MenuItem.update(
      { sort_order: i, parent_id: parent_id || null },
      { where: { id } }
    );
  }
  return true;
};

/**
 * Get available pages for menu
 */
const getAvailablePages = async () => {
  return await Page.findAll({
    where: { is_active: true },
    attributes: ['id', 'title', 'slug'],
    order: [['title', 'ASC']]
  });
};

module.exports = {
  getAllMenus,
  getMenuByLocation,
  getMenuById,
  createMenu,
  updateMenu,
  deleteMenu,
  addMenuItem,
  updateMenuItem,
  deleteMenuItem,
  reorderMenuItems,
  getAvailablePages
};
