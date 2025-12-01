const menuService = require('../../services/menuService');

/**
 * Get all menus
 */
const getAllMenus = async (req, res) => {
  try {
    const menus = await menuService.getAllMenus();
    res.json({
      success: true,
      data: menus
    });
  } catch (error) {
    console.error('Error fetching menus:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch menus'
    });
  }
};

/**
 * Get menu by ID
 */
const getMenuById = async (req, res) => {
  try {
    const { id } = req.params;
    const menu = await menuService.getMenuById(id);
    
    if (!menu) {
      return res.status(404).json({
        success: false,
        message: 'Menu not found'
      });
    }

    res.json({
      success: true,
      data: menu
    });
  } catch (error) {
    console.error('Error fetching menu:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch menu'
    });
  }
};

/**
 * Create a new menu
 */
const createMenu = async (req, res) => {
  try {
    const { name, location, status } = req.body;

    if (!name || !location) {
      return res.status(400).json({
        success: false,
        message: 'Name and location are required'
      });
    }

    const menu = await menuService.createMenu({ name, location, status });
    res.status(201).json({
      success: true,
      message: 'Menu created successfully',
      data: menu
    });
  } catch (error) {
    console.error('Error creating menu:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({
        success: false,
        message: 'A menu with this location already exists'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Failed to create menu'
    });
  }
};

/**
 * Update a menu
 */
const updateMenu = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, location, status } = req.body;

    const menu = await menuService.updateMenu(id, { name, location, status });
    
    if (!menu) {
      return res.status(404).json({
        success: false,
        message: 'Menu not found'
      });
    }

    res.json({
      success: true,
      message: 'Menu updated successfully',
      data: menu
    });
  } catch (error) {
    console.error('Error updating menu:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update menu'
    });
  }
};

/**
 * Delete a menu
 */
const deleteMenu = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await menuService.deleteMenu(id);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Menu not found'
      });
    }

    res.json({
      success: true,
      message: 'Menu deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting menu:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete menu'
    });
  }
};

/**
 * Add menu item
 */
const addMenuItem = async (req, res) => {
  try {
    const { menuId } = req.params;
    const { title, url, type, reference_id, target, icon, parent_id } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        message: 'Title is required'
      });
    }

    const item = await menuService.addMenuItem(menuId, {
      title,
      url,
      type: type || 'custom',
      reference_id,
      target: target || '_self',
      icon,
      parent_id
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Menu not found'
      });
    }

    res.status(201).json({
      success: true,
      message: 'Menu item added successfully',
      data: item
    });
  } catch (error) {
    console.error('Error adding menu item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to add menu item'
    });
  }
};

/**
 * Update menu item
 */
const updateMenuItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const { title, url, type, reference_id, target, icon, parent_id, status } = req.body;

    const item = await menuService.updateMenuItem(itemId, {
      title,
      url,
      type,
      reference_id,
      target,
      icon,
      parent_id,
      status
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    res.json({
      success: true,
      message: 'Menu item updated successfully',
      data: item
    });
  } catch (error) {
    console.error('Error updating menu item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update menu item'
    });
  }
};

/**
 * Delete menu item
 */
const deleteMenuItem = async (req, res) => {
  try {
    const { itemId } = req.params;
    const result = await menuService.deleteMenuItem(itemId);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: 'Menu item not found'
      });
    }

    res.json({
      success: true,
      message: 'Menu item deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting menu item:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete menu item'
    });
  }
};

/**
 * Reorder menu items
 */
const reorderMenuItems = async (req, res) => {
  try {
    const { items } = req.body;
    
    if (!items || !Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        message: 'Items array is required'
      });
    }

    await menuService.reorderMenuItems(items);

    res.json({
      success: true,
      message: 'Menu items reordered successfully'
    });
  } catch (error) {
    console.error('Error reordering menu items:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to reorder menu items'
    });
  }
};

/**
 * Get available pages for menu
 */
const getAvailablePages = async (req, res) => {
  try {
    const pages = await menuService.getAvailablePages();
    res.json({
      success: true,
      data: pages
    });
  } catch (error) {
    console.error('Error fetching available pages:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch available pages'
    });
  }
};

module.exports = {
  getAllMenus,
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
