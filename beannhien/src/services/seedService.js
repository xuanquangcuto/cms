const { Role, Permission, User } = require('../models');
const permissionService = require('./permissionService');

/**
 * Seed default roles with permissions
 */
const seedDefaultRoles = async () => {
  try {
    // First seed permissions
    await permissionService.seedDefaultPermissions();
    
    // Get all permissions
    const allPermissions = await Permission.findAll();
    const permissionMap = {};
    allPermissions.forEach(p => {
      permissionMap[p.name] = p.id;
    });

    // Define default roles
    const defaultRoles = [
      {
        name: 'super_admin',
        display_name: 'Super Admin',
        description: 'Toàn quyền hệ thống',
        is_system: true,
        permissions: allPermissions.map(p => p.id), // All permissions
      },
      {
        name: 'admin',
        display_name: 'Quản trị viên',
        description: 'Quản lý nội dung và người dùng',
        is_system: true,
        permissions: [
          permissionMap['users.read'],
          permissionMap['users.update'],
          permissionMap['news.create'],
          permissionMap['news.read'],
          permissionMap['news.update'],
          permissionMap['news.delete'],
          permissionMap['news.publish'],
          permissionMap['products.create'],
          permissionMap['products.read'],
          permissionMap['products.update'],
          permissionMap['products.delete'],
          permissionMap['media.upload'],
          permissionMap['media.delete'],
          permissionMap['settings.read'],
        ].filter(Boolean),
      },
      {
        name: 'editor',
        display_name: 'Biên tập viên',
        description: 'Tạo và chỉnh sửa nội dung',
        is_system: true,
        permissions: [
          permissionMap['news.create'],
          permissionMap['news.read'],
          permissionMap['news.update'],
          permissionMap['products.read'],
          permissionMap['products.update'],
          permissionMap['media.upload'],
        ].filter(Boolean),
      },
      {
        name: 'moderator',
        display_name: 'Kiểm duyệt viên',
        description: 'Duyệt và xuất bản nội dung',
        is_system: false,
        permissions: [
          permissionMap['news.read'],
          permissionMap['news.update'],
          permissionMap['news.publish'],
          permissionMap['products.read'],
        ].filter(Boolean),
      },
    ];

    // Create roles with permissions
    for (const roleData of defaultRoles) {
      const { permissions, ...data } = roleData;
      
      const [role, created] = await Role.findOrCreate({
        where: { name: data.name },
        defaults: data,
      });

      if (created || permissions.length > 0) {
        await role.setPermissions(permissions);
      }
    }

  } catch (error) {
    throw error;
  }
};

/**
 * Assign role to user by email
 */
const assignRoleToUser = async (email, roleName) => {
  try {
    const user = await User.findOne({ where: { email } });
    if (!user) {
      throw new Error(`User with email ${email} not found`);
    }

    const role = await Role.findOne({ where: { name: roleName } });
    if (!role) {
      throw new Error(`Role ${roleName} not found`);
    }

    await user.update({ role_id: role.id });
    
    return user;
  } catch (error) {
    throw error;
  }
};

/**
 * Complete setup - seed roles and assign to admin user
 */
const setupRoleSystem = async () => {
  // Seed default roles
  await seedDefaultRoles();
  
  // Try to assign super_admin role to first admin user
  const adminUser = await User.findOne({ 
    where: { role: 'super_admin' },
    order: [['created_at', 'ASC']]
  });
  
  if (adminUser) {
    await assignRoleToUser(adminUser.email, 'super_admin');
  }
};

module.exports = {
  seedDefaultRoles,
  assignRoleToUser,
  setupRoleSystem,
};
