const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const RolePermission = sequelize.define(
    'RolePermission',
    {
      role_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'roles',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
      permission_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: 'permissions',
          key: 'id',
        },
        onDelete: 'CASCADE',
      },
    },
    {
      tableName: 'role_permissions',
      timestamps: true,
      underscored: true,
      indexes: [
        { fields: ['role_id'] },
        { fields: ['permission_id'] },
        { 
          fields: ['role_id', 'permission_id'],
          unique: true,
          name: 'unique_role_permission'
        },
      ],
    }
  );

  // No associations needed as this is handled by belongsToMany

  return RolePermission;
};
