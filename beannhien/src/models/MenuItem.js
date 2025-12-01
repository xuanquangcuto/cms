const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const MenuItem = sequelize.define('MenuItem', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    menu_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    parent_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      defaultValue: null,
      comment: 'Parent menu item for nested menus'
    },
    title: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    url: {
      type: DataTypes.STRING(255),
      allowNull: true,
      comment: 'URL for custom links'
    },
    type: {
      type: DataTypes.ENUM('page', 'category', 'custom', 'home'),
      defaultValue: 'custom',
      comment: 'Type of menu item'
    },
    reference_id: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: 'ID of referenced page/category'
    },
    target: {
      type: DataTypes.ENUM('_self', '_blank'),
      defaultValue: '_self'
    },
    icon: {
      type: DataTypes.STRING(50),
      allowNull: true,
      comment: 'Icon class name'
    },
    sort_order: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    status: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    tableName: 'menu_items',
    timestamps: true,
    underscored: true
  });

  MenuItem.associate = (models) => {
    MenuItem.belongsTo(models.Menu, { as: 'menu', foreignKey: 'menu_id' });
    // Self-referencing for nested menus
    MenuItem.hasMany(models.MenuItem, { as: 'children', foreignKey: 'parent_id' });
    MenuItem.belongsTo(models.MenuItem, { as: 'parent', foreignKey: 'parent_id' });
  };

  return MenuItem;
};
