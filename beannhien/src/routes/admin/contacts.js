const express = require('express');
const router = express.Router();
const contactController = require('../../controllers/admin/contactController');
const { authenticate, authorize } = require('../../middlewares/auth');
const {
  submissionIdValidation,
  submissionsListValidation,
} = require('../../validators/schemas/contactSchema');

// All routes require authentication
router.use(authenticate);

// Get unread count (must be before /:id route)
router.get('/unread-count', contactController.getUnreadCount);

// List contact submissions
router.get('/', submissionsListValidation, contactController.getSubmissionsList);

// Get single submission
router.get('/:id', submissionIdValidation, contactController.getSubmission);

// Mark submission as read
router.put('/:id/read', authorize('super_admin', 'admin'), submissionIdValidation, contactController.markAsRead);

// Delete submission
router.delete('/:id', authorize('super_admin', 'admin'), submissionIdValidation, contactController.deleteSubmission);

module.exports = router;
