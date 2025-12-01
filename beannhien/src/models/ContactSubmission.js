const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  const ContactSubmission = sequelize.define(
    'ContactSubmission',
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
      email: {
        type: DataTypes.STRING(255),
        allowNull: false,
        validate: {
          isEmail: true,
        },
      },
      phone: {
        type: DataTypes.STRING(50),
        allowNull: true,
      },
      subject: {
        type: DataTypes.STRING(255),
        allowNull: true,
      },
      message: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
      ip_address: {
        type: DataTypes.STRING(45),
        allowNull: true,
      },
      is_read: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      read_at: {
        type: DataTypes.DATE,
        allowNull: true,
      },
    },
    {
      tableName: 'contact_submissions',
      timestamps: true,
      underscored: true,
      updatedAt: false,
      indexes: [
        { fields: ['is_read'] },
        { fields: ['created_at'] },
        { fields: ['ip_address'] },
      ],
    }
  );

  // Instance method to mark as read
  ContactSubmission.prototype.markAsRead = async function () {
    await this.update({
      is_read: true,
      read_at: new Date(),
    });
  };

  return ContactSubmission;
};
