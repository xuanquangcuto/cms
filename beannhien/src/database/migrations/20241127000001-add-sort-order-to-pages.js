'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('pages', 'sort_order', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
      comment: 'Order for sorting pages'
    });

    // Set initial sort_order based on current created_at
    await queryInterface.sequelize.query(`
      UPDATE pages 
      SET sort_order = (
        SELECT ROW_NUMBER() OVER (ORDER BY created_at ASC) 
        FROM (SELECT id, created_at FROM pages) AS p 
        WHERE p.id = pages.id
      )
    `);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('pages', 'sort_order');
  }
};
