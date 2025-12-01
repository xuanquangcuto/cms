const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Product = sequelize.define(
    'Product',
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
      sku: {
        type: DataTypes.STRING(100),
        allowNull: true,
        unique: true,
      },
      short_description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      description: {
        type: DataTypes.TEXT('long'),
        allowNull: true,
      },
      price: {
        type: DataTypes.DECIMAL(15, 2),
        allowNull: true,
      },
      sale_price: {
        type: DataTypes.DECIMAL(15, 2),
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
      gallery_images: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: 'Array of media IDs for product gallery',
      },
      category_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'product_categories',
          key: 'id',
        },
      },
      status: {
        type: DataTypes.ENUM('draft', 'published', 'archived'),
        defaultValue: 'draft',
      },
      is_featured: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      display_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      view_count: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      specifications: {
        type: DataTypes.JSON,
        allowNull: true,
        comment: 'Product specifications as key-value pairs',
      },
      seo_meta: {
        type: DataTypes.JSON,
        allowNull: true,
      },
    },
    {
      tableName: 'products',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['slug'] },
        { fields: ['sku'] },
        { fields: ['status'] },
        { fields: ['category_id'] },
        { fields: ['is_featured'] },
      ],
    }
  );

  // Association setup
  Product.associate = (models) => {
    Product.belongsTo(models.Media, {
      foreignKey: 'featured_image_id',
      as: 'featuredImage',
    });
    Product.belongsTo(models.ProductCategory, {
      foreignKey: 'category_id',
      as: 'category',
    });
  };

  return Product;
};
