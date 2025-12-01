const express = require('express');
const router = express.Router();
const menuController = require('../../controllers/public/menuController');

// Get menu by location (header, footer, etc.)
router.get('/:location', menuController.getMenuByLocation);

module.exports = router;
