const db = require('../models');
const { Testimony, User, Category } = db;
const { Op } = require('sequelize');

// Create a new testimony
const create = async (req, res) => {
  try {
    const {
      title,
      type,
      content,
      videoUrl,
      categoryId,
      tags,
      location,
      dateOfExperience,
      isAnonymous,
      allowComments
    } = req.body;

    // Validate required fields based on type
    if (type === 'written' && (!content || content.length < 50)) {
      return res.status(400).json({ 
        message: 'Written testimony content must be at least 50 characters long' 
      });
    }

    if (type === 'video' && !videoUrl) {
      return res.status(400).json({ 
        message: 'Video URL is required for video testimonies' 
      });
    }

    // Validate category exists
    const category = await Category.findByPk(categoryId);
    if (!category) {
      return res.status(400).json({ message: 'Invalid category selected' });
    }

    // Extract video metadata if it's a video testimony
    let meta = {};
    if (type === 'video' && videoUrl) {
      meta = await extractVideoMetadata(videoUrl);
    } else if (type === 'written' && content) {
      meta = {
        readingTime: Math.ceil(content.split(' ').length / 200), // Assuming 200 words per minute
        wordCount: content.split(' ').length
      };
    }

    const testimony = await Testimony.create({
      title,
      type,
      content: type === 'written' ? content : null,
      videoUrl: type === 'video' ? videoUrl : null,
      userId: req.user.userId,
      categoryId,
      tags: tags ? JSON.parse(tags) : [],
      location,
      dateOfExperience,
      isAnonymous: isAnonymous || false,
      allowComments: allowComments !== false, // Default to true
      meta,
      status: 'pending' // All testimonies start as pending
    });

    // Fetch the complete testimony with associations
    const completeTestimony = await Testimony.findByPk(testimony.id, {
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'profilePicture', 'country', 'city']
        },
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'color']
        }
      ]
    });

    res.status(201).json({
      message: 'Testimony submitted successfully! It will be reviewed before being published.',
      testimony: completeTestimony
    });

  } catch (error) {
    console.error('Create testimony error:', error);
    res.status(500).json({ 
      message: 'Failed to create testimony', 
      error: error.message 
    });
  }
};

// Get all testimonies with filtering and pagination
const getAll = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      type,
      status = 'approved', // Only show approved by default for public
      search,
      sortBy = 'createdAt',
      sortOrder = 'DESC',
      featured,
      userId
    } = req.query;

    const offset = (page - 1) * limit;
    const where = {};

    // Apply filters
    if (category) where.categoryId = category;
    if (type) where.type = type;
    if (status) where.status = status;
    if (featured === 'true') where.isFeatured = true;
    if (userId) where.userId = userId;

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
          attributes: ['id', 'firstName', 'lastName', 'profilePicture', 'country', 'city']
        },
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'color', 'iconUrl']
        }
      ],
      order: [[sortBy, sortOrder]],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    // Process testimonies for anonymous users
    const processedTestimonies = testimonies.rows.map(testimony => {
      const testimonyData = testimony.toJSON();
      
      // If testimony is anonymous, hide user details
      if (testimonyData.isAnonymous) {
        testimonyData.user = {
          id: 'anonymous',
          firstName: 'Anonymous',
          lastName: '',
          profilePicture: null,
          country: testimonyData.user?.country || 'Unknown',
          city: testimonyData.user?.city || 'Unknown'
        };
      }
      
      return testimonyData;
    });

    res.json({
      testimonies: processedTestimonies,
      pagination: {
        total: testimonies.count,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(testimonies.count / limit)
      }
    });

  } catch (error) {
    console.error('Get testimonies error:', error);
    res.status(500).json({ 
      message: 'Failed to get testimonies', 
      error: error.message 
    });
  }
};

// Get single testimony by ID
const getById = async (req, res) => {
  try {
    const { id } = req.params;

    const testimony = await Testimony.findOne({
      where: { 
        id,
        status: 'approved' // Only show approved testimonies publicly
      },
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'profilePicture', 'country', 'city', 'occupation', 'church']
        },
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'description', 'color', 'iconUrl']
        }
      ]
    });

    if (!testimony) {
      return res.status(404).json({ message: 'Testimony not found' });
    }

    // Increment view count
    await testimony.increment('viewCount');

    const testimonyData = testimony.toJSON();

    // If testimony is anonymous, hide user details
    if (testimonyData.isAnonymous) {
      testimonyData.user = {
        id: 'anonymous',
        firstName: 'Anonymous',
        lastName: '',
        profilePicture: null,
        country: testimonyData.user?.country || 'Unknown',
        city: testimonyData.user?.city || 'Unknown',
        occupation: 'Believer',
        church: null
      };
    }

    res.json({ testimony: testimonyData });

  } catch (error) {
    console.error('Get testimony error:', error);
    res.status(500).json({ 
      message: 'Failed to get testimony', 
      error: error.message 
    });
  }
};

// Get user's own testimonies (including pending/rejected)
const getUserTestimonies = async (req, res) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      type 
    } = req.query;

    const offset = (page - 1) * limit;
    const where = { userId: req.user.userId };

    if (status) where.status = status;
    if (type) where.type = type;

    const testimonies = await Testimony.findAndCountAll({
      where,
      include: [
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

// Update testimony (only by owner and only if pending)
const update = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      title,
      content,
      videoUrl,
      categoryId,
      tags,
      location,
      dateOfExperience,
      isAnonymous,
      allowComments
    } = req.body;

    const testimony = await Testimony.findOne({
      where: { 
        id, 
        userId: req.user.userId,
        status: 'pending' // Only allow editing pending testimonies
      }
    });

    if (!testimony) {
      return res.status(404).json({ 
        message: 'Testimony not found or cannot be edited' 
      });
    }

    // Validate category if provided
    if (categoryId) {
      const category = await Category.findByPk(categoryId);
      if (!category) {
        return res.status(400).json({ message: 'Invalid category selected' });
      }
    }

    const updateData = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;
    if (videoUrl) updateData.videoUrl = videoUrl;
    if (categoryId) updateData.categoryId = categoryId;
    if (tags) updateData.tags = JSON.parse(tags);
    if (location !== undefined) updateData.location = location;
    if (dateOfExperience !== undefined) updateData.dateOfExperience = dateOfExperience;
    if (isAnonymous !== undefined) updateData.isAnonymous = isAnonymous;
    if (allowComments !== undefined) updateData.allowComments = allowComments;

    await testimony.update(updateData);

    // Fetch updated testimony
    const updatedTestimony = await Testimony.findByPk(id, {
      include: [
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'color']
        }
      ]
    });

    res.json({
      message: 'Testimony updated successfully',
      testimony: updatedTestimony
    });

  } catch (error) {
    console.error('Update testimony error:', error);
    res.status(500).json({ 
      message: 'Failed to update testimony', 
      error: error.message 
    });
  }
};

// Delete testimony (only by owner)
const deleteTestimony = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Testimony.destroy({
      where: { 
        id, 
        userId: req.user.userId 
      }
    });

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

// Get featured testimonies
const getFeatured = async (req, res) => {
  try {
    const { limit = 6, type } = req.query;
    const where = { 
      isFeatured: true, 
      status: 'approved' 
    };

    if (type) where.type = type;

    const testimonies = await Testimony.findAll({
      where,
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'firstName', 'lastName', 'profilePicture', 'country', 'city']
        },
        {
          model: Category,
          as: 'category',
          attributes: ['id', 'name', 'color', 'iconUrl']
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit)
    });

    // Process for anonymous testimonies
    const processedTestimonies = testimonies.map(testimony => {
      const testimonyData = testimony.toJSON();
      
      if (testimonyData.isAnonymous) {
        testimonyData.user = {
          id: 'anonymous',
          firstName: 'Anonymous',
          lastName: '',
          profilePicture: null,
          country: testimonyData.user?.country || 'Unknown',
          city: testimonyData.user?.city || 'Unknown'
        };
      }
      
      return testimonyData;
    });

    res.json({ testimonies: processedTestimonies });

  } catch (error) {
    console.error('Get featured testimonies error:', error);
    res.status(500).json({ 
      message: 'Failed to get featured testimonies', 
      error: error.message 
    });
  }
};

// Get statistics
const getStats = async (req, res) => {
  try {
    const stats = await Promise.all([
      Testimony.count({ where: { status: 'approved' } }),
      Testimony.count({ where: { status: 'approved', type: 'written' } }),
      Testimony.count({ where: { status: 'approved', type: 'video' } }),
      Testimony.count({ where: { status: 'pending' } }),
      Testimony.sum('viewCount', { where: { status: 'approved' } }) || 0
    ]);

    res.json({
      stats: {
        totalApproved: stats[0],
        writtenTestimonies: stats[1],
        videoTestimonies: stats[2],
        pendingReview: stats[3],
        totalViews: stats[4],
        progressToGoal: ((stats[0] / 1000000) * 100).toFixed(4)
      }
    });

  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ 
      message: 'Failed to get statistics', 
      error: error.message 
    });
  }
};

// Helper function to extract video metadata
async function extractVideoMetadata(videoUrl) {
  try {
    // For now, return basic metadata
    // In production, you might want to use APIs to get actual video data
    return {
      platform: detectVideoPlatform(videoUrl),
      url: videoUrl,
      extractedAt: new Date().toISOString()
    };
  } catch (error) {
    console.error('Failed to extract video metadata:', error);
    return { url: videoUrl };
  }
}

// Helper function to detect video platform
function detectVideoPlatform(url) {
  if (url.includes('youtube.com') || url.includes('youtu.be')) return 'YouTube';
  if (url.includes('vimeo.com')) return 'Vimeo';
  if (url.includes('facebook.com')) return 'Facebook';
  if (url.includes('instagram.com')) return 'Instagram';
  if (url.includes('tiktok.com')) return 'TikTok';
  return 'Other';
}

module.exports = {
  create,
  getAll,
  getById,
  getUserTestimonies,
  update,
  deleteTestimony,
  getFeatured,
  getStats
};