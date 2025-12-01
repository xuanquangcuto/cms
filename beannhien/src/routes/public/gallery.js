const express = require('express');
const router = express.Router();
const galleryController = require('../../controllers/public/galleryController');
const { validate, rules } = require('../../middlewares/validator');

// Public album list validation
const albumListValidation = validate([
  rules.page,
  rules.limit,
]);

// Album slug validation
const albumSlugValidation = validate([rules.slug]);

/**
 * @route   GET /api/gallery/albums
 * @desc    Get published albums list with cover images
 * @access  Public
 */
router.get('/albums', albumListValidation, galleryController.getAlbums);

/**
 * @route   GET /api/gallery/albums/:slug
 * @desc    Get album detail with all images
 * @access  Public
 */
router.get('/albums/:slug', albumSlugValidation, galleryController.getAlbumBySlug);

module.exports = router;
