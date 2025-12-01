const express = require('express');
const router = express.Router();
const permissionController = require('../../controllers/admin/permissionController');
const { authenticate, authorize } = require('../../middlewares/auth');
const { checkPermission } = require('../../middlewares/permission');

// All routes require authentication
router.use(authenticate);

// ==================== PERMISSION ROUTES ====================

// List permissions
router.get('/', checkPermission('roles.read'), permissionController.getPermissions);

// Seed default permissions
router.post('/seed', authorize('super_admin', 'admin'), permissionController.seedPermissions);

// Setup complete role system
router.post('/setup-system', authorize('super_admin', 'admin'), async (req, res) => {
  try {
    const seedService = require('../../services/seedService');
    await seedService.setupRoleSystem();
    
    const { successResponse } = require('../../utils/responseFormatter');
    return successResponse(res, null, 'Role system setup completed successfully');
  } catch (error) {
    const { errorResponse } = require('../../utils/responseFormatter');
    return errorResponse(res, 500, 'INTERNAL_ERROR', `Failed to setup role system: ${error.message}`);
  }
});

// Create permission
router.post('/', checkPermission('roles.create'), permissionController.createPermission);

// Get single permission
router.get('/:id', checkPermission('roles.read'), permissionController.getPermission);

// Update permission
router.put('/:id', checkPermission('roles.update'), permissionController.updatePermission);

// Delete permission
router.delete('/:id', checkPermission('roles.delete'), permissionController.deletePermission);

module.exports = router;
