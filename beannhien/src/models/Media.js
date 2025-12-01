const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Media = sequelize.define(
    'Media',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      filename: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      original_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      mime_type: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      file_size: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      path: {
        type: DataTypes.STRING(500),
        allowNull: false,
      },
      thumbnail_small: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      thumbnail_medium: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      thumbnail_large: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      alt_text: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      width: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      height: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      uploaded_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
      },
    },
    {
      tableName: 'media',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['filename'] },
        { fields: ['mime_type'] },
        { fields: ['created_at'] },
      ],
    }
  );

  // Virtual field for full URL
  Media.prototype.getFullUrl = function (baseUrl = '') {
    return baseUrl ? `${baseUrl}/${this.path}` : `/${this.path}`;
  };

  // Virtual fields for thumbnail URLs
  Media.prototype.getThumbnailUrls = function (baseUrl = '') {
    const prefix = baseUrl ? `${baseUrl}/` : '/';
    return {
      small: this.thumbnail_small ? `${prefix}${this.thumbnail_small}` : null,
      medium: this.thumbnail_medium ? `${prefix}${this.thumbnail_medium}` : null,
      large: this.thumbnail_large ? `${prefix}${this.thumbnail_large}` : null,
    };
  };

  // Custom toJSON to include URLs
  Media.prototype.toJSON = function () {
    const values = { ...this.get() };
    values.url = this.getFullUrl();
    values.thumbnails = this.getThumbnailUrls();
    return values;
  };

  // Association setup
  Media.associate = (models) => {
    Media.belongsTo(models.User, {
      foreignKey: 'uploaded_by',
      as: 'uploader',
    });
  };

  return Media;
};
