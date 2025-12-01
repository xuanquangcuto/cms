const express = require('express');
const router = express.Router();
const menuController = require('../../controllers/admin/menuController');

// Menu CRUD
router.get('/', menuController.getAllMenus);
router.get('/pages', menuController.getAvailablePages);
router.get('/:id', menuController.getMenuById);
router.post('/', menuController.createMenu);
router.put('/:id', menuController.updateMenu);
router.delete('/:id', menuController.deleteMenu);

// Menu Items
router.post('/:menuId/items', menuController.addMenuItem);
router.put('/items/:itemId', menuController.updateMenuItem);
router.delete('/items/:itemId', menuController.deleteMenuItem);
router.post('/items/reorder', menuController.reorderMenuItems);

module.exports = router;
