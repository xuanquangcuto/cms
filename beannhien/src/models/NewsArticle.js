const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const NewsArticle = sequelize.define(
    'NewsArticle',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      slug: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
      },
      excerpt: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      content: {
        type: DataTypes.TEXT('long'),
        allowNull: true,
      },
      featured_image_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'media',
          key: 'id',
        },
      },
      category_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'news_categories',
          key: 'id',
        },
      },
      author_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      status: {
        type: DataTypes.ENUM('draft', 'published', 'scheduled'),
        defaultValue: 'draft',
      },
      publish_date: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      view_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      seo_meta: {
        type: DataTypes.JSON,
        allowNull: true,
      },
    },
    {
      tableName: 'news_articles',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['slug'] },
        { fields: ['status'] },
        { fields: ['publish_date'] },
        { fields: ['category_id'] },
      ],
    }
  );

  // Association setup
  NewsArticle.associate = (models) => {
    NewsArticle.belongsTo(models.Media, {
      foreignKey: 'featured_image_id',
      as: 'featuredImage',
    });
    NewsArticle.belongsTo(models.NewsCategory, {
      foreignKey: 'category_id',
      as: 'category',
    });
    NewsArticle.belongsTo(models.User, {
      foreignKey: 'author_id',
      as: 'author',
    });
    NewsArticle.belongsToMany(models.NewsTag, {
      through: 'news_article_tags',
      foreignKey: 'article_id',
      otherKey: 'tag_id',
      as: 'tags',
    });
  };

  return NewsArticle;
};
