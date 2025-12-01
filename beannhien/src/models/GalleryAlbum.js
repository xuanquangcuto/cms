const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const GalleryAlbum = sequelize.define(
    'GalleryAlbum',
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
      cover_image_id: {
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
      is_published: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
    },
    {
      tableName: 'gallery_albums',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['slug'] },
        { fields: ['is_published'] },
        { fields: ['display_order'] },
      ],
    }
  );

  // Association setup
  GalleryAlbum.associate = (models) => {
    GalleryAlbum.belongsTo(models.Media, {
      foreignKey: 'cover_image_id',
      as: 'coverImage',
    });
    GalleryAlbum.hasMany(models.GalleryImage, {
      foreignKey: 'album_id',
      as: 'images',
    });
  };

  return GalleryAlbum;
};
