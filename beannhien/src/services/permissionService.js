const { Permission, Role } = require('../models');

/**
 * Get all permissions grouped by module
 * @returns {Promise<Object>} - Permissions grouped by module
 */
const getAllPermissions = async () => {
  const permissions = await Permission.findAll({
    order: [['module', 'ASC'], ['action', 'ASC']],
  });
  
  // Group by module
  const grouped = {};
  permissions.forEach(permission => {
    if (!grouped[permission.module]) {
      grouped[permission.module] = [];
    }
    grouped[permission.module].push(permission);
  });
  
  return grouped;
};

/**
 * Get permissions list (flat array)
 * @returns {Promise<Array>} - Array of permissions
 */
const getPermissionsList = async () => {
  return Permission.findAll({
    order: [['module', 'ASC'], ['action', 'ASC']],
  });
};

/**
 * Get permission by ID
 * @param {number} id - Permission ID
 * @returns {Promise<Object|null>} - Permission or null
 */
const getPermissionById = async (id) => {
  return Permission.findByPk(id, {
    include: {
      model: Role,
      as: 'roles',
      through: { attributes: [] },
    },
  });
};

/**
 * Create a new permission
 * @param {Object} permissionData - Permission data
 * @returns {Promise<Object>} - Created permission
 */
const createPermission = async (permissionData) => {
  return Permission.create(permissionData);
};

/**
 * Update permission
 * @param {number} id - Permission ID
 * @param {Object} updateData - Update data
 * @returns {Promise<Object|null>} - Updated permission or null
 */
const updatePermission = async (id, updateData) => {
  const [updatedRowsCount] = await Permission.update(updateData, {
    where: { id },
  });

  if (updatedRowsCount === 0) {
    return null;
  }

  return getPermissionById(id);
};

/**
 * Delete permission
 * @param {number} id - Permission ID
 * @returns {Promise<boolean>} - Success status
 */
const deletePermission = async (id) => {
  const deletedRowsCount = await Permission.destroy({
    where: { id },
  });

  return deletedRowsCount > 0;
};

/**
 * Seed default permissions
 * @returns {Promise<void>}
 */
const seedDefaultPermissions = async () => {
  const defaultPermissions = [
    // Users module
    { name: 'users.create', display_name: 'Tạo người dùng', module: 'users', action: 'create', description: 'Tạo tài khoản người dùng mới' },
    { name: 'users.read', display_name: 'Xem người dùng', module: 'users', action: 'read', description: 'Xem danh sách và thông tin người dùng' },
    { name: 'users.update', display_name: 'Sửa người dùng', module: 'users', action: 'update', description: 'Cập nhật thông tin người dùng' },
    { name: 'users.delete', display_name: 'Xóa người dùng', module: 'users', action: 'delete', description: 'Xóa tài khoản người dùng' },
    { name: 'users.manage', display_name: 'Quản lý người dùng', module: 'users', action: 'manage', description: 'Toàn quyền quản lý người dùng' },
    
    // Roles module
    { name: 'roles.create', display_name: 'Tạo vai trò', module: 'roles', action: 'create', description: 'Tạo vai trò mới' },
    { name: 'roles.read', display_name: 'Xem vai trò', module: 'roles', action: 'read', description: 'Xem danh sách vai trò' },
    { name: 'roles.update', display_name: 'Sửa vai trò', module: 'roles', action: 'update', description: 'Cập nhật vai trò và phân quyền' },
    { name: 'roles.delete', display_name: 'Xóa vai trò', module: 'roles', action: 'delete', description: 'Xóa vai trò' },
    
    // News module
    { name: 'news.create', display_name: 'Tạo tin tức', module: 'news', action: 'create', description: 'Tạo bài viết tin tức mới' },
    { name: 'news.read', display_name: 'Xem tin tức', module: 'news', action: 'read', description: 'Xem danh sách tin tức' },
    { name: 'news.update', display_name: 'Sửa tin tức', module: 'news', action: 'update', description: 'Cập nhật bài viết tin tức' },
    { name: 'news.delete', display_name: 'Xóa tin tức', module: 'news', action: 'delete', description: 'Xóa bài viết tin tức' },
    { name: 'news.publish', display_name: 'Xuất bản tin tức', module: 'news', action: 'publish', description: 'Xuất bản/ẩn bài viết' },
    
    // Products module
    { name: 'products.create', display_name: 'Tạo sản phẩm', module: 'products', action: 'create', description: 'Tạo sản phẩm mới' },
    { name: 'products.read', display_name: 'Xem sản phẩm', module: 'products', action: 'read', description: 'Xem danh sách sản phẩm' },
    { name: 'products.update', display_name: 'Sửa sản phẩm', module: 'products', action: 'update', description: 'Cập nhật thông tin sản phẩm' },
    { name: 'products.delete', display_name: 'Xóa sản phẩm', module: 'products', action: 'delete', description: 'Xóa sản phẩm' },
    
    // Media module
    { name: 'media.upload', display_name: 'Upload media', module: 'media', action: 'upload', description: 'Upload file và hình ảnh' },
    { name: 'media.delete', display_name: 'Xóa media', module: 'media', action: 'delete', description: 'Xóa file và hình ảnh' },
    { name: 'media.manage', display_name: 'Quản lý media', module: 'media', action: 'manage', description: 'Toàn quyền quản lý media' },
    
    // Settings module
    { name: 'settings.read', display_name: 'Xem cài đặt', module: 'settings', action: 'read', description: 'Xem cài đặt hệ thống' },
    { name: 'settings.update', display_name: 'Sửa cài đặt', module: 'settings', action: 'update', description: 'Cập nhật cài đặt hệ thống' },
  ];

  for (const permission of defaultPermissions) {
    await Permission.findOrCreate({
      where: { name: permission.name },
      defaults: permission,
    });
  }
};

module.exports = {
  getAllPermissions,
  getPermissionsList,
  getPermissionById,
  createPermission,
  updatePermission,
  deletePermission,
  seedDefaultPermissions,
};
