'use server';

import { settingsAPI } from '@/lib/api';
import { revalidatePath } from 'next/cache';

export async function updateSettingsAction(formData) {
  try {
    const settingsObject = {};
    
    // Extract form data
    for (const [key, value] of formData.entries()) {
      if (key.startsWith('setting_')) {
        const settingKey = key.replace('setting_', '');
        let settingValue = value;
        
        // Try to parse JSON strings back to objects for certain fields
        if (typeof settingValue === 'string' && (
          settingKey === 'working_hours' || 
          settingKey === 'map_coordinates'
        )) {
          try {
            settingValue = JSON.parse(settingValue);
          } catch (e) {
            // Keep as string if not valid JSON
          }
        }
        
        settingsObject[settingKey] = settingValue;
      }
    }
    
    const response = await settingsAPI.update(settingsObject);
    
    // Revalidate the settings page to show updated data
    revalidatePath('/admin/settings');
    
    return { success: true, message: 'Lưu cài đặt thành công' };
  } catch (error) {
    return { 
      success: false, 
      message: error.response?.data?.message || error.message || 'Có lỗi xảy ra' 
    };
  }
}
