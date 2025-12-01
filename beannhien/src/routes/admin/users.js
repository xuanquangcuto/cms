const express = require('express');
const router = express.Router();
const userController = require('../../controllers/admin/userController');
const { authenticate, authorize } = require('../../middlewares/auth');
const {
  userIdValidation,
  createUserValidation,
  updateUserValidation,
  userListValidation,
} = require('../../validators/schemas/userSchema');

// All routes require authentication
router.use(authenticate);

// Admin and super_admin can manage users
router.use(authorize('super_admin', 'admin'));

// List users
router.get('/', userListValidation, userController.getUsersList);

// Create user
router.post('/', createUserValidation, userController.createUser);

// Get single user
router.get('/:id', userIdValidation, userController.getUser);

// Update user
router.put('/:id', updateUserValidation, userController.updateUser);

// Delete user
router.delete('/:id', userIdValidation, userController.deleteUser);

// Toggle user status
router.patch('/:id/toggle', userIdValidation, userController.toggleUserStatus);

module.exports = router;
