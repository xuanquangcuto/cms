const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ProductCategory = sequelize.define(
    'ProductCategory',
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
      featured_image_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'media',
          key: 'id',
        },
      },
      parent_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'product_categories',
          key: 'id',
        },
      },
      display_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      seo_meta: {
        type: DataTypes.JSON,
        allowNull: true,
      },
    },
    {
      tableName: 'product_categories',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['slug'] },
        { fields: ['is_active'] },
        { fields: ['parent_id'] },
      ],
    }
  );

  // Association setup
  ProductCategory.associate = (models) => {
    ProductCategory.hasMany(models.Product, {
      foreignKey: 'category_id',
      as: 'products',
    });
    ProductCategory.belongsTo(models.Media, {
      foreignKey: 'featured_image_id',
      as: 'featuredImage',
    });
    ProductCategory.belongsTo(models.ProductCategory, {
      foreignKey: 'parent_id',
      as: 'parent',
    });
    ProductCategory.hasMany(models.ProductCategory, {
      foreignKey: 'parent_id',
      as: 'children',
    });
  };

  return ProductCategory;
};
