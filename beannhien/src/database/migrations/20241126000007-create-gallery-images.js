'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('gallery_images', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      album_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'gallery_albums',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      media_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'media',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      caption: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      display_order: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      created_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('gallery_images', ['album_id']);
    await queryInterface.addIndex('gallery_images', ['display_order']);
    await queryInterface.addIndex('gallery_images', ['album_id', 'media_id'], {
      unique: true,
      name: 'unique_album_media',
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('gallery_images');
  },
};
