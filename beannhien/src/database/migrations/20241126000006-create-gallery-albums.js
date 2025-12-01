'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('gallery_albums', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      slug: {
        type: Sequelize.STRING(255),
        allowNull: false,
        unique: true,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      cover_image_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'media',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      display_order: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      is_published: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('gallery_albums', ['slug']);
    await queryInterface.addIndex('gallery_albums', ['is_published']);
    await queryInterface.addIndex('gallery_albums', ['display_order']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('gallery_albums');
  },
};
