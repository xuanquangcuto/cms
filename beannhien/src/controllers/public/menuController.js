const menuService = require('../../services/menuService');

/**
 * Get menu by location (public)
 */
const getMenuByLocation = async (req, res) => {
  try {
    const { location } = req.params;
    const menu = await menuService.getMenuByLocation(location);
    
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

module.exports = {
  getMenuByLocation
};
