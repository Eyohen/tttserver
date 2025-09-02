const express = require('express');
const { 
  getAll, 
  getById, 
  create, 
  update, 
  deleteCategory 
} = require('../controller/category');
const { verifyToken, verifyAdmin } = require('../middleware/auth');
const { validateCategory } = require('../middleware/validation');

const router = express.Router();

// Public routes
router.get('/', getAll);
router.get('/:id', getById);

// Protected routes (admin only)
router.post('/', verifyToken, verifyAdmin, validateCategory, create);
router.put('/:id', verifyToken, verifyAdmin, validateCategory, update);
router.delete('/:id', verifyToken, verifyAdmin, deleteCategory);

module.exports = router;