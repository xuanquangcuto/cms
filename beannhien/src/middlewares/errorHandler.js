/**
 * Custom API Error class
 */
class ApiError extends Error {
  constructor(statusCode, code, message, details = null) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

/**
 * Error codes mapping
 */
const ErrorCodes = {
  VALIDATION_ERROR: { statusCode: 400, code: 'VALIDATION_ERROR' },
  UNAUTHORIZED: { statusCode: 401, code: 'UNAUTHORIZED' },
  FORBIDDEN: { statusCode: 403, code: 'FORBIDDEN' },
  NOT_FOUND: { statusCode: 404, code: 'NOT_FOUND' },
  CONFLICT: { statusCode: 409, code: 'CONFLICT' },
  RATE_LIMITED: { statusCode: 429, code: 'RATE_LIMITED' },
  INTERNAL_ERROR: { statusCode: 500, code: 'INTERNAL_ERROR' },
  FILE_TOO_LARGE: { statusCode: 413, code: 'FILE_TOO_LARGE' },
  INVALID_FILE_TYPE: { statusCode: 415, code: 'INVALID_FILE_TYPE' },
  ACCOUNT_LOCKED: { statusCode: 423, code: 'ACCOUNT_LOCKED' },
};

/**
 * Create API error helper functions
 */
const createError = {
  validation: (message, details) =>
    new ApiError(400, 'VALIDATION_ERROR', message, details),
  unauthorized: (message = 'Unauthorized') =>
    new ApiError(401, 'UNAUTHORIZED', message),
  forbidden: (message = 'Forbidden') =>
    new ApiError(403, 'FORBIDDEN', message),
  notFound: (message = 'Resource not found') =>
    new ApiError(404, 'NOT_FOUND', message),
  conflict: (message = 'Resource already exists') =>
    new ApiError(409, 'CONFLICT', message),
  rateLimited: (message = 'Too many requests') =>
    new ApiError(429, 'RATE_LIMITED', message),
  internal: (message = 'Internal server error') =>
    new ApiError(500, 'INTERNAL_ERROR', message),
  fileTooLarge: (message = 'File size exceeds limit') =>
    new ApiError(413, 'FILE_TOO_LARGE', message),
  invalidFileType: (message = 'Unsupported file type') =>
    new ApiError(415, 'INVALID_FILE_TYPE', message),
  accountLocked: (message = 'Account temporarily locked') =>
    new ApiError(423, 'ACCOUNT_LOCKED', message),
};

/**
 * Global error handler middleware
 */
const errorHandler = (err, _req, res, _next) => {
  // Default error values
  let statusCode = err.statusCode || 500;
  let code = err.code || 'INTERNAL_ERROR';
  let message = err.message || 'Internal server error';
  let details = err.details || null;

  // Handle Sequelize validation errors
  if (err.name === 'SequelizeValidationError') {
    statusCode = 400;
    code = 'VALIDATION_ERROR';
    message = 'Validation failed';
    details = err.errors.map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // Handle Sequelize unique constraint errors
  if (err.name === 'SequelizeUniqueConstraintError') {
    statusCode = 409;
    code = 'CONFLICT';
    message = 'Resource already exists';
    details = err.errors.map((e) => ({
      field: e.path,
      message: e.message,
    }));
  }

  // Handle Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 413;
    code = 'FILE_TOO_LARGE';
    message = 'File size exceeds the maximum limit';
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    code = 'UNAUTHORIZED';
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    code = 'UNAUTHORIZED';
    message = 'Token expired';
  }

  // Log error in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Error:', err);
  }

  // Send error response
  const response = {
    success: false,
    error: {
      code,
      message,
    },
  };

  if (details) {
    response.error.details = details;
  }

  res.status(statusCode).json(response);
};

/**
 * 404 Not Found handler
 */
const notFoundHandler = (_req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: 'The requested resource was not found',
    },
  });
};

module.exports = {
  ApiError,
  ErrorCodes,
  createError,
  errorHandler,
  notFoundHandler,
};
