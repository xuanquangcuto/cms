const { Op } = require('sequelize');
const { ContactSubmission } = require('../models');

/**
 * Get contact submissions list with pagination and filters
 * @param {Object} options - Query options
 * @returns {Promise<Object>} - Paginated submissions list
 */
const getSubmissionsList = async (options = {}) => {
  const {
    page = 1,
    limit = 20,
    is_read,
    search = '',
    sortBy = 'created_at',
    sortOrder = 'DESC',
  } = options;

  const offset = (page - 1) * limit;
  const where = {};

  // Filter by read/unread status
  if (is_read !== undefined) {
    where.is_read = is_read;
  }

  // Search by name, email, subject, or message
  if (search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${search}%` } },
      { email: { [Op.like]: `%${search}%` } },
      { subject: { [Op.like]: `%${search}%` } },
    ];
  }

  const { count, rows } = await ContactSubmission.findAndCountAll({
    where,
    limit: parseInt(limit),
    offset,
    order: [[sortBy, sortOrder.toUpperCase()]],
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
 * Get submission by ID
 * @param {number} id - Submission ID
 * @returns {Promise<Object|null>} - Submission or null
 */
const getSubmissionById = async (id) => {
  return ContactSubmission.findByPk(id);
};


/**
 * Mark submission as read
 * @param {number} id - Submission ID
 * @returns {Promise<Object|null>} - Updated submission or null
 */
const markAsRead = async (id) => {
  const submission = await ContactSubmission.findByPk(id);

  if (!submission) {
    return null;
  }

  await submission.markAsRead();
  return submission;
};

/**
 * Delete submission
 * @param {number} id - Submission ID
 * @returns {Promise<boolean>} - Success status
 */
const deleteSubmission = async (id) => {
  const submission = await ContactSubmission.findByPk(id);

  if (!submission) {
    return false;
  }

  await submission.destroy();
  return true;
};

/**
 * Get unread submissions count
 * @returns {Promise<number>} - Unread count
 */
const getUnreadCount = async () => {
  return ContactSubmission.count({ where: { is_read: false } });
};

/**
 * Create a new contact submission (public)
 * @param {Object} data - Submission data
 * @param {string} ipAddress - Client IP address
 * @returns {Promise<Object>} - Created submission
 */
const createSubmission = async (data, ipAddress) => {
  const { name, email, phone, subject, message } = data;

  const submission = await ContactSubmission.create({
    name,
    email,
    phone,
    subject,
    message,
    ip_address: ipAddress,
    is_read: false,
  });

  return submission;
};

module.exports = {
  getSubmissionsList,
  getSubmissionById,
  markAsRead,
  deleteSubmission,
  getUnreadCount,
  createSubmission,
};
