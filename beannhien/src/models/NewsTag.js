const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const NewsTag = sequelize.define(
    'NewsTag',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      slug: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
    },
    {
      tableName: 'news_tags',
      timestamps: true,
      underscored: true,
      updatedAt: false,
      indexes: [{ fields: ['slug'] }],
    }
  );

  // Association setup
  NewsTag.associate = (models) => {
    NewsTag.belongsToMany(models.NewsArticle, {
      through: 'news_article_tags',
      foreignKey: 'tag_id',
      otherKey: 'article_id',
      as: 'articles',
    });
  };

  return NewsTag;
};
