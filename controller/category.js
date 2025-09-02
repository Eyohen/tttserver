
// controller/category.js
const db = require('../models');
const { Category, Testimony } = db;
const { Op } = require('sequelize');

// Get all categories
const getAll = async (req, res) => {
  try {
    const { includeInactive = false } = req.query;
    
    const where = {};
    if (!includeInactive) {
      where.isActive = true;
    }

    const categories = await Category.findAll({
      where,
      include: [
        {
          model: Testimony,
          as: 'testimonies',
          attributes: ['id'],
          where: { status: 'approved' },
          required: false
        }
      ],
      order: [['sortOrder', 'ASC'], ['name', 'ASC']]
    });

    // Add testimony count to each category
    const categoriesWithCount = categories.map(category => {
      const categoryData = category.toJSON();
      categoryData.testimonyCount = categoryData.testimonies ? categoryData.testimonies.length : 0;
      delete categoryData.testimonies; // Remove the full testimonies array
      return categoryData;
    });

    res.json({ categories: categoriesWithCount });

  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ 
      message: 'Failed to get categories', 
      error: error.message 
    });
  }
};

// Get single category by ID
const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const category = await Category.findByPk(id, {
      include: [
        {
          model: Testimony,
          as: 'testimonies',
          where: { status: 'approved' },
          required: false,
          include: [
            {
              model: db.User,
              as: 'user',
              attributes: ['id', 'firstName', 'lastName', 'profilePicture']
            }
          ],
          order: [['createdAt', 'DESC']],
          limit: 10
        }
      ]
    });

    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json({ category });

  } catch (error) {
    console.error('Get category error:', error);
    res.status(500).json({ 
      message: 'Failed to get category', 
      error: error.message 
    });
  }
};

// Create new category (admin only)
const create = async (req, res) => {
  try {
    const { name, description, iconUrl, color, sortOrder } = req.body;

    // Check if category name already exists
    const existingCategory = await Category.findOne({
      where: { name: { [Op.iLike]: name } }
    });

    if (existingCategory) {
      return res.status(400).json({ message: 'Category with this name already exists' });
    }

    const category = await Category.create({
      name,
      description,
      iconUrl,
      color: color || '#amber-400',
      sortOrder: sortOrder || 0
    });

    res.status(201).json({
      message: 'Category created successfully',
      category
    });

  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ 
      message: 'Failed to create category', 
      error: error.message 
    });
  }
};

// Update category (admin only)
const update = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, iconUrl, color, sortOrder, isActive } = req.body;

    const category = await Category.findByPk(id);
    if (!category) {
      return res.status(404).json({ message: 'Category not found' });
    }

    // Check if name is being changed and if it conflicts with existing category
    if (name && name !== category.name) {
      const existingCategory = await Category.findOne({
        where: { 
          name: { [Op.iLike]: name },
          id: { [Op.ne]: id }
        }
      });

      if (existingCategory) {
        return res.status(400).json({ message: 'Category with this name already exists' });
      }
    }

    const updateData = {};
    if (name) updateData.name = name;
    if (description !== undefined) updateData.description = description;
    if (iconUrl !== undefined) updateData.iconUrl = iconUrl;
    if (color) updateData.color = color;
    if (sortOrder !== undefined) updateData.sortOrder = sortOrder;
    if (isActive !== undefined) updateData.isActive = isActive;

    await category.update(updateData);

    res.json({
      message: 'Category updated successfully',
      category
    });

  } catch (error) {
    console.error('Update category error:', error);
    res.status(500).json({ 
      message: 'Failed to update category', 
      error: error.message 
    });
  }
};

// Delete category (admin only)
const deleteCategory = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if category has any testimonies
    const testimonyCount = await Testimony.count({ where: { categoryId: id } });
    
    if (testimonyCount > 0) {
      return res.status(400).json({ 
        message: 'Cannot delete category that has testimonies. Please reassign testimonies to another category first.',
        testimonyCount
      });
    }

    const deleted = await Category.destroy({ where: { id } });

    if (deleted) {
      res.json({ message: 'Category deleted successfully' });
    } else {
      res.status(404).json({ message: 'Category not found' });
    }

  } catch (error) {
    console.error('Delete category error:', error);
    res.status(500).json({ 
      message: 'Failed to delete category', 
      error: error.message 
    });
  }
};

module.exports = {
  getAll,
  getById,
  create,
  update,
  deleteCategory
};