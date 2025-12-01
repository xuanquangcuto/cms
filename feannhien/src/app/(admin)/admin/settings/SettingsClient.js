'use client';

import { useState, useEffect } from 'react';
import Card, { CardBody, CardHeader } from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import { Save, Building2, Mail, Phone, Globe, Facebook, MapPin, Upload, Image } from 'lucide-react';
import { settingsAPI, mediaAPI } from '@/lib/api';
import toast from 'react-hot-toast';
import Modal from '@/components/ui/Modal';

const settingGroups = [
  {
    key: 'general',
    title: 'Thông tin chung',
    icon: Building2,
    fields: [
      { key: 'site_name', label: 'Tên website', type: 'text' },
      { key: 'site_description', label: 'Mô tả website', type: 'textarea' },
      { key: 'site_logo', label: 'Logo website', type: 'image' },
      { key: 'site_favicon', label: 'Favicon', type: 'image' },
      { key: 'seo_default_keywords', label: 'Keywords SEO', type: 'text' },
    ],
  },
  {
    key: 'contact',
    title: 'Thông tin liên hệ',
    icon: Phone,
    fields: [
      { key: 'contact_address', label: 'Địa chỉ', type: 'text' },
      { key: 'contact_phone', label: 'Số điện thoại', type: 'text' },
      { key: 'contact_email', label: 'Email', type: 'text' },
      { key: 'working_hours', label: 'Giờ làm việc', type: 'textarea' },
      { key: 'map_coordinates', label: 'Tọa độ bản đồ', type: 'textarea' },
    ],
  },
  {
    key: 'social',
    title: 'Mạng xã hội',
    icon: Facebook,
    fields: [
      { key: 'social_facebook', label: 'Facebook URL', type: 'text' },
      { key: 'social_youtube', label: 'YouTube URL', type: 'text' },
      { key: 'social_instagram', label: 'Instagram URL', type: 'text' },
      { key: 'social_linkedin', label: 'LinkedIn URL', type: 'text' },
    ],
  },
  {
    key: 'seo',
    title: 'SEO',
    icon: Globe,
    fields: [
      { key: 'seo_default_title', label: 'Tiêu đề SEO mặc định', type: 'text' },
      { key: 'seo_default_description', label: 'Mô tả SEO mặc định', type: 'textarea' },
      { key: 'seo_default_keywords', label: 'Keywords SEO mặc định', type: 'text' },
    ],
  },
  {
    key: 'footer',
    title: 'Footer',
    icon: MapPin,
    fields: [
      { key: 'footer_copyright', label: 'Bản quyền', type: 'text' },
    ],
  },
];

export default function SettingsClient({ initialSettings, error }) {
  const [loading, setLoading] = useState(!initialSettings || Object.keys(initialSettings).length === 0);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState(initialSettings);
  const [originalSettings, setOriginalSettings] = useState(initialSettings);
  const [activeGroup, setActiveGroup] = useState('general');
  const [mediaModal, setMediaModal] = useState({ open: false, fieldKey: null });
  const [mediaList, setMediaList] = useState([]);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    // Only fetch if no initial settings provided (fallback for client-side)
    if (!initialSettings || Object.keys(initialSettings).length === 0) {
      fetchSettings();
    }
  }, [initialSettings]);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const response = await settingsAPI.getAll();
      
      const settingsData = response.data.data || {};
      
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
      setSettings(settingsObj);
      setOriginalSettings(settingsObj);
    } catch (error) {
      console.error('Settings fetch error:', error);
      toast.error('Không thể tải cài đặt: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  // Show error if initial fetch failed
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  const handleChange = (key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const fetchMedia = async () => {
    try {
      setLoadingMedia(true);
      const response = await mediaAPI.getList({ limit: 50 });
      const mediaData = response.data.data || [];
      // Filter only images
      const images = mediaData.filter(media => 
        media.mime_type && media.mime_type.startsWith('image/')
      );
      setMediaList(images);
    } catch (error) {
      console.error('Media fetch error:', error);
      toast.error('Không thể tải thư viện ảnh');
    } finally {
      setLoadingMedia(false);
    }
  };

  const handleOpenMediaModal = (fieldKey) => {
    setMediaModal({ open: true, fieldKey });
    fetchMedia();
  };

  const handleSelectMedia = (media) => {
    const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
    const imageUrl = media.url || media.path;
    const fullUrl = imageUrl.startsWith('http') 
      ? imageUrl 
      : `${API_URL}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
    
    handleChange(mediaModal.fieldKey, fullUrl);
    setMediaModal({ open: false, fieldKey: null });
  };

  const handleUploadMedia = async (file) => {
    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const response = await mediaAPI.upload(formData);
      const newMedia = response.data.data;
      setMediaList((prev) => [newMedia, ...prev]);
      toast.success('Upload thành công');
      
      // Auto select uploaded image
      handleSelectMedia(newMedia);
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Upload thất bại: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Save only changed settings
      const updates = [];
      settingGroups.forEach(group => {
        group.fields.forEach(field => {
          const currentValue = settings[field.key];
          const originalValue = originalSettings[field.key];
          
          if (currentValue !== originalValue) {
            updates.push({
              setting_key: field.key,
              setting_value: currentValue || '',
            });
          }
        });
      });

      if (updates.length === 0) {
        toast.info('Không có thay đổi nào để lưu');
        setSaving(false);
        return;
      }

      // Convert array to object format expected by backend
      const settingsObject = {};
      updates.forEach(update => {
        let value = update.setting_value;
        
        // Try to parse JSON strings back to objects for certain fields
        if (typeof value === 'string' && (
          update.setting_key === 'working_hours' || 
          update.setting_key === 'map_coordinates'
        )) {
          try {
            value = JSON.parse(value);
          } catch (e) {
            // Keep as string if not valid JSON
          }
        }
        
        settingsObject[update.setting_key] = value;
      });
      
      const response = await settingsAPI.update(settingsObject);
      
      toast.success('Lưu cài đặt thành công');
      
      // Update original settings to reflect saved state
      setOriginalSettings(settings);
    } catch (error) {
      console.error('Save settings error:', error);
      toast.error('Có lỗi xảy ra: ' + (error.response?.data?.message || error.message));
    } finally {
      setSaving(false);
    }
  };

  const currentGroup = settingGroups.find((group) => group.key === activeGroup);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error && !initialSettings) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={() => window.location.reload()}>
            Thử lại
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Cài đặt hệ thống</h1>
          <p className="text-gray-500">Quản lý các cài đặt chung của website</p>
        </div>
        <Button onClick={handleSave} loading={saving}>
          <Save className="w-4 h-4" />
          Lưu thay đổi
        </Button>
      </div>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="lg:col-span-1">
          <Card>
            <CardBody className="p-0">
              <nav className="space-y-1">
                {settingGroups.map((group) => {
                  const Icon = group.icon;
                  return (
                    <button
                      key={group.key}
                      onClick={() => setActiveGroup(group.key)}
                      className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                        activeGroup === group.key
                          ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon className="w-5 h-5" />
                      {group.title}
                    </button>
                  );
                })}
              </nav>
            </CardBody>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <h2 className="font-semibold">{currentGroup.title}</h2>
            </CardHeader>
            <CardBody className="space-y-4">
              {currentGroup.fields.map((field) => (
                <div key={field.key}>
                  {field.type === 'textarea' ? (
                    <Textarea
                      label={field.label}
                      value={settings[field.key] || ''}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                      rows={3}
                    />
                  ) : field.type === 'image' ? (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {field.label}
                      </label>
                      <div className="space-y-3">
                        {settings[field.key] && (
                          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <img 
                              src={settings[field.key]} 
                              alt={field.label}
                              className="w-16 h-16 object-cover rounded"
                            />
                            <div className="flex-1">
                              <p className="text-sm text-gray-600 truncate">
                                {settings[field.key]}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleChange(field.key, '')}
                              className="text-red-500 hover:text-red-700 text-sm px-2 py-1 rounded"
                            >
                              Xóa
                            </button>
                          </div>
                        )}
                        
                        <div className="flex gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => handleOpenMediaModal(field.key)}
                            className="flex-1"
                          >
                            <Image className="w-4 h-4" />
                            Chọn từ thư viện
                          </Button>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                setMediaModal({ open: true, fieldKey: field.key });
                                handleUploadMedia(file);
                              }
                            }}
                            className="hidden"
                            id={`upload-${field.key}`}
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => document.getElementById(`upload-${field.key}`).click()}
                            loading={uploading}
                            className="flex-1"
                          >
                            <Upload className="w-4 h-4" />
                            Upload ảnh
                          </Button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <Input
                      label={field.label}
                      value={settings[field.key] || ''}
                      onChange={(e) => handleChange(field.key, e.target.value)}
                    />
                  )}
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Media Modal */}
      <Modal
        isOpen={mediaModal.open}
        onClose={() => setMediaModal({ open: false, fieldKey: null })}
        title="Chọn ảnh từ thư viện"
        size="lg"
      >
        <div className="space-y-4">
          {loadingMedia ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-4 gap-4 max-h-96 overflow-y-auto">
              {mediaList.map((media) => (
                <div
                  key={media.id}
                  className="relative group cursor-pointer border-2 border-transparent hover:border-blue-500 rounded-lg overflow-hidden bg-white"
                  style={{ minHeight: '96px', backgroundColor: 'white' }}
                  onClick={() => handleSelectMedia(media)}
                >
                  <img
                    src={(() => {
                      const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
                      // Use original path directly instead of thumbnail for now
                      const imagePath = media.path;
                      // Ensure proper URL construction with slash
                      const finalUrl = imagePath.startsWith('http') 
                        ? imagePath 
                        : `${API_URL}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
                      return finalUrl;
                    })()}
                    alt={media.alt_text || media.filename}
                    className="w-full h-24 object-contain bg-gray-100 rounded"
                    style={{ 
                      minHeight: '96px', 
                      maxHeight: '96px', 
                      backgroundColor: '#f3f4f6 !important',
                      background: 'none !important'
                    }}
                    onLoad={(e) => {
                      e.target.style.backgroundColor = 'transparent';
                    }}
                    onError={(e) => {
                      e.target.style.backgroundColor = '#ef4444';
                      e.target.style.color = 'white';
                      e.target.alt = 'Failed to load';
                    }}
                  />
                  <div className="absolute inset-0 bg-blue-500/0 group-hover:bg-blue-500/20 transition-all duration-200 flex items-center justify-center">
                    <div className="text-blue-600 opacity-0 group-hover:opacity-100 text-sm font-medium bg-white px-2 py-1 rounded shadow-sm">
                      Chọn
                    </div>
                  </div>
                </div>
              ))}
              {mediaList.length === 0 && (
                <div className="col-span-4 text-center py-8 text-gray-500">
                  Chưa có ảnh nào trong thư viện
                </div>
              )}
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
