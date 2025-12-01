const { Setting } = require('../models');

/**
 * Get all settings
 * @returns {Promise<Object>} - All settings grouped by group
 */
const getAllSettings = async () => {
  const settings = await Setting.findAll({
    order: [['setting_group', 'ASC'], ['setting_key', 'ASC']],
  });

  // Group settings by setting_group
  const grouped = {};
  settings.forEach((setting) => {
    const group = setting.setting_group || 'general';
    if (!grouped[group]) {
      grouped[group] = {};
    }
    grouped[group][setting.setting_key] = {
      value: setting.getTypedValue(),
      type: setting.setting_type,
    };
  });

  return grouped;
};

/**
 * Get settings as flat object
 * @returns {Promise<Object>} - All settings as key-value pairs
 */
const getSettingsFlat = async () => {
  const settings = await Setting.findAll();
  const result = {};
  settings.forEach((setting) => {
    result[setting.setting_key] = setting.getTypedValue();
  });
  return result;
};

/**
 * Get settings by group
 * @param {string} group - Setting group name
 * @returns {Promise<Object>} - Settings in the group
 */
const getSettingsByGroup = async (group) => {
  return Setting.getByGroup(group);
};

/**
 * Get single setting by key
 * @param {string} key - Setting key
 * @returns {Promise<any>} - Setting value
 */
const getSettingByKey = async (key) => {
  return Setting.getByKey(key);
};

/**
 * Update multiple settings
 * @param {Object} settingsData - Object with key-value pairs to update
 * @returns {Promise<Object>} - Updated settings
 */
const updateSettings = async (settingsData) => {
  const updates = [];

  for (const [key, value] of Object.entries(settingsData)) {
    const setting = await Setting.findOne({ where: { setting_key: key } });
    
    if (setting) {
      setting.setTypedValue(value);
      await setting.save();
      updates.push(setting);
    }
  }

  return getAllSettings();
};

/**
 * Update single setting
 * @param {string} key - Setting key
 * @param {any} value - Setting value
 * @param {string} type - Setting type (optional)
 * @param {string} group - Setting group (optional)
 * @returns {Promise<Object>} - Updated setting
 */
const updateSetting = async (key, value, type, group) => {
  return Setting.setByKey(key, value, type, group);
};

/**
 * Get public settings (non-sensitive settings for frontend)
 * @returns {Promise<Object>} - Public settings
 */
const getPublicSettings = async () => {
  const settings = await Setting.findAll({
    where: {
      setting_group: ['general', 'contact', 'social', 'footer', 'seo'],
    },
  });

  const result = {};
  settings.forEach((setting) => {
    result[setting.setting_key] = setting.getTypedValue();
  });

  return result;
};

module.exports = {
  getAllSettings,
  getSettingsFlat,
  getSettingsByGroup,
  getSettingByKey,
  updateSettings,
  updateSetting,
  getPublicSettings,
};
