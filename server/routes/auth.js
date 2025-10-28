const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const router = express.Router();

const Student = require('../models/Student');
const Staff = require('../models/Staff');
const Admin = require('../models/Admin');

// Login route - modified to support email authentication
router.post('/login', async (req, res) => {
  try {
    const { id, email, password, role } = req.body;
    console.log(`Login attempt - Email: ${email}, Role: ${role}`);
    
    let User;
    let idField;
    
    // Determine model and ID field based on role
    switch (role) {
      case 'student':
        User = Student;
        idField = 'studentId';
        break;
      case 'staff':
        User = Staff;
        idField = 'employeeId';
        break;
      case 'admin':
        User = Admin;
        idField = 'adminId';
        break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid role' });
    }
    
    // Build the query - check by email if provided, otherwise by ID
    let user;
    
    if (email) {
      // Find by email
      user = await User.findOne({ email: email });
    } else if (id) {
      // Find by ID (for backward compatibility)
      const query = {};
      query[idField] = id;
      user = await User.findOne(query);
    } else {
      return res.status(400).json({ success: false, message: 'Email or ID is required' });
    }
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid password' });
    }
    
    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, role: user.role || role },
      process.env.JWT_SECRET || 'erp_secret_key',
      { expiresIn: '1d' }
    );
    
    // Send success response
    res.json({
      success: true,
      user: {
        id: user[idField],
        name: user.name,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        role: user.role || role
      },
      token
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Register route
router.post('/register', async (req, res) => {
  try {
    const { role, ...userData } = req.body;
    
    let User;
    let idField;
    
    switch (role) {
      case 'student':
        User = Student;
        idField = 'studentId';
        break;
      case 'staff':
      case 'tpo':
        User = Staff;
        idField = 'employeeId';
        break;
      case 'admin':
        User = Admin;
        idField = 'adminId';
        break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid role' });
    }
    
    // Check if user already exists
    const query = {};
    query[idField] = userData[idField];
    
    const existingUser = await User.findOne(query);
    
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'User already exists' });
    }
    
    // Create new user
    const newUser = new User(userData);
    await newUser.save();
    
    res.status(201).json({ success: true, message: 'User registered successfully' });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Change password route
router.post('/change-password', async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    
    // Verify token and get user data
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'erp_secret_key');
    const { id, role } = decoded;
    console.log("Password change request for:", id, role);
    
    // Determine which model to use
    let User;
    
    switch (role) {
      case 'student':
        User = Student;
        break;
      case 'staff':
      case 'tpo':
        User = Staff;
        break;
      case 'admin':
        User = Admin;
        break;
      default:
        return res.status(400).json({ success: false, message: 'Invalid role' });
    }
    
    // Find the user
    const user = await User.findById(id);
    
    if (!user) {
      console.log("User not found with ID:", id);
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    console.log(`User found: ${user.name}`);
    
    // Verify current password
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    
    if (!isMatch) {
      console.log("Current password verification failed");
      return res.status(400).json({ success: false, message: 'Current password is incorrect' });
    }
    
    console.log("Current password verified successfully");
    
    // IMPORTANT FIX: Set the plaintext password and let the pre-save middleware hash it
    user.password = newPassword;  // Don't hash here - let the middleware do it
    
    await user.save();
    console.log("Password updated successfully");
    
    res.json({ success: true, message: 'Password changed successfully' });
    
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;