import { serverAPI } from '@/lib/server-api';
import SettingsClient from './SettingsClient';

// Server Component - fetch data on server
export default async function SettingsServer() {
  let initialSettings = {};
  let error = null;

  try {
    // Fetch settings on server side with proper auth
    const response = await serverAPI.getSettings();
    const settingsData = response.data || {};
    
    // Flatten grouped settings to single object with values
    const settingsObj = {};
    Object.values(settingsData).forEach(group => {
      if (group && typeof group === 'object') {
        Object.entries(group).forEach(([key, settingData]) => {
          // Extract value from setting object
          if (settingData && typeof settingData === 'object') {
            let value = settingData.value ?? settingData.setting_value ?? '';
            // Convert objects to JSON string for display in textarea
            if (typeof value === 'object' && value !== null) {
              value = JSON.stringify(value, null, 2);
            }
            settingsObj[key] = value;
          } else {
            settingsObj[key] = settingData ?? '';
          }
        });
      }
    });
    
    initialSettings = settingsObj;
  } catch (err) {
    error = err.message || 'Không thể tải cài đặt';
  }

  return (
    <SettingsClient 
      initialSettings={initialSettings} 
      error={error}
    />
  );
}
