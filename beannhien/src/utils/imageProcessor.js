const sharp = require('sharp');
const path = require('path');
const fs = require('fs').promises;
const { UPLOAD_DIRS } = require('../config/multer');

// Thumbnail sizes configuration
const THUMBNAIL_SIZES = {
  small: { width: 150, height: 150 },
  medium: { width: 300, height: 300 },
  large: { width: 1024, height: 1024 },
};

/**
 * Extract image metadata (width, height)
 * @param {string} filePath - Path to the image file
 * @returns {Promise<Object>} - Image metadata
 */
const getImageMetadata = async (filePath) => {
  try {
    const metadata = await sharp(filePath).metadata();
    return {
      width: metadata.width,
      height: metadata.height,
      format: metadata.format,
    };
  } catch (error) {
    console.error('Error extracting image metadata:', error.message);
    return { width: null, height: null, format: null };
  }
};

/**
 * Generate a single thumbnail
 * @param {string} sourcePath - Path to the source image
 * @param {string} destPath - Path to save the thumbnail
 * @param {number} width - Target width
 * @param {number} height - Target height
 * @returns {Promise<boolean>} - Success status
 */
const generateThumbnail = async (sourcePath, destPath, width, height) => {
  try {
    await sharp(sourcePath)
      .resize(width, height, {
        fit: 'inside',
        withoutEnlargement: true,
      })
      .toFile(destPath);
    return true;
  } catch (error) {
    console.error(`Error generating thumbnail (${width}x${height}):`, error.message);
    return false;
  }
};

/**
 * Generate all thumbnail sizes for an image
 * @param {string} filename - Original filename
 * @param {string} sourcePath - Path to the source image
 * @returns {Promise<Object>} - Object with thumbnail paths
 */
const generateThumbnails = async (filename, sourcePath) => {
  const thumbnails = {
    small: null,
    medium: null,
    large: null,
  };

  for (const [size, dimensions] of Object.entries(THUMBNAIL_SIZES)) {
    const destPath = path.join(UPLOAD_DIRS.thumbnails[size], filename);
    const relativePath = `uploads/thumbnails/${size}/${filename}`;

    const success = await generateThumbnail(
      sourcePath,
      destPath,
      dimensions.width,
      dimensions.height
    );

    if (success) {
      thumbnails[size] = relativePath;
    }
  }

  return thumbnails;
};

/**
 * Process uploaded image - extract metadata and generate thumbnails
 * @param {string} filename - Original filename
 * @param {string} sourcePath - Path to the source image
 * @returns {Promise<Object>} - Processing result with metadata and thumbnails
 */
const processImage = async (filename, sourcePath) => {
  // Extract metadata
  const metadata = await getImageMetadata(sourcePath);

  // Generate thumbnails
  const thumbnails = await generateThumbnails(filename, sourcePath);

  return {
    metadata,
    thumbnails,
  };
};

/**
 * Delete image and all its thumbnails
 * @param {string} filename - Filename to delete
 * @param {string} originalPath - Path to original file
 * @returns {Promise<boolean>} - Success status
 */
const deleteImageFiles = async (filename, originalPath) => {
  const filesToDelete = [
    originalPath,
    path.join(UPLOAD_DIRS.thumbnails.small, filename),
    path.join(UPLOAD_DIRS.thumbnails.medium, filename),
    path.join(UPLOAD_DIRS.thumbnails.large, filename),
  ];

  const results = await Promise.allSettled(
    filesToDelete.map(async (filePath) => {
      try {
        await fs.access(filePath);
        await fs.unlink(filePath);
        return true;
      } catch {
        // File doesn't exist or can't be deleted
        return false;
      }
    })
  );

  return results.some((r) => r.status === 'fulfilled' && r.value === true);
};

module.exports = {
  getImageMetadata,
  generateThumbnail,
  generateThumbnails,
  processImage,
  deleteImageFiles,
  THUMBNAIL_SIZES,
};
