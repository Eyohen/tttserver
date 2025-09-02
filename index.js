const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const db = require('./models');

// Route imports
const authRoutes = require('./routes/auth');
const testimonyRoutes = require('./routes/testimony');
const categoryRoutes = require('./routes/category');
const userRoutes = require('./routes/user');
const adminRoutes = require('./routes/admin');

const app = express();
const port = process.env.API_PORT || 5000;

// Middleware
app.use(cors());
app.use(helmet());
app.use(morgan('combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'TheyThatTestify API is running',
    timestamp: new Date().toISOString()
  });
});

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/testimonies', testimonyRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/users', userRoutes);
app.use('/api/admin', adminRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Database connection and server startup
db.sequelize
  .authenticate()
  .then(() => {
    console.log(`✅ Database connection established successfully... ${process.env.NODE_ENV}`);
    
    // Sync database
    return db.sequelize.sync({ alter: true });
  })
  .then(() => {
    console.log('✅ All models synchronized successfully');
    
    // Start server
    app.listen(port, () => {
      console.log(`🚀 TheyThatTestify API listening on port ${port}`);
      console.log(`🌍 Health check: http://localhost:${port}/api/health`);
    });
  })
  .catch((err) => {
    console.error('❌ Unable to connect to the database:', err.message);
    
    if (err.name === 'SequelizeConnectionError' || err.name === 'SequelizeConnectionRefusedError') {
      console.error('📡 Database connection refused. Please check your database configuration.');
    } else {
      console.error('💥 Database error:', err.message);
    }
    
    process.exit(1);
  });

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('📴 SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('📴 SIGINT received, shutting down gracefully');
  process.exit(0);
});

module.exports = app;