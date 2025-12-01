const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const Setting = sequelize.define(
    'Setting',
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      setting_key: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
      setting_value: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      setting_group: {
        type: DataTypes.STRING(50),
        defaultValue: 'general',
      },
      setting_type: {
        type: DataTypes.ENUM('string', 'number', 'boolean', 'json', 'image'),
        defaultValue: 'string',
      },
    },
    {
      tableName: 'settings',
      timestamps: true,
      underscored: true,
      createdAt: false,
      indexes: [{ fields: ['setting_key'] }, { fields: ['setting_group'] }],
    }
  );

  // Getter for typed value
  Setting.prototype.getTypedValue = function () {
    const value = this.setting_value;
    
    if (value === null || value === undefined) {
      return null;
    }

    switch (this.setting_type) {
      case 'number':
        return Number(value);
      case 'boolean':
        return value === 'true' || value === '1';
      case 'json':
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      case 'image':
      case 'string':
      default:
        return value;
    }
  };

  // Setter for typed value
  Setting.prototype.setTypedValue = function (value) {
    if (value === null || value === undefined) {
      this.setting_value = null;
      return;
    }

    switch (this.setting_type) {
      case 'number':
        this.setting_value = String(value);
        break;
      case 'boolean':
        this.setting_value = value ? 'true' : 'false';
        break;
      case 'json':
        this.setting_value = typeof value === 'string' ? value : JSON.stringify(value);
        break;
      case 'image':
      case 'string':
      default:
        this.setting_value = String(value);
    }
  };

  // Static method to get setting by key
  Setting.getByKey = async function (key) {
    const setting = await this.findOne({ where: { setting_key: key } });
    return setting ? setting.getTypedValue() : null;
  };

  // Static method to set setting by key
  Setting.setByKey = async function (key, value, type = 'string', group = 'general') {
    const [setting, created] = await this.findOrCreate({
      where: { setting_key: key },
      defaults: {
        setting_type: type,
        setting_group: group,
      },
    });

    setting.setTypedValue(value);
    await setting.save();
    return setting;
  };

  // Static method to get all settings by group
  Setting.getByGroup = async function (group) {
    const settings = await this.findAll({ where: { setting_group: group } });
    const result = {};
    settings.forEach((setting) => {
      result[setting.setting_key] = setting.getTypedValue();
    });
    return result;
  };

  // Custom toJSON to include typed value
  Setting.prototype.toJSON = function () {
    const values = { ...this.get() };
    values.value = this.getTypedValue();
    return values;
  };

  return Setting;
};
