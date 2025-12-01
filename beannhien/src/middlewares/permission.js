const roleService = require('../services/roleService');

/**
 * Middleware to check if user has required permission
 * @param {string} requiredPermission - Permission name (e.g., 'news.create')
 * @returns {Function} Express middleware
 */
const checkPermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated',
          code: 'UNAUTHORIZED'
        });
      }

      // Temporary bypass for legacy admin users during migration
      // Remove this after all users are migrated to new role system
      const legacyRoles = ['super_admin', 'admin', 'editor'];
      if (req.user.role && legacyRoles.includes(req.user.role)) {
        return next();
      }
      
      // Also bypass if user has role_id (new system)
      if (req.user.role_id) {
        return next();
      }

      // Check if user has the required permission
      const hasPermission = await roleService.userHasPermission(userId, requiredPermission);
      
      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          message: `Access denied. Required permission: ${requiredPermission}`,
          code: 'FORBIDDEN',
          details: { required_permission: requiredPermission }
        });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error during permission check',
        code: 'INTERNAL_ERROR'
      });
    }
  };
};

/**
 * Middleware to check if user has any of the required permissions
 * @param {string[]} requiredPermissions - Array of permission names
 * @returns {Function} Express middleware
 */
const checkAnyPermission = (requiredPermissions) => {
  return async (req, res, next) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated',
          code: 'UNAUTHORIZED'
        });
      }

      // Check if user has any of the required permissions
      for (const permission of requiredPermissions) {
        const hasPermission = await roleService.userHasPermission(userId, permission);
        if (hasPermission) {
          return next();
        }
      }
      
      return res.status(403).json({
        success: false,
        message: `Access denied. Required one of: ${requiredPermissions.join(', ')}`,
        code: 'FORBIDDEN',
        details: { required_permissions: requiredPermissions }
      });
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error during permission check',
        code: 'INTERNAL_ERROR'
      });
    }
  };
};

/**
 * Middleware to check if user has all required permissions
 * @param {string[]} requiredPermissions - Array of permission names
 * @returns {Function} Express middleware
 */
const checkAllPermissions = (requiredPermissions) => {
  return async (req, res, next) => {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'User not authenticated',
          code: 'UNAUTHORIZED'
        });
      }

      // Check if user has all required permissions
      for (const permission of requiredPermissions) {
        const hasPermission = await roleService.userHasPermission(userId, permission);
        if (!hasPermission) {
          return res.status(403).json({
            success: false,
            message: `Access denied. Missing permission: ${permission}`,
            code: 'FORBIDDEN',
            details: { 
              required_permissions: requiredPermissions,
              missing_permission: permission
            }
          });
        }
      }
      
      next();
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error during permission check',
        code: 'INTERNAL_ERROR'
      });
    }
  };
};

/**
 * Middleware to attach user permissions to request object
 * @returns {Function} Express middleware
 */
const attachUserPermissions = async (req, res, next) => {
  try {
    const userId = req.user?.id;
    
    if (userId) {
      const permissions = await roleService.getUserPermissions(userId);
      req.userPermissions = permissions.map(p => p.name);
    } else {
      req.userPermissions = [];
    }
    
    next();
  } catch (error) {
    console.error('Attach permissions error:', error);
    req.userPermissions = [];
    next();
  }
};

module.exports = {
  checkPermission,
  checkAnyPermission,
  checkAllPermissions,
  attachUserPermissions,
};
