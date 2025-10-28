const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const adminSchema = new mongoose.Schema({
  adminId: {
    type: String,
    required: true,
    unique: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  password: {
    type: String,
    required: true
  },
  avatar: String,
  role: {
    type: String,
    default: 'admin'
  },
  
  // Personal details
  firstName: String,
  middleName: String,
  lastName: String,
  dateOfBirth: Date,
  gender: String,
  nationality: String,
  aadharNumber: String,
  maritalStatus: String,
  bloodGroup: String,
  religion: String,
  category: String,
  isPhysicallyChallenged: Boolean,
  languages: String,
  panNumber: String,
  passportNumber: String,
  drivingLicense: String,
  voterID: String,
  
  // Academic details
  designation: String,
  department: String,
  employeeType: String,
  experience: String,
  highestQualification: String,
  qualificationYear: String,
  university: String,
  specialization: String,
  researchInterests: String,
  
  // Contact details
  personalEmail: String,
  alternatePhone: String,
  emergencyContactName: String,
  emergencyContactRelation: String,
  emergencyContactPhone: String,
  emergencyContactEmail: String,
  
  // Address
  presentAddress: {
    addressLine1: String,
    addressLine2: String,
    city: String,
    state: String,
    pincode: String,
    country: String
  },
  permanentAddress: {
    addressLine1: String,
    addressLine2: String,
    city: String,
    state: String,
    pincode: String,
    country: String,
    sameAsPresentAddress: Boolean
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving if it's modified
adminSchema.pre('save', async function(next) {
  if (this.isModified('password')) {
    try {
      const salt = await bcrypt.genSalt(10);
      this.password = await bcrypt.hash(this.password, salt);
    } catch (error) {
      next(error);
    }
  }
  next();
});

module.exports = mongoose.model('Admin', adminSchema);