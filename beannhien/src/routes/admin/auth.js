const express = require('express');
const router = express.Router();
const authController = require('../../controllers/admin/authController');
const { authenticate } = require('../../middlewares/auth');
const {
  loginValidation,
  refreshValidation,
  forgotPasswordValidation,
  resetPasswordValidation,
  changePasswordValidation,
} = require('../../validators/schemas/authSchema');

// Public auth routes (no authentication required)
router.post('/login', loginValidation, authController.login);
router.post('/refresh', refreshValidation, authController.refresh);
router.post('/forgot-password', forgotPasswordValidation, authController.forgotPassword);
router.post('/reset-password', resetPasswordValidation, authController.resetPassword);

// Protected auth routes (authentication required)
router.post('/logout', authenticate, authController.logout);
router.post('/change-password', authenticate, changePasswordValidation, authController.changePassword);
router.get('/profile', authenticate, authController.getProfile);

module.exports = router;
