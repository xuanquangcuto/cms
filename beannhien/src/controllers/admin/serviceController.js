const serviceService = require('../../services/serviceService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Create a new service
 * POST /api/admin/services
 */
const createService = async (req, res) => {
  try {
    const { title, description, short_description, icon, featured_image_id, is_active, seo_meta } = req.body;

    const service = await serviceService.createService({
      title,
      description,
      short_description,
      icon,
      featured_image_id,
      is_active,
      seo_meta,
    });

    return successResponse(res, service, 'Service created successfully', 201);
  } catch (error) {
    console.error('Create service error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to create service');
  }
};

/**
 * Get services list
 * GET /api/admin/services
 */
const getServicesList = async (req, res) => {
  try {
    const { page, limit, search, is_active, sortBy, sortOrder } = req.query;

    const result = await serviceService.getServicesList({
      page,
      limit,
      search,
      isActive: is_active !== undefined ? is_active === 'true' : undefined,
      sortBy,
      sortOrder,
    });

    return successResponse(res, result.data, 'Services retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get services list error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve services');
  }
};


/**
 * Get single service by ID
 * GET /api/admin/services/:id
 */
const getService = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await serviceService.getServiceById(id);

    if (!service) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Service not found');
    }

    return successResponse(res, service, 'Service retrieved successfully');
  } catch (error) {
    console.error('Get service error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve service');
  }
};

/**
 * Update service
 * PUT /api/admin/services/:id
 */
const updateService = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, short_description, icon, featured_image_id, is_active, seo_meta } = req.body;

    const service = await serviceService.updateService(id, {
      title,
      description,
      short_description,
      icon,
      featured_image_id,
      is_active,
      seo_meta,
    });

    if (!service) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Service not found');
    }

    return successResponse(res, service, 'Service updated successfully');
  } catch (error) {
    console.error('Update service error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update service');
  }
};

/**
 * Delete service
 * DELETE /api/admin/services/:id
 */
const deleteService = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await serviceService.deleteService(id);

    if (!deleted) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Service not found');
    }

    return successResponse(res, null, 'Service deleted successfully');
  } catch (error) {
    console.error('Delete service error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete service');
  }
};

/**
 * Toggle service status
 * PATCH /api/admin/services/:id/toggle
 */
const toggleServiceStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const service = await serviceService.toggleServiceStatus(id);

    if (!service) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Service not found');
    }

    return successResponse(res, service, 'Service status toggled successfully');
  } catch (error) {
    console.error('Toggle service status error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to toggle service status');
  }
};

/**
 * Reorder services
 * PUT /api/admin/services/reorder
 */
const reorderServices = async (req, res) => {
  try {
    const { orders } = req.body;

    if (!Array.isArray(orders) || orders.length === 0) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Orders array is required');
    }

    await serviceService.reorderServices(orders);

    return successResponse(res, null, 'Services reordered successfully');
  } catch (error) {
    console.error('Reorder services error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to reorder services');
  }
};

module.exports = {
  createService,
  getServicesList,
  getService,
  updateService,
  deleteService,
  toggleServiceStatus,
  reorderServices,
};
