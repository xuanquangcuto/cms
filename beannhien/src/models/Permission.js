const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Permission = sequelize.define(
    'Permission',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
        comment: 'Permission identifier (e.g., users.create)',
      },
      display_name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        comment: 'Human readable name',
      },
      description: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      module: {
        type: DataTypes.STRING(50),
        allowNull: false,
        comment: 'Module this permission belongs to (e.g., users, news, products)',
      },
      action: {
        type: DataTypes.STRING(50),
        allowNull: false,
        comment: 'Action type (create, read, update, delete, manage)',
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
    },
    {
      tableName: 'permissions',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['name'] },
        { fields: ['module'] },
        { fields: ['action'] },
        { fields: ['is_active'] },
        { fields: ['module', 'action'] },
      ],
    }
  );

  // Association setup
  Permission.associate = (models) => {
    // Permission belongs to many Roles through RolePermission
    Permission.belongsToMany(models.Role, {
      through: 'role_permissions',
      foreignKey: 'permission_id',
      otherKey: 'role_id',
      as: 'roles',
    });
  };

  return Permission;
};
