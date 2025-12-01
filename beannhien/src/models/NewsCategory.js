const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const NewsCategory = sequelize.define(
    'NewsCategory',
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
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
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
      tableName: 'news_categories',
      timestamps: true,
      underscored: true,
      indexes: [{ fields: ['slug'] }, { fields: ['is_active'] }],
    }
  );

  // Association setup
  NewsCategory.associate = (models) => {
    NewsCategory.hasMany(models.NewsArticle, {
      foreignKey: 'category_id',
      as: 'articles',
    });
  };

  return NewsCategory;
};
