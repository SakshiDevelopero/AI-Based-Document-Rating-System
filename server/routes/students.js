const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const Student = require('../models/Student');
const mongoose = require('mongoose');
const auth = require('../middleware/auth');

// Set up file storage with multer
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    const dir = path.join(__dirname, '../uploads/students');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function(req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 } // 2MB limit
});

// Get all students
router.get('/', async (req, res) => {
  try {
    console.log("Fetching all students...");
    const students = await Student.find().select('-password');
    console.log(`Found ${students.length} students`);
    res.json({ success: true, students });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ success: false, message: 'Server error fetching students', error: error.message });
  }
});

// Get a specific student
router.get('/:studentId', async (req, res) => {
  try {
    console.log(`Fetching student with ID: ${req.params.studentId}`);
    let student;
    
    if (mongoose.Types.ObjectId.isValid(req.params.studentId)) {
      student = await Student.findById(req.params.studentId).select('-password');
    }
    
    if (!student) {
      student = await Student.findOne({ studentId: req.params.studentId }).select('-password');
    }
    
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    
    res.json({ success: true, student });
  } catch (error) {
    console.error('Error fetching student:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Create a new student
router.post('/', async (req, res) => {
  try {
    console.log("Creating new student:", req.body.name);
    const student = new Student(req.body);
    await student.save();
    res.status(201).json({ success: true, student });
  } catch (error) {
    console.error('Error creating student:', error);
    res.status(400).json({ success: false, message: error.message });
  }
});

// Update a student
router.put('/:studentId', async (req, res) => {
  try {
    console.log(`Updating student ${req.params.studentId}`);
    let student;
    
    if (mongoose.Types.ObjectId.isValid(req.params.studentId)) {
      student = await Student.findByIdAndUpdate(
        req.params.studentId,
        { $set: req.body },
        { new: true }
      ).select('-password');
    } else {
      student = await Student.findOneAndUpdate(
        { studentId: req.params.studentId },
        { $set: req.body },
        { new: true }
      ).select('-password');
    }
    
    if (!student) {
      return res.status(404).json({ success: false, message: 'Student not found' });
    }
    
    res.json({ success: true, student });
  } catch (error) {
    console.error('Error updating student:', error);
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// Upload student photo
router.post('/photo', auth, upload.single('photo'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No photo uploaded'
      });
    }

    const student = await Student.findById(req.user.id);
    if (!student) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    // Delete old photo if exists
    if (student.avatar && student.avatar.startsWith('/uploads/students/')) {
      const oldPhotoPath = path.join(__dirname, '..', student.avatar);
      if (fs.existsSync(oldPhotoPath)) {
        fs.unlinkSync(oldPhotoPath);
      }
    }

    // Update student avatar
    student.avatar = `/uploads/students/${req.file.filename}`;
    await student.save();

    res.status(200).json({
      success: true,
      message: 'Photo uploaded successfully',
      avatar: student.avatar
    });

  } catch (error) {
    console.error('Error uploading photo:', error);
    res.status(500).json({
      success: false,
      message: 'Error uploading photo',
      error: error.message
    });
  }
});

module.exports = router;