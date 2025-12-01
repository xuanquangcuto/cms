const { Op } = require('sequelize');
const db = require('../models');
const { createError } = require('../middlewares/errorHandler');

/**
 * Get users list with pagination
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Paginated users list
 */
const getUsersList = async (options = {}) => {
  const {
    page = 1,
    limit = 20,
    search = '',
    role,
    isActive,
    sortBy = 'created_at',
    sortOrder = 'DESC',
  } = options;

  const offset = (page - 1) * limit;
  const where = {};

  if (search) {
    where[Op.or] = [
      { email: { [Op.like]: `%${search}%` } },
      { full_name: { [Op.like]: `%${search}%` } },
    ];
  }

  if (role) {
    where.role = role;
  }

  if (isActive !== undefined) {
    where.is_active = isActive;
  }

  const { count, rows } = await db.User.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [[sortBy, sortOrder.toUpperCase()]],
    attributes: { exclude: ['password', 'reset_token', 'reset_token_expires'] },
    include: [
      {
        model: db.Role,
        as: 'roleData',
        attributes: ['id', 'name', 'display_name'],
      },
    ],
  });

  return {
    data: rows,
    meta: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: count,
      totalPages: Math.ceil(count / limit),
    },
  };
};

/**
 * Get user by ID
 * @param {number} id - User ID
 * @returns {Promise<Object|null>} - User or null
 */
const getUserById = async (id) => {
  return db.User.findByPk(id, {
    attributes: { exclude: ['password', 'reset_token', 'reset_token_expires'] },
    include: [
      {
        model: db.Role,
        as: 'roleData',
        attributes: ['id', 'name', 'display_name'],
      },
    ],
  });
};

/**
 * Create a new admin user
 * @param {Object} data - User data
 * @returns {Promise<Object>} - Created user
 */
const createUser = async (data) => {
  const { email, password, full_name, role, role_id, is_active, avatar } = data;

  // Check if email already exists
  const existingUser = await db.User.findOne({ where: { email } });
  if (existingUser) {
    throw createError.conflict('Email already exists');
  }

  // Determine legacy role from role_id if provided
  let legacyRole = role || 'admin';
  if (role_id) {
    const selectedRole = await db.Role.findByPk(role_id);
    if (selectedRole) {
      legacyRole = selectedRole.name;
    }
  }

  const user = await db.User.create({
    email,
    password,
    full_name,
    role: legacyRole,
    role_id: role_id || null,
    is_active: is_active !== undefined ? is_active : true,
    avatar,
  });

  return getUserById(user.id);
};

/**
 * Update user
 * @param {number} id - User ID
 * @param {Object} data - Update data
 * @param {number} currentUserId - Current logged in user ID
 * @returns {Promise<Object|null>} - Updated user or null
 */
const updateUser = async (id, data, currentUserId) => {
  const user = await db.User.findByPk(id);

  if (!user) {
    return null;
  }

  const { email, password, full_name, role, role_id, is_active, avatar } = data;
  const updateData = {};

  // Check email uniqueness if changing
  if (email !== undefined && email !== user.email) {
    const existingUser = await db.User.findOne({
      where: { email, id: { [Op.ne]: id } },
    });
    if (existingUser) {
      throw createError.conflict('Email already exists');
    }
    updateData.email = email;
  }

  if (password !== undefined) updateData.password = password;
  if (full_name !== undefined) updateData.full_name = full_name;
  if (avatar !== undefined) updateData.avatar = avatar;

  // Prevent users from changing their own role or deactivating themselves
  if (parseInt(id) === currentUserId) {
    if ((role !== undefined && role !== user.role) || 
        (role_id !== undefined && role_id !== user.role_id)) {
      throw createError.forbidden('You cannot change your own role');
    }
    if (is_active === false) {
      throw createError.forbidden('You cannot deactivate your own account');
    }
  } else {
    if (role !== undefined) updateData.role = role;
    if (role_id !== undefined) {
      updateData.role_id = role_id;
      // Sync legacy role from role_id
      const selectedRole = await db.Role.findByPk(role_id);
      if (selectedRole) {
        updateData.role = selectedRole.name;
      }
    }
    if (is_active !== undefined) updateData.is_active = is_active;
  }

  await user.update(updateData);
  return getUserById(id);
};

/**
 * Delete user
 * @param {number} id - User ID
 * @param {number} currentUserId - Current logged in user ID
 * @returns {Promise<boolean>} - Success status
 */
const deleteUser = async (id, currentUserId) => {
  const user = await db.User.findByPk(id);

  if (!user) {
    return false;
  }

  // Prevent users from deleting themselves
  if (parseInt(id) === currentUserId) {
    throw createError.forbidden('You cannot delete your own account');
  }

  await user.destroy();
  return true;
};

/**
 * Toggle user active status
 * @param {number} id - User ID
 * @param {number} currentUserId - Current logged in user ID
 * @returns {Promise<Object|null>} - Updated user or null
 */
const toggleUserStatus = async (id, currentUserId) => {
  const user = await db.User.findByPk(id);

  if (!user) {
    return null;
  }

  // Prevent users from deactivating themselves
  if (parseInt(id) === currentUserId) {
    throw createError.forbidden('You cannot change your own status');
  }

  await user.update({ is_active: !user.is_active });
  return getUserById(id);
};

module.exports = {
  getUsersList,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  toggleUserStatus,
};
