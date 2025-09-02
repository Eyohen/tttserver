'use strict';

const { v4: uuidv4 } = require('uuid');

module.exports = {
  async up(queryInterface, Sequelize) {
    const categories = [
      {
        id: uuidv4(),
        name: 'Healing',
        description: 'Stories of physical, emotional, and spiritual healing through Jesus',
        color: '#10b981',
        sortOrder: 1,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Salvation',
        description: 'Testimonies of coming to faith and accepting Jesus as Lord and Savior',
        color: '#f59e0b',
        sortOrder: 2,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Provision',
        description: 'Stories of God\'s faithfulness in providing for needs',
        color: '#3b82f6',
        sortOrder: 3,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Deliverance',
        description: 'Testimonies of freedom from bondage, addiction, and oppression',
        color: '#8b5cf6',
        sortOrder: 4,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Restoration',
        description: 'Stories of relationships, families, and lives being restored',
        color: '#ec4899',
        sortOrder: 5,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Miracles',
        description: 'Testimonies of supernatural interventions and miraculous events',
        color: '#f97316',
        sortOrder: 6,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: uuidv4(),
        name: 'Other',
        description: 'Other powerful testimonies that don\'t fit the above categories',
        color: '#6b7280',
        sortOrder: 7,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    await queryInterface.bulkInsert('Categories', categories);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Categories', null, {});
  }
};