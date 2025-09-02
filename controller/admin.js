const db = require('../models');
const { Testimony, User, Category } = db;
const { Op } = require('sequelize');

// Get all testimonies for admin review (including pending)
const getAllTestimonies = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      type,
      category,
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // Apply filters
    if (status) where.status = status;
    if (type) where.type = type;
    if (category) where.categoryId = category;

    // Search functionality
    if (search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { content: { [Op.iLike]: `%${search}%` } },
        { location: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const testimonies = await Testimony.findAndCountAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email', 'profilePicture', 'country', 'city', 'createdAt']
        },
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'color']
        }
      ],
      order: [[sortBy, sortOrder]],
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
    console.error('Admin get testimonies error:', error);
    res.status(500).json({ 
      message: 'Failed to get testimonies', 
      error: error.message 
    });
  }
};

// Approve testimony
const approveTestimony = async (req, res) => {
  try {
    const { id } = req.params;
    const { isFeatured = false } = req.body;

    const testimony = await Testimony.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ]
    });

    if (!testimony) {
      return res.status(404).json({ message: 'Testimony not found' });
    }

    if (testimony.status === 'approved') {
      return res.status(400).json({ message: 'Testimony already approved' });
    }

    await testimony.update({
      status: 'approved',
      approvedBy: req.user.userId,
      approvedAt: new Date(),
      isFeatured,
      rejectionReason: null // Clear any previous rejection reason
    });

    // TODO: Send notification email to user about approval
    // await sendApprovalNotification(testimony.user.email, testimony.title);

    res.json({
      message: 'Testimony approved successfully',
      testimony
    });

  } catch (error) {
    console.error('Approve testimony error:', error);
    res.status(500).json({ 
      message: 'Failed to approve testimony', 
      error: error.message 
    });
  }
};

// Reject testimony
const rejectTestimony = async (req, res) => {
  try {
    const { id } = req.params;
    const { rejectionReason } = req.body;

    if (!rejectionReason || rejectionReason.trim().length === 0) {
      return res.status(400).json({ message: 'Rejection reason is required' });
    }

    const testimony = await Testimony.findByPk(id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'email']
        }
      ]
    });

    if (!testimony) {
      return res.status(404).json({ message: 'Testimony not found' });
    }

    await testimony.update({
      status: 'rejected',
      rejectionReason,
      approvedBy: null,
      approvedAt: null,
      isFeatured: false
    });

    // TODO: Send notification email to user about rejection
    // await sendRejectionNotification(testimony.user.email, testimony.title, rejectionReason);

    res.json({
      message: 'Testimony rejected',
      testimony
    });

  } catch (error) {
    console.error('Reject testimony error:', error);
    res.status(500).json({ 
      message: 'Failed to reject testimony', 
      error: error.message 
    });
  }
};

// Toggle featured status
const toggleFeatured = async (req, res) => {
  try {
    const { id } = req.params;

    const testimony = await Testimony.findByPk(id);
    if (!testimony) {
      return res.status(404).json({ message: 'Testimony not found' });
    }

    if (testimony.status !== 'approved') {
      return res.status(400).json({ message: 'Only approved testimonies can be featured' });
    }

    await testimony.update({
      isFeatured: !testimony.isFeatured
    });

    res.json({
      message: `Testimony ${testimony.isFeatured ? 'featured' : 'unfeatured'} successfully`,
      testimony
    });

  } catch (error) {
    console.error('Toggle featured error:', error);
    res.status(500).json({ 
      message: 'Failed to toggle featured status', 
      error: error.message 
    });
  }
};

// Delete testimony (admin only)
const deleteTestimony = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Testimony.destroy({ where: { id } });

    if (deleted) {
      res.json({ message: 'Testimony deleted successfully' });
    } else {
      res.status(404).json({ message: 'Testimony not found' });
    }

  } catch (error) {
    console.error('Delete testimony error:', error);
    res.status(500).json({ 
      message: 'Failed to delete testimony', 
      error: error.message 
    });
  }
};

// Get admin dashboard stats
const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalTestimonies,
      pendingTestimonies,
      approvedTestimonies,
      rejectedTestimonies,
      featuredTestimonies,
      totalViews,
      recentUsers,
      recentTestimonies
    ] = await Promise.all([
      // Counts
      User.count({ where: { role: 'user', isActive: true } }),
      Testimony.count(),
      Testimony.count({ where: { status: 'pending' } }),
      Testimony.count({ where: { status: 'approved' } }),
      Testimony.count({ where: { status: 'rejected' } }),
      Testimony.count({ where: { isFeatured: true, status: 'approved' } }),
      Testimony.sum('viewCount') || 0,
      
      // Recent data
      User.findAll({
        where: { role: 'user', isActive: true },
        attributes: ['id', 'firstName', 'lastName', 'email', 'createdAt', 'country'],
        order: [['createdAt', 'DESC']],
        limit: 5
      }),
      
      Testimony.findAll({
        where: { status: 'pending' },
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['firstName', 'lastName']
          },
          {
            model: Category,
            as: 'category',
            attributes: ['name']
          }
        ],
        order: [['createdAt', 'DESC']],
        limit: 5
      })
    ]);

    // Get monthly stats for the last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const monthlyStats = await Testimony.findAll({
      attributes: [
        [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('createdAt')), 'month'],
        [db.sequelize.fn('COUNT', db.sequelize.col('id')), 'count']
      ],
      where: {
        createdAt: {
          [Op.gte]: sixMonthsAgo
        }
      },
      group: [db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('createdAt'))],
      order: [[db.sequelize.fn('DATE_TRUNC', 'month', db.sequelize.col('createdAt')), 'ASC']]
    });

    res.json({
      stats: {
        users: {
          total: totalUsers,
          recent: recentUsers
        },
        testimonies: {
          total: totalTestimonies,
          pending: pendingTestimonies,
          approved: approvedTestimonies,
          rejected: rejectedTestimonies,
          featured: featuredTestimonies,
          recentPending: recentTestimonies,
          totalViews
        },
        progress: {
          toGoal: ((approvedTestimonies / 1000000) * 100).toFixed(4),
          goalTarget: 1000000
        },
        monthlyGrowth: monthlyStats
      }
    });

  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ 
      message: 'Failed to get dashboard statistics', 
      error: error.message 
    });
  }
};

// Get all users (admin)
const getAllUsers = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      search,
      role,
      isActive,
      sortBy = 'createdAt',
      sortOrder = 'DESC'
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    if (search) {
      where[Op.or] = [
        { firstName: { [Op.iLike]: `%${search}%` } },
        { lastName: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } }
      ];
    }

    if (role) where.role = role;
    if (isActive !== undefined) where.isActive = isActive === 'true';

    const users = await User.findAndCountAll({
      where,
      attributes: { exclude: ['password', 'emailVerificationToken', 'resetPasswordToken'] },
      include: [
        {
          model: Testimony,
          as: 'testimonies',
          attributes: ['id', 'status'],
          required: false
        }
      ],
      order: [[sortBy, sortOrder]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    // Add testimony counts to each user
    const usersWithStats = users.rows.map(user => {
      const userData = user.toJSON();
      const testimonies = userData.testimonies || [];
      
      userData.testimonyStats = {
        total: testimonies.length,
        approved: testimonies.filter(t => t.status === 'approved').length,
        pending: testimonies.filter(t => t.status === 'pending').length,
        rejected: testimonies.filter(t => t.status === 'rejected').length
      };
      
      delete userData.testimonies;
      return userData;
    });

    res.json({
      users: usersWithStats,
      pagination: {
        total: users.count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(users.count / limit)
      }
    });

  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ 
      message: 'Failed to get users', 
      error: error.message 
    });
  }
};

// Toggle user active status
const toggleUserStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByPk(id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'admin') {
      return res.status(403).json({ message: 'Cannot deactivate admin users' });
    }

    await user.update({ isActive: !user.isActive });

    res.json({
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        isActive: user.isActive
      }
    });

  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ 
      message: 'Failed to toggle user status', 
      error: error.message 
    });
  }
};

module.exports = {
  getAllTestimonies,
  approveTestimony,
  rejectTestimony,
  toggleFeatured,
  deleteTestimony,
  getDashboardStats,
  getAllUsers,
  toggleUserStatus
};