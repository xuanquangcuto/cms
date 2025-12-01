const express = require('express');
const router = express.Router();
const settingController = require('../../controllers/admin/settingController');
const { authenticate, authorize } = require('../../middlewares/auth');
const { groupValidation, updateSettingsValidation } = require('../../validators/schemas/settingSchema');

// All routes require authentication
router.use(authenticate);

// GET /api/admin/settings - Get all settings
router.get('/', authorize('super_admin', 'admin'), settingController.getAllSettings);

// GET /api/admin/settings/:group - Get settings by group
router.get('/:group', authorize('super_admin', 'admin'), groupValidation, settingController.getSettingsByGroup);

// PUT /api/admin/settings - Update settings
router.put('/', authorize('super_admin', 'admin'), updateSettingsValidation, settingController.updateSettings);

module.exports = router;
