const express = require('express');
const router = express.Router();
const dashboardController = require('../../controllers/admin/dashboardController');
const { authenticate } = require('../../middlewares/auth');

// All routes require authentication
router.use(authenticate);

// Get dashboard statistics
router.get('/stats', dashboardController.getStats);

// Get recent activities
router.get('/activities', dashboardController.getRecentActivities);

module.exports = router;
