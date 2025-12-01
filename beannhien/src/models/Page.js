const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Page = sequelize.define(
    'Page',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      slug: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
      title: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      content: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      seo_meta: {
        type: DataTypes.JSON,
        allowNull: true,
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      sort_order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: 'Order for sorting pages',
      },
    },
    {
      tableName: 'pages',
      timestamps: true,
      underscored: true,
      indexes: [{ fields: ['slug'] }, { fields: ['is_active'] }],
    }
  );

  // Association setup
  Page.associate = (models) => {
    Page.hasMany(models.PageRevision, {
      foreignKey: 'page_id',
      as: 'revisions',
    });
  };

  return Page;
};
