const express = require('express');
const router = express.Router();
const serviceController = require('../../controllers/admin/serviceController');
const { authenticate, authorize } = require('../../middlewares/auth');
const {
  serviceIdValidation,
  createServiceValidation,
  updateServiceValidation,
  serviceListValidation,
  reorderServicesValidation,
} = require('../../validators/schemas/serviceSchema');

// All routes require authentication
router.use(authenticate);

// Reorder services - must be before /:id routes
router.put('/reorder', authorize('super_admin', 'admin'), reorderServicesValidation, serviceController.reorderServices);

// List services
router.get('/', serviceListValidation, serviceController.getServicesList);

// Create service
router.post('/', authorize('super_admin', 'admin'), createServiceValidation, serviceController.createService);

// Get single service
router.get('/:id', serviceIdValidation, serviceController.getService);

// Update service
router.put('/:id', authorize('super_admin', 'admin'), updateServiceValidation, serviceController.updateService);

// Delete service
router.delete('/:id', authorize('super_admin', 'admin'), serviceIdValidation, serviceController.deleteService);

// Toggle service status
router.patch('/:id/toggle', authorize('super_admin', 'admin'), serviceIdValidation, serviceController.toggleServiceStatus);

module.exports = router;
