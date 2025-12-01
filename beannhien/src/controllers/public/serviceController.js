const serviceService = require('../../services/serviceService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Get active services list (public)
 * GET /api/services
 */
const getServices = async (req, res) => {
  try {
    const { page, limit } = req.query;

    const result = await serviceService.getActiveServices({ page, limit });

    return successResponse(res, result.data, 'Services retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get public services error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve services');
  }
};

/**
 * Get service detail by slug (public)
 * GET /api/services/:slug
 */
const getServiceBySlug = async (req, res) => {
  try {
    const { slug } = req.params;

    const service = await serviceService.getActiveServiceBySlug(slug);

    if (!service) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Service not found');
    }

    return successResponse(res, service, 'Service retrieved successfully');
  } catch (error) {
    console.error('Get public service error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve service');
  }
};

module.exports = {
  getServices,
  getServiceBySlug,
};
