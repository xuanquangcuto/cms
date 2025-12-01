const express = require('express');
const router = express.Router();
const pageController = require('../../controllers/admin/pageController');
const { authenticate, authorize } = require('../../middlewares/auth');
const {
  pageSlugValidation,
  updatePageValidation,
  pageRevisionsValidation,
  restoreRevisionValidation,
} = require('../../validators/schemas/pageSchema');

// All routes require authentication
router.use(authenticate);

/**
 * @route   GET /api/admin/pages
 * @desc    Get all pages
 * @access  Admin
 */
router.get(
  '/',
  authorize('super_admin', 'admin', 'editor'),
  pageController.getAllPages
);

/**
 * @route   POST /api/admin/pages
 * @desc    Create a new page
 * @access  Admin
 */
router.post(
  '/',
  authorize('super_admin', 'admin'),
  pageController.createPage
);

/**
 * @route   PUT /api/admin/pages/reorder
 * @desc    Update pages sort order
 * @access  Admin
 */
router.put(
  '/reorder',
  authorize('super_admin', 'admin'),
  pageController.updatePagesOrder
);

/**
 * @route   GET /api/admin/pages/:slug
 * @desc    Get page content by slug
 * @access  Admin
 */
router.get(
  '/:slug',
  authorize('super_admin', 'admin', 'editor'),
  pageSlugValidation,
  pageController.getPage
);

/**
 * @route   PUT /api/admin/pages/:slug
 * @desc    Update page content (creates revision)
 * @access  Admin
 */
router.put(
  '/:slug',
  authorize('super_admin', 'admin', 'editor'),
  updatePageValidation,
  pageController.updatePage
);

/**
 * @route   DELETE /api/admin/pages/:slug
 * @desc    Delete a page
 * @access  Super Admin, Admin
 */
router.delete(
  '/:slug',
  authorize('super_admin', 'admin'),
  pageSlugValidation,
  pageController.deletePage
);

/**
 * @route   GET /api/admin/pages/:slug/revisions
 * @desc    Get page revision history
 * @access  Admin
 */
router.get(
  '/:slug/revisions',
  authorize('super_admin', 'admin', 'editor'),
  pageRevisionsValidation,
  pageController.getPageRevisions
);

/**
 * @route   POST /api/admin/pages/:slug/restore/:revisionId
 * @desc    Restore page content from revision
 * @access  Admin
 */
router.post(
  '/:slug/restore/:revisionId',
  authorize('super_admin', 'admin'),
  restoreRevisionValidation,
  pageController.restoreRevision
);

module.exports = router;
