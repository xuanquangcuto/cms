const express = require('express');
const router = express.Router();
const settingController = require('../../controllers/public/settingController');

// GET /api/settings - Get public settings
router.get('/', settingController.getPublicSettings);

module.exports = router;
