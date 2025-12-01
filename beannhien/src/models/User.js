const { DataTypes } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize) => {
  const User = sequelize.define(
    'User',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
        validate: {
          isEmail: true,
        },
      },
      password: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      full_name: {
        type: DataTypes.STRING(255),
        allowNull: false,
      },
      avatar: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },
      role: {
        type: DataTypes.ENUM('super_admin', 'admin', 'editor'),
        defaultValue: 'admin',
        comment: 'Legacy role field, use role_id instead',
      },
      role_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'roles',
          key: 'id',
        },
        onDelete: 'SET NULL',
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      login_attempts: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      locked_until: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      last_login: {
        type: DataTypes.DATE,
        allowNull: true,
      },
      reset_token: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      reset_token_expires: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'users',
      timestamps: true,
      underscored: true,
      indexes: [{ fields: ['email'] }, { fields: ['is_active'] }],
      hooks: {
        beforeCreate: async (user) => {
          if (user.password) {
            user.password = await bcrypt.hash(user.password, 10);
          }
        },
        beforeUpdate: async (user) => {
          if (user.changed('password')) {
            user.password = await bcrypt.hash(user.password, 10);
          }
        },
      },
    }
  );

  // Instance method to verify password
  User.prototype.verifyPassword = async function (password) {
    return bcrypt.compare(password, this.password);
  };

  // Instance method to check if account is locked
  User.prototype.isLocked = function () {
    if (!this.locked_until) return false;
    return new Date() < new Date(this.locked_until);
  };

  // Instance method to increment login attempts
  User.prototype.incrementLoginAttempts = async function () {
    const updates = { login_attempts: this.login_attempts + 1 };
    
    // Lock account after 5 failed attempts for 15 minutes
    if (this.login_attempts + 1 >= 5) {
      updates.locked_until = new Date(Date.now() + 15 * 60 * 1000);
    }
    
    await this.update(updates);
  };

  // Instance method to reset login attempts
  User.prototype.resetLoginAttempts = async function () {
    await this.update({
      login_attempts: 0,
      locked_until: null,
      last_login: new Date(),
    });
  };

  // Hide password in JSON output
  User.prototype.toJSON = function () {
    const values = { ...this.get() };
    delete values.password;
    return values;
  };

  // Association setup
  User.associate = (models) => {
    // User belongs to Role
    User.belongsTo(models.Role, {
      foreignKey: 'role_id',
      as: 'roleData',
    });
  };

  return User;
};
