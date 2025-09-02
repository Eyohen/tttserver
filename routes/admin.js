const express = require('express');
const { 
  getAllTestimonies,
  approveTestimony,
  rejectTestimony,
  toggleFeatured,
  deleteTestimony,
  getDashboardStats,
  getAllUsers,
  toggleUserStatus
} = require('../controller/admin');
const { verifyToken, verifyAdmin } = require('../middleware/auth');
const { validateRejection } = require('../middleware/validation');

const router = express.Router();

// All admin routes require authentication and admin role
router.use(verifyToken, verifyAdmin);

// Dashboard and statistics
router.get('/dashboard/stats', getDashboardStats);

// Testimony management
router.get('/testimonies', getAllTestimonies);
router.patch('/testimonies/:id/approve', approveTestimony);
router.patch('/testimonies/:id/reject', validateRejection, rejectTestimony);
router.patch('/testimonies/:id/toggle-featured', toggleFeatured);
router.delete('/testimonies/:id', deleteTestimony);

// User management
router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);

module.exports = router;