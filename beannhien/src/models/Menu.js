const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Menu = sequelize.define('Menu', {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      comment: 'Menu name for admin reference'
    },
    location: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
      comment: 'Menu location: header, footer, sidebar, etc.'
    },
    status: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    tableName: 'menus',
    timestamps: true,
    underscored: true
  });

  Menu.associate = (models) => {
    Menu.hasMany(models.MenuItem, { as: 'items', foreignKey: 'menu_id' });
  };

  return Menu;
};
