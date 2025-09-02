// controller/user.js

const db = require('../models');
const { User, Testimony, Category } = db;

// Get user by ID (public profile)
const getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findOne({
      where: { 
        id, 
        isActive: true 
      },
      attributes: [
        'id', 'firstName', 'lastName', 'profilePicture', 
        'country', 'city', 'occupation', 'church', 'bio', 'createdAt'
      ],
      include: [
        {
          model: Testimony,
          as: 'testimonies',
          where: { status: 'approved' },
          required: false,
          attributes: ['id', 'title', 'type', 'viewCount', 'createdAt'],
          include: [
            {
              model: Category,
              as: 'category',
              attributes: ['id', 'name', 'color']
            }
          ],
          order: [['createdAt', 'DESC']],
          limit: 5
        }
      ]
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const userData = user.toJSON();
    userData.testimonyCount = userData.testimonies ? userData.testimonies.length : 0;

    res.json({ user: userData });

  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ 
      message: 'Failed to get user', 
      error: error.message 
    });
  }
};

// Get user's testimonies (public)
const getUserTestimonies = async (req, res) => {
  try {
    const { id } = req.params;
    const { page = 1, limit = 10, type } = req.query;

    const offset = (page - 1) * limit;
    const where = { 
      userId: id, 
      status: 'approved' 
    };

    if (type) where.type = type;

    const testimonies = await Testimony.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'profilePicture']
        },
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'color']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      testimonies: testimonies.rows,
      pagination: {
        total: testimonies.count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(testimonies.count / limit)
      }
    });

  } catch (error) {
    console.error('Get user testimonies error:', error);
    res.status(500).json({ 
      message: 'Failed to get user testimonies', 
      error: error.message 
    });
  }
};

module.exports = {
  getUserById,
  getUserTestimonies
};