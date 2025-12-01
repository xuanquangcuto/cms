const express = require('express');
const router = express.Router();
const galleryController = require('../../controllers/admin/galleryController');
const { authenticate, authorize } = require('../../middlewares/auth');
const {
  albumIdValidation,
  imageIdValidation,
  createAlbumValidation,
  updateAlbumValidation,
  albumListValidation,
  reorderAlbumsValidation,
  addImagesValidation,
  updateAlbumImageValidation,
  reorderAlbumImagesValidation,
} = require('../../validators/schemas/gallerySchema');

// All routes require authentication
router.use(authenticate);

// Reorder albums - must be before /:id routes
router.put('/albums/reorder', authorize('super_admin', 'admin'), reorderAlbumsValidation, galleryController.reorderAlbums);

// List albums
router.get('/albums', albumListValidation, galleryController.getAlbumsList);

// Create album
router.post('/albums', authorize('super_admin', 'admin'), createAlbumValidation, galleryController.createAlbum);

// Get single album
router.get('/albums/:id', albumIdValidation, galleryController.getAlbum);

// Update album
router.put('/albums/:id', authorize('super_admin', 'admin'), updateAlbumValidation, galleryController.updateAlbum);

// Delete album
router.delete('/albums/:id', authorize('super_admin', 'admin'), albumIdValidation, galleryController.deleteAlbum);

// Reorder images in album - must be before /:imageId routes
router.put('/albums/:id/images/reorder', authorize('super_admin', 'admin'), reorderAlbumImagesValidation, galleryController.reorderAlbumImages);

// Add images to album
router.post('/albums/:id/images', authorize('super_admin', 'admin'), addImagesValidation, galleryController.addImagesToAlbum);

// Update image in album
router.put('/albums/:id/images/:imageId', authorize('super_admin', 'admin'), updateAlbumImageValidation, galleryController.updateAlbumImage);

// Remove image from album
router.delete('/albums/:id/images/:imageId', authorize('super_admin', 'admin'), imageIdValidation, galleryController.removeImageFromAlbum);

module.exports = router;
