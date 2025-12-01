const settingService = require('../../services/settingService');
const cacheService = require('../../services/cacheService');
const { successResponse, errorResponse } = require('../../utils/responseFormatter');

/**
 * Get public settings
 * GET /api/settings
 */
const getPublicSettings = async (req, res) => {
  try {
    // Try to get from cache first
    const cachedSettings = await cacheService.getSettings();
    
    if (cachedSettings) {
      return successResponse(res, cachedSettings, 'Settings retrieved successfully');
    }

    // Get from database
    const settings = await settingService.getPublicSettings();

    // Cache the settings
    await cacheService.setSettings(settings);

    return successResponse(res, settings, 'Settings retrieved successfully');
  } catch (error) {
    console.error('Get public settings error:', error);
    return errorResponse(res, 500, 'INTERNAL_ERROR', 'Failed to retrieve settings');
  }
};

module.exports = {
  getPublicSettings,
};
