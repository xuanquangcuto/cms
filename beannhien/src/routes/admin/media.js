const express = require('express');
const router = express.Router();
const mediaController = require('../../controllers/admin/mediaController');
const { authenticate, authorize } = require('../../middlewares/auth');
const { upload, handleMulterError } = require('../../config/multer');
const {
  mediaIdValidation,
  updateMediaValidation,
  mediaListValidation,
} = require('../../validators/schemas/mediaSchema');

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/admin/media
 * @desc    Get media list with pagination and search
 * @access  Admin
 */
router.get(
  '/',
  authorize('super_admin', 'admin', 'editor'),
  mediaListValidation,
  mediaController.getMediaList
);

/**
 * @route   GET /api/admin/media/:id
 * @desc    Get single media by ID
 * @access  Admin
 */
router.get(
  '/:id',
  authorize('super_admin', 'admin', 'editor'),
  mediaIdValidation,
  mediaController.getMedia
);

/**
 * @route   GET /api/admin/media/:id/usage
 * @desc    Check media usage in other content
 * @access  Admin
 */
router.get(
  '/:id/usage',
  authorize('super_admin', 'admin', 'editor'),
  mediaIdValidation,
  mediaController.checkMediaUsage
);

/**
 * @route   POST /api/admin/media/upload
 * @desc    Upload media file
 * @access  Admin
 */
router.post(
  '/upload',
  authorize('super_admin', 'admin', 'editor'),
  upload.single('file'),
  handleMulterError,
  mediaController.uploadMedia
);

/**
 * @route   PUT /api/admin/media/:id
 * @desc    Update media metadata (alt_text, title)
 * @access  Admin
 */
router.put(
  '/:id',
  authorize('super_admin', 'admin', 'editor'),
  updateMediaValidation,
  mediaController.updateMedia
);

/**
 * @route   DELETE /api/admin/media/:id
 * @desc    Delete media file
 * @access  Admin
 */
router.delete(
  '/:id',
  authorize('super_admin', 'admin'),
  mediaIdValidation,
  mediaController.deleteMedia
);

module.exports = router;
