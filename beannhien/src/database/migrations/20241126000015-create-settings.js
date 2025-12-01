'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('settings', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      setting_key: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },
      setting_value: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      setting_group: {
        type: Sequelize.STRING(50),
        defaultValue: 'general',
      },
      setting_type: {
        type: Sequelize.ENUM('string', 'number', 'boolean', 'json', 'image'),
        defaultValue: 'string',
      },
      updated_at: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    await queryInterface.addIndex('settings', ['setting_key']);
    await queryInterface.addIndex('settings', ['setting_group']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('settings');
  },
};
