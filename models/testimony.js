'use strict';
const { Model, UUIDV4 } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Testimony extends Model {
    static associate(models) {
      Testimony.belongsTo(models.User, {
        foreignKey: 'userId',
        as: 'user'
      });
      Testimony.belongsTo(models.Category, {
        foreignKey: 'categoryId',
        as: 'category'
      });
    }
  }

  Testimony.init({
    id: {
      type: DataTypes.UUID,
      defaultValue: UUIDV4,
      primaryKey: true,
      allowNull: false
    },
    title: {
      type: DataTypes.STRING,
      allowNull: false,
      validate: {
        len: [10, 150]
      }
    },
    type: {
      type: DataTypes.ENUM('written', 'video'),
      allowNull: false
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: true, // Only required for written testimonies
      validate: {
        customValidator(value) {
          if (this.type === 'written' && (!value || value.length < 50)) {
            throw new Error('Written testimony content must be at least 50 characters');
          }
        }
      }
    },
    videoUrl: {
      type: DataTypes.STRING,
      allowNull: true, // Only required for video testimonies
      validate: {
        customValidator(value) {
          if (this.type === 'video' && !value) {
            throw new Error('Video URL is required for video testimonies');
          }
          if (value && !isValidUrl(value)) {
            throw new Error('Please provide a valid video URL');
          }
        }
      }
    },
    thumbnailUrl: {
      type: DataTypes.STRING,
      allowNull: true
    },
    userId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    categoryId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: {
        model: 'Categories',
        key: 'id'
      }
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      defaultValue: 'pending',
      allowNull: false
    },
    rejectionReason: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    approvedBy: {
      type: DataTypes.UUID,
      allowNull: true,
      references: {
        model: 'Users',
        key: 'id'
      }
    },
    approvedAt: {
      type: DataTypes.DATE,
      allowNull: true
    },
    isFeatured: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    viewCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0
    },
    tags: {
      type: DataTypes.JSON,
      allowNull: true,
      validate: {
        isArray(value) {
          if (value && !Array.isArray(value)) {
            throw new Error('Tags must be an array');
          }
          if (value && value.length > 10) {
            throw new Error('Maximum 10 tags allowed');
          }
        }
      }
    },
    location: {
      type: DataTypes.STRING,
      allowNull: true,
      validate: {
        len: [0, 100]
      }
    },
    dateOfExperience: {
      type: DataTypes.DATEONLY,
      allowNull: true,
      validate: {
        isDate: true,
        isNotFuture(value) {
          if (value && new Date(value) > new Date()) {
            throw new Error('Date of experience cannot be in the future');
          }
        }
      }
    },
    isAnonymous: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    allowComments: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },
    meta: {
      type: DataTypes.JSON,
      allowNull: true,
      comment: 'Additional metadata like video duration, reading time, etc.'
    }
  }, {
    sequelize,
    modelName: 'Testimony',
    indexes: [
      { fields: ['userId'] },
      { fields: ['categoryId'] },
      { fields: ['status'] },
      { fields: ['type'] },
      { fields: ['isFeatured'] },
      { fields: ['createdAt'] }
    ]
  });

  return Testimony;
};

// Helper function to validate URLs
function isValidUrl(string) {
  try {
    const url = new URL(string);
    return ['http:', 'https:'].includes(url.protocol);
  } catch (_) {
    return false;
  }
}