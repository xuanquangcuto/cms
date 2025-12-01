const userService = require('../../services/userService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Get users list
 * GET /api/admin/users
 */
const getUsersList = async (req, res) => {
  try {
    const { page, limit, search, role, is_active, sortBy, sortOrder } = req.query;

    const result = await userService.getUsersList({
      page,
      limit,
      search,
      role,
      isActive: is_active !== undefined ? is_active === 'true' : undefined,
      sortBy,
      sortOrder,
    });

    return successResponse(res, result.data, 'Users retrieved successfully', 200, result.meta);
  } catch (error) {
    console.error('Get users list error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve users');
  }
};

/**
 * Get single user by ID
 * GET /api/admin/users/:id
 */
const getUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await userService.getUserById(id);

    if (!user) {
      return errorResponse(res, 404, 'NOT_FOUND', 'User not found');
    }

    return successResponse(res, user, 'User retrieved successfully');
  } catch (error) {
    console.error('Get user error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve user');
  }
};

/**
 * Create a new admin user
 * POST /api/admin/users
 */
const createUser = async (req, res) => {
  try {
    const { email, password, full_name, role, role_id, is_active, avatar } = req.body;

    const user = await userService.createUser({
      email,
      password,
      full_name,
      role,
      role_id,
      is_active,
      avatar,
    });

    return successResponse(res, user, 'User created successfully', 201);
  } catch (error) {
    console.error('Create user error:', error);
    if (error.code === 'CONFLICT') {
      return errorResponse(res, 409, 'CONFLICT', error.message);
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to create user');
  }
};

/**
 * Update user
 * PUT /api/admin/users/:id
 */
const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { email, password, full_name, role, role_id, is_active, avatar } = req.body;

    const user = await userService.updateUser(
      id,
      { email, password, full_name, role, role_id, is_active, avatar },
      req.user.id
    );

    if (!user) {
      return errorResponse(res, 404, 'NOT_FOUND', 'User not found');
    }

    return successResponse(res, user, 'User updated successfully');
  } catch (error) {
    console.error('Update user error:', error);
    if (error.code === 'CONFLICT') {
      return errorResponse(res, 409, 'CONFLICT', error.message);
    }
    if (error.code === 'FORBIDDEN') {
      return errorResponse(res, 403, 'FORBIDDEN', error.message);
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update user');
  }
};

/**
 * Delete user
 * DELETE /api/admin/users/:id
 */
const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await userService.deleteUser(id, req.user.id);

    if (!deleted) {
      return errorResponse(res, 404, 'NOT_FOUND', 'User not found');
    }

    return successResponse(res, null, 'User deleted successfully');
  } catch (error) {
    console.error('Delete user error:', error);
    if (error.code === 'FORBIDDEN') {
      return errorResponse(res, 403, 'FORBIDDEN', error.message);
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to delete user');
  }
};

/**
 * Toggle user active status
 * PATCH /api/admin/users/:id/toggle
 */
const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await userService.toggleUserStatus(id, req.user.id);

    if (!user) {
      return errorResponse(res, 404, 'NOT_FOUND', 'User not found');
    }

    return successResponse(res, user, 'User status toggled successfully');
  } catch (error) {
    console.error('Toggle user status error:', error);
    if (error.code === 'FORBIDDEN') {
      return errorResponse(res, 403, 'FORBIDDEN', error.message);
    }
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to toggle user status');
  }
};

module.exports = {
  getUsersList,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  toggleUserStatus,
};
