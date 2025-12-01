'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    await queryInterface.bulkInsert('pages', [
      {
        slug: 'home',
        title: 'Trang chủ',
        content: JSON.stringify({
          hero: {
            title: '',
            subtitle: '',
            image: null,
          },
          featured_services: [],
          testimonials: [],
          partners: [],
        }),
        seo_meta: JSON.stringify({
          title: 'Trang chủ',
          description: '',
          keywords: '',
        }),
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        slug: 'about',
        title: 'Giới thiệu',
        content: JSON.stringify({
          history: '',
          mission: '',
          vision: '',
          values: [],
          team: [],
        }),
        seo_meta: JSON.stringify({
          title: 'Giới thiệu',
          description: '',
          keywords: '',
        }),
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        slug: 'contact',
        title: 'Liên hệ',
        content: JSON.stringify({
          intro_text: '',
          map_embed: '',
        }),
        seo_meta: JSON.stringify({
          title: 'Liên hệ',
          description: '',
          keywords: '',
        }),
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('pages', {
      slug: ['home', 'about', 'contact'],
    });
  },
};
