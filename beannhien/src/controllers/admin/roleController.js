const roleService = require('../../services/roleService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Get all roles
 * GET /api/admin/roles
 */
const getRolesList = async (req, res) => {
  try {
    const { include_permissions, include_users } = req.query;
    
    const roles = await roleService.getAllRoles({
      includePermissions: include_permissions === 'true',
      includeUsers: include_users === 'true',
    });

    return successResponse(res, roles, 'Roles retrieved successfully');
  } catch (error) {
    console.error('Get roles error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve roles');
  }
};

/**
 * Get single role by ID
 * GET /api/admin/roles/:id
 */
const getRole = async (req, res) => {
  try {
    const { id } = req.params;

    const role = await roleService.getRoleById(id);

    if (!role) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Role not found');
    }

    return successResponse(res, role, 'Role retrieved successfully');
  } catch (error) {
    console.error('Get role error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve role');
  }
};

/**
 * Create role
 * POST /api/admin/roles
 */
const createRole = async (req, res) => {
  try {
    const { name, display_name, description, permissions = [] } = req.body;

    const role = await roleService.createRole({
      name,
      display_name,
      description,
      permissions,
    });

    return successResponse(res, role, 'Role created successfully', 201);
  } catch (error) {
    console.error('Create role error:', error);
    if (error.name === 'SequelizeUniqueConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Role name already exists');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to create role');
  }
};

/**
 * Update role
 * PUT /api/admin/roles/:id
 */
const updateRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, display_name, description, permissions, is_active } = req.body;

    const role = await roleService.updateRole(id, {
      name,
      display_name,
      description,
      permissions,
      is_active,
    });

    if (!role) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Role not found');
    }

    return successResponse(res, role, 'Role updated successfully');
  } catch (error) {
    console.error('Update role error:', error);
    if (error.message.includes('System roles')) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', error.message);
    }
    if (error.name === 'SequelizeUniqueConstraintError') {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Role name already exists');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update role');
  }
};

/**
 * Delete role
 * DELETE /api/admin/roles/:id
 */
const deleteRole = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await roleService.deleteRole(id);

    if (!deleted) {
      return errorResponse(res, 404, 'NOT_FOUND', 'Role not found');
    }

    return successResponse(res, null, 'Role deleted successfully');
  } catch (error) {
    console.error('Delete role error:', error);
    if (error.message.includes('System roles') || error.message.includes('assigned users')) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', error.message);
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete role');
  }
};

/**
 * Assign permissions to role
 * PUT /api/admin/roles/:id/permissions
 */
const assignPermissions = async (req, res) => {
  try {
    const { id } = req.params;
    const { permission_ids } = req.body;

    const role = await roleService.assignPermissions(id, permission_ids);

    return successResponse(res, role, 'Permissions assigned successfully');
  } catch (error) {
    console.error('Assign permissions error:', error);
    if (error.message === 'Role not found') {
      return errorResponse(res, 404, 'NOT_FOUND', 'Role not found');
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to assign permissions');
  }
};

/**
 * Get user permissions
 * GET /api/admin/users/:userId/permissions
 */
const getUserPermissions = async (req, res) => {
  try {
    const { userId } = req.params;

    const permissions = await roleService.getUserPermissions(userId);

    return successResponse(res, permissions, 'User permissions retrieved successfully');
  } catch (error) {
    console.error('Get user permissions error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve user permissions');
  }
};

module.exports = {
  getRolesList,
  getRole,
  createRole,
  updateRole,
  deleteRole,
  assignPermissions,
  getUserPermissions,
};
