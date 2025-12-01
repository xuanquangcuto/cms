const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const FaqItem = sequelize.define(
    'FaqItem',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'faq_categories',
          key: 'id',
        },
      },
      question: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      answer: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      display_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      tableName: 'faq_items',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['category_id'] },
        { fields: ['is_active'] },
        { fields: ['display_order'] },
      ],
    }
  );

  // Association setup
  FaqItem.associate = (models) => {
    FaqItem.belongsTo(models.FaqCategory, {
      foreignKey: 'category_id',
      as: 'category',
    });
  };

  return FaqItem;
};
