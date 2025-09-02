'use strict';
const { Model, UUIDV4 } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Category extends Model {
    static associate(models) {
      Category.hasMany(models.Testimony, {
        foreignKey: 'categoryId',
        as: 'testimonies'
      });
    }
  }

  Category.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
      validate: {
        len: [2, 50]
      }
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
      validate: {
        len: [0, 250]
      }
    },
    iconUrl: {
      type: DataTypes.STRING,
      allowNull: true
    },
    color: {
      type: DataTypes.STRING,
      allowNull: true,
      defaultValue: '#amber-400',
      validate: {
        isColor(value) {
          if (value && !value.match(/^#[0-9A-F]{6}$/i) && !value.includes('-')) {
            throw new Error('Color must be a valid hex code or Tailwind color class');
          }
        }
      }
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    sortOrder: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    testimonyCount: {
      type: DataTypes.VIRTUAL,
      get() {
        return this.testimonies ? this.testimonies.length : 0;
      }
    }
  }, {
    sequelize,
    modelName: 'Category',
    indexes: [
      { fields: ['isActive'] },
      { fields: ['sortOrder'] },
      { fields: ['name'] }
    ]
  });

  return Category;
};