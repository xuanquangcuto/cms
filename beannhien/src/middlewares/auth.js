const { verifyToken } = require('../config/jwt');
const { createError } = require('./errorHandler');
const db = require('../models');

/**
 * Authentication middleware - verifies JWT token
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const authenticate = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw createError.unauthorized('Access token is required');
    }

    const token = authHeader.split(' ')[1];
    
    if (!token) {
      throw createError.unauthorized('Access token is required');
    }

    // Verify token
    const decoded = verifyToken(token);
    
    // Check if it's a refresh token (not allowed for regular auth)
    if (decoded.type === 'refresh') {
      throw createError.unauthorized('Invalid access token');
    }

    // Get user from database to ensure they still exist and are active
    const user = await db.User.findByPk(decoded.id);
    
    if (!user) {
      throw createError.unauthorized('User not found');
    }

    if (!user.is_active) {
      throw createError.unauthorized('User account is deactivated');
    }

    if (user.isLocked()) {
      throw createError.accountLocked('Account is temporarily locked due to too many failed login attempts');
    }

    // Attach user to request object
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role,
      role_id: user.role_id,
      full_name: user.full_name,
    };

    next();
  } catch (error) {
    // Handle JWT specific errors
    if (error.name === 'JsonWebTokenError') {
      return next(createError.unauthorized('Invalid token'));
    }
    if (error.name === 'TokenExpiredError') {
      return next(createError.unauthorized('Token expired'));
    }
    next(error);
  }
};

/**
 * Role-based access control middleware
 * @param {...string} allowedRoles - Roles that are allowed to access the route
 * @returns {Function} Express middleware function
 */
const authorize = (...allowedRoles) => {
  return async (req, res, next) => {
    if (!req.user) {
      return next(createError.unauthorized('Authentication required'));
    }

    // Check legacy role
    if (req.user.role && allowedRoles.includes(req.user.role)) {
      return next();
    }

    // Check new role system - if user has role_id, check role name
    if (req.user.role_id) {
      try {
        const { Role } = require('../models');
        const role = await Role.findByPk(req.user.role_id);
        if (role && allowedRoles.includes(role.name)) {
          return next();
        }
      } catch (error) {
        // Continue to forbidden if role check fails
      }
    }

    return next(createError.forbidden('You do not have permission to access this resource'));
  };
};

/**
 * Role-based authorization using new role system
 * @param {string} roleName - Required role name
 * @returns {Function} Express middleware
 */
const requireRole = (roleName) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return next(createError.unauthorized('Authentication required'));
      }

      // Load user with role data
      const { User, Role } = require('../models');
      const user = await User.findByPk(req.user.id, {
        include: {
          model: Role,
          as: 'roleData',
        },
      });

      if (!user || !user.roleData || user.roleData.name !== roleName) {
        return next(createError.forbidden(`Required role: ${roleName}`));
      }

      next();
    } catch (error) {
      console.error('Role check error:', error);
      return next(createError.internalServerError('Role check failed'));
    }
  };
};

/**
 * Combined auth middleware - authenticate and authorize in one call
 * @param {...string} allowedRoles - Roles that are allowed (optional)
 * @returns {Array} Array of middleware functions
 */
const requireAuth = (...allowedRoles) => {
  if (allowedRoles.length === 0) {
    return [authenticate];
  }
  return [authenticate, authorize(...allowedRoles)];
};

/**
 * Optional authentication middleware - doesn't fail if no token provided
 * Useful for routes that work differently for authenticated vs anonymous users
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      req.user = null;
      return next();
    }

    const token = authHeader.split(' ')[1];
    
    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = verifyToken(token);
    
    if (decoded.type === 'refresh') {
      req.user = null;
      return next();
    }

    const user = await db.User.findByPk(decoded.id);
    
    if (user && user.is_active && !user.isLocked()) {
      req.user = {
        id: user.id,
        email: user.email,
        role: user.role,
        role_id: user.role_id,
        full_name: user.full_name,
      };
    } else {
      req.user = null;
    }

    next();
  } catch (error) {
    // For optional auth, we don't fail on token errors
    req.user = null;
    next();
  }
};

// Role constants for convenience
const Roles = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  EDITOR: 'editor',
};

// Common role combinations
const AdminRoles = [Roles.SUPER_ADMIN, Roles.ADMIN];
const AllRoles = [Roles.SUPER_ADMIN, Roles.ADMIN, Roles.EDITOR];

module.exports = {
  authenticate,
  authorize,
  requireAuth,
  requireRole,
  optionalAuth,
  Roles,
  AdminRoles,
  AllRoles,
};
