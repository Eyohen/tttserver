
// routes/testimony.js
const express = require('express');
const { 
  create, 
  getAll, 
  getById, 
  getUserTestimonies, 
  update, 
  deleteTestimony, 
  getFeatured, 
  getStats 
} = require('../controller/testimony');
const { verifyToken } = require('../middleware/auth');
const { validateTestimony } = require('../middleware/validation');

const router = express.Router();

// Public routes
router.get('/', getAll);
router.get('/featured', getFeatured);
router.get('/stats', getStats);
router.get('/:id', getById);

// Protected routes (require authentication)
router.post('/', verifyToken, validateTestimony, create);
router.get('/user/my-testimonies', verifyToken, getUserTestimonies);
router.put('/:id', verifyToken, update);
router.delete('/:id', verifyToken, deleteTestimony);

module.exports = router;