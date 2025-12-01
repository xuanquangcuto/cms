const express = require('express');
const router = express.Router();
const serviceController = require('../../controllers/public/serviceController');
const { validate, rules, query } = require('../../middlewares/validator');

// Public service list validation
const serviceListValidation = validate([
  rules.page,
  rules.limit,
]);

// Service slug validation
const serviceSlugValidation = validate([rules.slug]);

/**
 * @route   GET /api/services
 * @desc    Get active services list sorted by display_order
 * @access  Public
 */
router.get('/', serviceListValidation, serviceController.getServices);

/**
 * @route   GET /api/services/:slug
 * @desc    Get service detail by slug
 * @access  Public
 */
router.get('/:slug', serviceSlugValidation, serviceController.getServiceBySlug);

module.exports = router;
