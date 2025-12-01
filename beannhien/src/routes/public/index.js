const express = require('express');
const router = express.Router();

// Import route modules
const pageRoutes = require('./pages');
const serviceRoutes = require('./services');
const galleryRoutes = require('./gallery');
const faqRoutes = require('./faq');
const newsRoutes = require('./news');
const contactRoutes = require('./contact');
const settingRoutes = require('./settings');
const menuRoutes = require('./menus');
const productRoutes = require('./products');

// Mount routes
router.use('/pages', pageRoutes);
router.use('/services', serviceRoutes);
router.use('/gallery', galleryRoutes);
router.use('/faq', faqRoutes);
router.use('/news', newsRoutes);
router.use('/contact', contactRoutes);
router.use('/settings', settingRoutes);
router.use('/menus', menuRoutes);
router.use('/products', productRoutes);

// Placeholder for other public routes - will be implemented in subsequent tasks
router.get('/', (_req, res) => {
  res.json({ message: 'Public API' });
});

module.exports = router;
