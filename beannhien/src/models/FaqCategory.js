const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const FaqCategory = sequelize.define(
    'FaqCategory',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      slug: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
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
      tableName: 'faq_categories',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['slug'] },
        { fields: ['is_active'] },
        { fields: ['display_order'] },
      ],
    }
  );

  // Association setup
  FaqCategory.associate = (models) => {
    FaqCategory.hasMany(models.FaqItem, {
      foreignKey: 'category_id',
      as: 'items',
    });
  };

  return FaqCategory;
};
