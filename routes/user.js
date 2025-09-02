const express = require('express');
const { getUserById, getUserTestimonies } = require('../controller/user');

const router = express.Router();

// Public routes
router.get('/:id', getUserById);
router.get('/:id/testimonies', getUserTestimonies);

module.exports = router;