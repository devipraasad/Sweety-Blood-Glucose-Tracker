const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const readingRoutes = require('./routes/readingRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();

app.use(cors());
app.use(express.json());

// Home route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to Sweety Blood Glucose Tracker API'
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'success',
    message: 'Sweety backend is running'
  });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/readings', readingRoutes);
app.use('/api/reports', reportRoutes);

// Not found
app.use((req, res) => {
  res.status(404).json({
    message: 'API endpoint not found'
  });
});

// General error handler
app.use((error, req, res, next) => {
  console.error(error.message);

  res.status(500).json({
    message: 'Internal server error'
  });
});

module.exports = app;