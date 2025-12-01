const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const PageRevision = sequelize.define(
    'PageRevision',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      page_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'pages',
          key: 'id',
        },
      },
      content: {
        type: DataTypes.JSON,
        allowNull: false,
      },
      created_by: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'users',
          key: 'id',
        },
      },
      change_note: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
    },
    {
      tableName: 'page_revisions',
      timestamps: true,
      underscored: true,
      updatedAt: false, // Only track creation time for revisions
      indexes: [{ fields: ['page_id'] }, { fields: ['created_at'] }],
    }
  );

  // Association setup
  PageRevision.associate = (models) => {
    PageRevision.belongsTo(models.Page, {
      foreignKey: 'page_id',
      as: 'page',
    });
    PageRevision.belongsTo(models.User, {
      foreignKey: 'created_by',
      as: 'creator',
    });
  };

  return PageRevision;
};
