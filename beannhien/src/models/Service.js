const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Service = sequelize.define(
    'Service',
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
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      short_description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      icon: {
        type: DataTypes.STRING(100),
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
      tableName: 'services',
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
  Service.associate = (models) => {
    Service.belongsTo(models.Media, {
      foreignKey: 'featured_image_id',
      as: 'featuredImage',
    });
  };

  return Service;
};
