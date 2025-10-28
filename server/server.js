const express = require('express');
const path = require('path');
const cors = require('cors');
const fs = require('fs');
const connectDB = require('./db');
require('dotenv').config();
const mongoose = require('mongoose');

// Import routes
const authRoutes = require('./routes/auth');
const studentRoutes = require('./routes/students');
const adminRoutes = require('./routes/admin');

// Import master data models
const { 
  BloodGroup, 
  Category,  // Ensure Category is imported from here
  City, 
  Gender, 
  MaritalStatus, 
  MotherTongue, 
  Religion,
  State,
  Semester,  // Ensure Semester is imported from here
  Taluka 
} = require('./models/MasterData');

// Assignment and Submission routes
const assignmentRoutes = require('./routes/assignments');
const submissionRoutes = require('./routes/submissions');
const semesterRoutes = require('./routes/semesterRoutes');

// Initialize Express
const app = express();

// Connect to MongoDB
connectDB();

// Middleware
app.use(express.json());

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads');
const assignmentsDir = path.join(uploadsDir, 'assignments');
const submissionsDir = path.join(uploadsDir, 'submissions');
const studentsDir = path.join(uploadsDir, 'students');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
if (!fs.existsSync(assignmentsDir)) {
  fs.mkdirSync(assignmentsDir, { recursive: true });
}
if (!fs.existsSync(submissionsDir)) {
  fs.mkdirSync(submissionsDir, { recursive: true });
}
if (!fs.existsSync(studentsDir)) {
  fs.mkdirSync(studentsDir, { recursive: true });
}

// Serve static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Enable CORS
app.use(cors());

// Log all incoming requests for debugging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Register routes
app.use('/api/auth', authRoutes);
// Important: Register specific admin routes first
app.use('/api/admin', adminRoutes);
// Then register student routes under both paths
app.use('/api/students', studentRoutes);
app.use('/api/admin/students', studentRoutes);

// Use assignment and submission routes
app.use('/api/assignments', assignmentRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/admin/master/semesters', semesterRoutes);

// Master data routes
app.get('/api/admin/master/bloodgroups', async (req, res) => {
  try {
    const bloodGroups = await BloodGroup.find().sort('displayOrder');
    res.json({ success: true, bloodGroups });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/master/categories', async (req, res) => {
  try {
    const categories = await Category.find().sort('displayOrder');
    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/master/cities', async (req, res) => {
  try {
    const cities = await City.find().sort('displayOrder');
    res.json({ success: true, cities });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/master/genders', async (req, res) => {
  try {
    const genders = await Gender.find().sort('displayOrder');
    res.json({ success: true, genders });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/master/maritalstatuses', async (req, res) => {
  try {
    const maritalStatuses = await MaritalStatus.find().sort('displayOrder');
    res.json({ success: true, maritalStatuses });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/master/mothertongues', async (req, res) => {
  try {
    const motherTongues = await MotherTongue.find().sort('displayOrder');
    res.json({ success: true, motherTongues });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/master/religions', async (req, res) => {
  try {
    const religions = await Religion.find().sort('displayOrder');
    res.json({ success: true, religions });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/master/states', async (req, res) => {
  try {
    const states = await State.find().sort('displayOrder');
    res.json({ success: true, states });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/master/talukas', async (req, res) => {
  try {
    const talukas = await Taluka.find().sort('displayOrder');
    res.json({ success: true, talukas });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.get('/api/admin/master/semesters', async (req, res) => {
  try {
    const semesters = await Semester.find().sort('displayOrder');
    res.json({ success: true, semesters });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add a simple test endpoint
app.get('/api/test', (req, res) => {
  res.json({ success: true, message: 'API is working properly' });
});

// Default route
app.get('/', (req, res) => {
  res.send('ERP System API is running');
});

// Error handling middleware - Add this after your routes
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Internal Server Error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Resource not found'
  });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});