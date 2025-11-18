const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const taskRoutes = require('./routes/tasks');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/auth', authRoutes);
app.use('/tasks', taskRoutes);

// Error handling middleware
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({
    success: false,
    message: 'Internal server error'
  });
});

// 404 handler
// Use a middleware without a path so Express doesn't attempt to parse a pattern
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Database connection
let dbConnected = false;

mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/edtech-tasks')
  .then(() => {
    dbConnected = true;
    console.log('Connected to MongoDB');
  })
  .catch(err => {
    dbConnected = false;
    console.error('MongoDB connection error:', err);
    console.error('Continuing to run server without DB connection (development only).');
  });

// Health endpoint to report basic status
app.get('/health', (req, res) => {
  res.json({
    success: true,
    env: process.env.NODE_ENV || 'development',
    dbConnected
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Avoid exiting the process on unhandled promise rejections during development
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  // In development we log the error and keep the server running.
});