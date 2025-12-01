const settingService = require('../../services/settingService');
const cacheService = require('../../services/cacheService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Get all settings
 * GET /api/admin/settings
 */
const getAllSettings = async (req, res) => {
  try {
    const settings = await settingService.getAllSettings();
    return successResponse(res, settings, 'Settings retrieved successfully');
  } catch (error) {
    console.error('Get all settings error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve settings');
  }
};

/**
 * Get settings by group
 * GET /api/admin/settings/:group
 */
const getSettingsByGroup = async (req, res) => {
  try {
    const { group } = req.params;
    const settings = await settingService.getSettingsByGroup(group);
    return successResponse(res, settings, 'Settings retrieved successfully');
  } catch (error) {
    console.error('Get settings by group error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve settings');
  }
};

/**
 * Update settings
 * PUT /api/admin/settings
 */
const updateSettings = async (req, res) => {
  try {
    const settingsData = req.body;

    if (!settingsData || typeof settingsData !== 'object' || Object.keys(settingsData).length === 0) {
      return errorResponse(res, 400, 'VALIDATION_ERROR', 'Settings data is required');
    }

    const settings = await settingService.updateSettings(settingsData);

    // Invalidate settings cache
    await cacheService.invalidateSettings();

    return successResponse(res, settings, 'Settings updated successfully');
  } catch (error) {
    console.error('Update settings error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to update settings');
  }
};

module.exports = {
  getAllSettings,
  getSettingsByGroup,
  updateSettings,
};
