const express = require('express');
const router = express.Router();

// Import route modules
const authRoutes = require('./auth');
const dashboardRoutes = require('./dashboard');
const mediaRoutes = require('./media');
const pageRoutes = require('./pages');
const serviceRoutes = require('./services');
const galleryRoutes = require('./gallery');
const faqRoutes = require('./faq');
const newsRoutes = require('./news');
const contactRoutes = require('./contacts');
const settingRoutes = require('./settings');
const userRoutes = require('./users');
const menuRoutes = require('./menus');
const productRoutes = require('./products');
const roleRoutes = require('./roles');
const permissionRoutes = require('./permissions');
const setupRoutes = require('./setup');

// Mount routes
router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/media', mediaRoutes);
router.use('/pages', pageRoutes);
router.use('/services', serviceRoutes);
router.use('/gallery', galleryRoutes);
router.use('/faq', faqRoutes);
router.use('/news', newsRoutes);
router.use('/contacts', contactRoutes);
router.use('/settings', settingRoutes);
router.use('/users', userRoutes);
router.use('/menus', menuRoutes);
router.use('/products', productRoutes);
router.use('/roles', roleRoutes);
router.use('/permissions', permissionRoutes);
router.use('/setup', setupRoutes);

// Placeholder for other admin routes - will be implemented in subsequent tasks
router.get('/', (_req, res) => {
  res.json({ message: 'Admin API' });
});

module.exports = router;
