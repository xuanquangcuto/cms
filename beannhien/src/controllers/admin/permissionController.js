const permissionService = require('../../services/permissionService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Get all permissions grouped by module
 * GET /api/admin/permissions
 */
const getPermissions = async (req, res) => {
  try {
    const { grouped } = req.query;
    
    let permissions;
    if (grouped === 'true') {
      permissions = await permissionService.getAllPermissions();
    } else {
      permissions = await permissionService.getPermissionsList();
    }

    return successResponse(res, permissions, 'Permissions retrieved successfully');
  } catch (error) {
    console.error('Get permissions error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve permissions');
  }
};

/**
 * Get single permission by ID
 * GET /api/admin/permissions/:id
 */
const getPermission = async (req, res) => {
  try {
    const { id } = req.params;

    const permission = await permissionService.getPermissionById(id);

    if (!permission) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Permission not found');
    }

    return successResponse(res, permission, 'Permission retrieved successfully');
  } catch (error) {
    console.error('Get permission error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve permission');
  }
};

/**
 * Create permission
 * POST /api/admin/permissions
 */
const createPermission = async (req, res) => {
  try {
    const { name, display_name, description, module, action } = req.body;

    const permission = await permissionService.createPermission({
      name,
      display_name,
      description,
      module,
      action,
    });

    return successResponse(res, permission, 'Permission created successfully', 201);
  } catch (error) {
    console.error('Create permission error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Permission name already exists');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to create permission');
  }
};

/**
 * Update permission
 * PUT /api/admin/permissions/:id
 */
const updatePermission = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, display_name, description, module, action, is_active } = req.body;

    const permission = await permissionService.updatePermission(id, {
      name,
      display_name,
      description,
      module,
      action,
      is_active,
    });

    if (!permission) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Permission not found');
    }

    return successResponse(res, permission, 'Permission updated successfully');
  } catch (error) {
    console.error('Update permission error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Permission name already exists');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update permission');
  }
};

/**
 * Delete permission
 * DELETE /api/admin/permissions/:id
 */
const deletePermission = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await permissionService.deletePermission(id);

    if (!deleted) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Permission not found');
    }

    return successResponse(res, null, 'Permission deleted successfully');
  } catch (error) {
    console.error('Delete permission error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete permission');
  }
};

/**
 * Seed default permissions
 * POST /api/admin/permissions/seed
 */
const seedPermissions = async (req, res) => {
  try {
    await permissionService.seedDefaultPermissions();

    return successResponse(res, null, 'Default permissions seeded successfully');
  } catch (error) {
    console.error('Seed permissions error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to seed permissions');
  }
};

module.exports = {
  getPermissions,
  getPermission,
  createPermission,
  updatePermission,
  deletePermission,
  seedPermissions,
};
