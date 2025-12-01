const multer = require('multer');
const path = require('path');
const crypto = require('crypto');
const fs = require('fs');

// Allowed MIME types for images
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];

// File size limit: 10MB
const MAX_FILE_SIZE = 10 * 1024 * 1024;

// Upload directories
const UPLOAD_DIRS = {
  original: path.join(__dirname, '../../uploads/original'),
  temp: path.join(__dirname, '../../uploads/temp'),
  thumbnails: {
    small: path.join(__dirname, '../../uploads/thumbnails/small'),
    medium: path.join(__dirname, '../../uploads/thumbnails/medium'),
    large: path.join(__dirname, '../../uploads/thumbnails/large'),
  },
};

// Ensure upload directories exist
const ensureDirectories = () => {
  const dirs = [
    UPLOAD_DIRS.original,
    UPLOAD_DIRS.temp,
    UPLOAD_DIRS.thumbnails.small,
    UPLOAD_DIRS.thumbnails.medium,
    UPLOAD_DIRS.thumbnails.large,
  ];

  dirs.forEach((dir) => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

// Initialize directories
ensureDirectories();

/**
 * Generate unique filename with original extension
 * @param {Object} file - Multer file object
 * @returns {string} - Generated filename
 */
const generateFilename = (file) => {
  const uniqueSuffix = crypto.randomBytes(16).toString('hex');
  const ext = path.extname(file.originalname).toLowerCase();
  return `${Date.now()}-${uniqueSuffix}${ext}`;
};

/**
 * Storage configuration for original files
 */
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIRS.original);
  },
  filename: (_req, file, cb) => {
    cb(null, generateFilename(file));
  },
});

/**
 * File filter to validate file types
 * @param {Object} req - Express request object
 * @param {Object} file - Multer file object
 * @param {Function} cb - Callback function
 */
const fileFilter = (_req, file, cb) => {
  if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Invalid file type. Allowed types: ${ALLOWED_MIME_TYPES.map((t) => t.split('/')[1]).join(', ')}`
      ),
      false
    );
  }
};

/**
 * Multer upload configuration
 */
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE,
  },
});

/**
 * Multer error handler middleware
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Next middleware function
 */
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        success: false,
        error: {
          code: 'FILE_TOO_LARGE',
          message: `File size exceeds the limit of ${MAX_FILE_SIZE / (1024 * 1024)}MB`,
        },
      });
    }
    return res.status(400).json({
      success: false,
      error: {
        code: 'UPLOAD_ERROR',
        message: err.message,
      },
    });
  }

  if (err) {
    return res.status(415).json({
      success: false,
      error: {
        code: 'INVALID_FILE_TYPE',
        message: err.message,
      },
    });
  }

  next();
};

module.exports = {
  upload,
  handleMulterError,
  UPLOAD_DIRS,
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE,
  generateFilename,
  ensureDirectories,
};
