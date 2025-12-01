const { Role, Permission, User } = require('../models');

/**
 * Get all roles with permissions
 * @param {Object} options - Query options
 * @returns {Promise<Array>} - Array of roles
 */
const getAllRoles = async (options = {}) => {
  const { includePermissions = true, includeUsers = false } = options;
  
  const include = [];
  
  if (includePermissions) {
    include.push({
      model: Permission,
      as: 'permissions',
      through: { attributes: [] },
    });
  }
  
  if (includeUsers) {
    include.push({
      model: User,
      as: 'users',
      attributes: ['id', 'email', 'full_name'],
    });
  }

  return Role.findAll({
    include,
    order: [['name', 'ASC']],
  });
};

/**
 * Get role by ID
 * @param {number} id - Role ID
 * @returns {Promise<Object|null>} - Role or null
 */
const getRoleById = async (id) => {
  return Role.findByPk(id, {
    include: [
      {
        model: Permission,
        as: 'permissions',
        through: { attributes: [] },
      },
      {
        model: User,
        as: 'users',
        attributes: ['id', 'email', 'full_name'],
      },
    ],
  });
};

/**
 * Create a new role
 * @param {Object} roleData - Role data
 * @returns {Promise<Object>} - Created role
 */
const createRole = async (roleData) => {
  const { permissions = [], ...data } = roleData;
  
  const role = await Role.create(data);
  
  if (permissions.length > 0) {
    await role.setPermissions(permissions);
  }
  
  return getRoleById(role.id);
};

/**
 * Update role
 * @param {number} id - Role ID
 * @param {Object} updateData - Update data
 * @returns {Promise<Object|null>} - Updated role or null
 */
const updateRole = async (id, updateData) => {
  const { permissions, ...data } = updateData;
  
  const role = await Role.findByPk(id);
  if (!role) return null;
  
  // Check if it's a system role
  if (role.is_system && (data.name || data.is_active === false)) {
    throw new Error('System roles cannot be modified');
  }
  
  await role.update(data);
  
  if (permissions !== undefined) {
    await role.setPermissions(permissions);
  }
  
  return getRoleById(id);
};

/**
 * Delete role
 * @param {number} id - Role ID
 * @returns {Promise<boolean>} - Success status
 */
const deleteRole = async (id) => {
  const role = await Role.findByPk(id);
  if (!role) return false;
  
  // Check if it's a system role
  if (role.is_system) {
    throw new Error('System roles cannot be deleted');
  }
  
  // Check if role has users
  const userCount = await User.count({ where: { role_id: id } });
  if (userCount > 0) {
    throw new Error('Cannot delete role that has assigned users');
  }
  
  await role.destroy();
  return true;
};

/**
 * Assign permissions to role
 * @param {number} roleId - Role ID
 * @param {Array} permissionIds - Array of permission IDs
 * @returns {Promise<Object>} - Updated role
 */
const assignPermissions = async (roleId, permissionIds) => {
  const role = await Role.findByPk(roleId);
  if (!role) throw new Error('Role not found');
  
  await role.setPermissions(permissionIds);
  return getRoleById(roleId);
};

/**
 * Get user permissions
 * @param {number} userId - User ID
 * @returns {Promise<Array>} - Array of permissions
 */
const getUserPermissions = async (userId) => {
  const user = await User.findByPk(userId, {
    include: {
      model: Role,
      as: 'roleData',
      include: {
        model: Permission,
        as: 'permissions',
        through: { attributes: [] },
      },
    },
  });
  
  if (!user || !user.roleData) return [];
  
  return user.roleData.permissions || [];
};

/**
 * Check if user has permission
 * @param {number} userId - User ID
 * @param {string} permissionName - Permission name
 * @returns {Promise<boolean>} - Has permission
 */
const userHasPermission = async (userId, permissionName) => {
  const permissions = await getUserPermissions(userId);
  return permissions.some(p => p.name === permissionName);
};

module.exports = {
  getAllRoles,
  getRoleById,
  createRole,
  updateRole,
  deleteRole,
  assignPermissions,
  getUserPermissions,
  userHasPermission,
};
