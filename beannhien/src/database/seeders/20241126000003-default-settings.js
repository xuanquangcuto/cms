'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    
    await queryInterface.bulkInsert('settings', [
      // General settings
      {
        setting_key: 'site_name',
        setting_value: 'Company Name',
        setting_group: 'general',
        setting_type: 'string',
        updated_at: now,
      },
      {
        setting_key: 'site_description',
        setting_value: 'Company Description',
        setting_group: 'general',
        setting_type: 'string',
        updated_at: now,
      },
      {
        setting_key: 'site_logo',
        setting_value: null,
        setting_group: 'general',
        setting_type: 'image',
        updated_at: now,
      },
      {
        setting_key: 'site_favicon',
        setting_value: null,
        setting_group: 'general',
        setting_type: 'image',
        updated_at: now,
      },
      // Contact settings
      {
        setting_key: 'contact_email',
        setting_value: 'contact@company.com',
        setting_group: 'contact',
        setting_type: 'string',
        updated_at: now,
      },
      {
        setting_key: 'contact_phone',
        setting_value: '',
        setting_group: 'contact',
        setting_type: 'string',
        updated_at: now,
      },
      {
        setting_key: 'contact_address',
        setting_value: '',
        setting_group: 'contact',
        setting_type: 'string',
        updated_at: now,
      },
      {
        setting_key: 'map_coordinates',
        setting_value: JSON.stringify({ lat: 0, lng: 0 }),
        setting_group: 'contact',
        setting_type: 'json',
        updated_at: now,
      },
      {
        setting_key: 'working_hours',
        setting_value: JSON.stringify({
          mon_fri: '8:00 - 17:00',
          sat: '8:00 - 12:00',
          sun: 'Closed',
        }),
        setting_group: 'contact',
        setting_type: 'json',
        updated_at: now,
      },
      // Social settings
      {
        setting_key: 'social_facebook',
        setting_value: '',
        setting_group: 'social',
        setting_type: 'string',
        updated_at: now,
      },
      {
        setting_key: 'social_instagram',
        setting_value: '',
        setting_group: 'social',
        setting_type: 'string',
        updated_at: now,
      },
      {
        setting_key: 'social_youtube',
        setting_value: '',
        setting_group: 'social',
        setting_type: 'string',
        updated_at: now,
      },
      {
        setting_key: 'social_linkedin',
        setting_value: '',
        setting_group: 'social',
        setting_type: 'string',
        updated_at: now,
      },
      // Footer settings
      {
        setting_key: 'footer_copyright',
        setting_value: '© 2024 Company Name. All rights reserved.',
        setting_group: 'footer',
        setting_type: 'string',
        updated_at: now,
      },
      // SEO settings
      {
        setting_key: 'seo_default_title',
        setting_value: 'Company Name',
        setting_group: 'seo',
        setting_type: 'string',
        updated_at: now,
      },
      {
        setting_key: 'seo_default_description',
        setting_value: '',
        setting_group: 'seo',
        setting_type: 'string',
        updated_at: now,
      },
      {
        setting_key: 'seo_default_keywords',
        setting_value: '',
        setting_group: 'seo',
        setting_type: 'string',
        updated_at: now,
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('settings', {
      setting_key: [
        'site_name',
        'site_description',
        'site_logo',
        'site_favicon',
        'contact_email',
        'contact_phone',
        'contact_address',
        'map_coordinates',
        'working_hours',
        'social_facebook',
        'social_instagram',
        'social_youtube',
        'social_linkedin',
        'footer_copyright',
        'seo_default_title',
        'seo_default_description',
        'seo_default_keywords',
      ],
    });
  },
};
