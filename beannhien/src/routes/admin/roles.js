const express = require('express');
const router = express.Router();
const roleController = require('../../controllers/admin/roleController');
const { authenticate, authorize } = require('../../middlewares/auth');
const { checkPermission } = require('../../middlewares/permission');

// All routes require authentication
router.use(authenticate);

// ==================== ROLE ROUTES ====================

// List roles
router.get('/', checkPermission('roles.read'), roleController.getRolesList);

// Create role
router.post('/', checkPermission('roles.create'), roleController.createRole);

// Get single role
router.get('/:id', checkPermission('roles.read'), roleController.getRole);

// Update role
router.put('/:id', checkPermission('roles.update'), roleController.updateRole);

// Delete role
router.delete('/:id', checkPermission('roles.delete'), roleController.deleteRole);

// Assign permissions to role
router.put('/:id/permissions', checkPermission('roles.update'), roleController.assignPermissions);

// ==================== USER PERMISSION ROUTES ====================

// Get user permissions
router.get('/users/:userId/permissions', checkPermission('users.read'), roleController.getUserPermissions);

module.exports = router;
