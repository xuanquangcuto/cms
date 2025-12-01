const contactService = require('../../services/contactService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Get contact submissions list
 * GET /api/admin/contacts
 */
const getSubmissionsList = async (req, res) => {
  try {
    const { page, limit, is_read, search, sortBy, sortOrder } = req.query;

    const result = await contactService.getSubmissionsList({
      page,
      limit,
      is_read: is_read !== undefined ? is_read === 'true' : undefined,
      search,
      sortBy,
      sortOrder,
    });

    return successResponse(res, result.data, 'Contact submissions retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get contact submissions error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve contact submissions');
  }
};

/**
 * Get single contact submission by ID
 * GET /api/admin/contacts/:id
 */
const getSubmission = async (req, res) => {
  try {
    const { id } = req.params;

    const submission = await contactService.getSubmissionById(id);

    if (!submission) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Contact submission not found');
    }

    return successResponse(res, submission, 'Contact submission retrieved successfully');
  } catch (error) {
    console.error('Get contact submission error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve contact submission');
  }
};


/**
 * Mark contact submission as read
 * PUT /api/admin/contacts/:id/read
 */
const markAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const submission = await contactService.markAsRead(id);

    if (!submission) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Contact submission not found');
    }

    return successResponse(res, submission, 'Contact submission marked as read');
  } catch (error) {
    console.error('Mark as read error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to mark submission as read');
  }
};

/**
 * Delete contact submission
 * DELETE /api/admin/contacts/:id
 */
const deleteSubmission = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await contactService.deleteSubmission(id);

    if (!deleted) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Contact submission not found');
    }

    return successResponse(res, null, 'Contact submission deleted successfully');
  } catch (error) {
    console.error('Delete contact submission error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete contact submission');
  }
};

/**
 * Get unread submissions count
 * GET /api/admin/contacts/unread-count
 */
const getUnreadCount = async (req, res) => {
  try {
    const count = await contactService.getUnreadCount();

    return successResponse(res, { count }, 'Unread count retrieved successfully');
  } catch (error) {
    console.error('Get unread count error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve unread count');
  }
};

module.exports = {
  getSubmissionsList,
  getSubmission,
  markAsRead,
  deleteSubmission,
  getUnreadCount,
};
