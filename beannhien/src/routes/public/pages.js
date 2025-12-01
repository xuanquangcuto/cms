const express = require('express');
const router = express.Router();
const pageController = require('../../controllers/public/pageController');
const { pageSlugValidation } = require('../../validators/schemas/pageSchema');

/**
 * @route   GET /api/pages
 * @desc    Get all pages for navigation menu (public)
 * @access  Public
 */
router.get('/', pageController.getPages);

/**
 * @route   GET /api/pages/:slug
 * @desc    Get page content by slug (public)
 * @access  Public
 */
router.get('/:slug', pageSlugValidation, pageController.getPage);

module.exports = router;
