const faqService = require('../../services/faqService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Get FAQ list grouped by category (public)
 * GET /api/faq
 */
const getFaqList = async (req, res) => {
  try {
    const faqData = await faqService.getFaqGroupedByCategory();

    return successResponse(res, faqData, 'FAQ retrieved successfully');
  } catch (error) {
    console.error('Get public FAQ error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve FAQ');
  }
};

module.exports = {
  getFaqList,
};
