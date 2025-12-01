const contactService = require('../../services/contactService');
const emailService = require('../../services/emailService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Submit contact form (public)
 * POST /api/contact
 */
const submitContactForm = async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    // Get client IP address
    const ipAddress = req.ip || req.connection.remoteAddress || req.headers['x-forwarded-for'];

    // Create submission
    const submission = await contactService.createSubmission(
      { name, email, phone, subject, message },
      ipAddress
    );

    // Send email notification (non-blocking)
    emailService.sendContactNotification(submission).catch((err) => {
      console.error('Failed to send contact notification email:', err);
    });

    return successResponse(res, { id: submission.id }, 'Contact form submitted successfully', 201);
  } catch (error) {
    console.error('Submit contact form error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to submit contact form');
  }
};

module.exports = {
  submitContactForm,
};
