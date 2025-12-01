const express = require('express');
const router = express.Router();
const { authenticate, authorize } = require('../../middlewares/auth');
const seedService = require('../../services/seedService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

// All routes require authentication
router.use(authenticate);

/**
 * Assign role to user
 * POST /api/admin/setup/assign-role
 */
router.post('/assign-role', authorize('super_admin', 'admin'), async (req, res) => {
  try {
    const { email, role_name } = req.body;
    
    if (!email || !role_name) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Email and role_name are required');
    }
    
    const user = await seedService.assignRoleToUser(email, role_name);
    
    return successResponse(res, user, 'Role assigned successfully');
  } catch (error) {
    const message = error.message || 'Failed to assign role';
    return errorResponse(res, 400, 'ASSIGNMENT_ERROR', message);
  }
});

module.exports = router;
