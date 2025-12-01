const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const GalleryImage = sequelize.define(
    'GalleryImage',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      album_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'gallery_albums',
          key: 'id',
        },
      },
      media_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'media',
          key: 'id',
        },
      },
      caption: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      display_order: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
    },
    {
      tableName: 'gallery_images',
      timestamps: true,
      underscored: true,
      updatedAt: false,
      indexes: [
        { fields: ['album_id'] },
        { fields: ['display_order'] },
        { unique: true, fields: ['album_id', 'media_id'] },
      ],
    }
  );

  // Association setup
  GalleryImage.associate = (models) => {
    GalleryImage.belongsTo(models.GalleryAlbum, {
      foreignKey: 'album_id',
      as: 'album',
    });
    GalleryImage.belongsTo(models.Media, {
      foreignKey: 'media_id',
      as: 'media',
    });
  };

  return GalleryImage;
};
