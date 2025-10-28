const mongoose = require('mongoose');
const connectDB = require('../db');
const Admin = require('../models/Admin');
require('dotenv').config();
const bcrypt = require('bcrypt');

const createAdminData = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB');
    
    // Clear existing admin data
    await Admin.deleteMany({});
    console.log('Existing admin records cleared');
    
    // Hash password for security
    const salt = await bcrypt.genSalt(10);
    const commonPassword = await bcrypt.hash('password', salt);
    
    // Array of admin dummy data with complete information
    const adminData = [
      {
        adminId: 'ADMIN001',
        name: 'Tejas Kahinath Aher',
        email: 'admin@met.edu',
        phone: '9876543200',
        password: commonPassword,
        avatar: 'https://randomuser.me/api/portraits/men/10.jpg',
        role: 'admin',
        
        // Personal details
        gender: 'male',
        dateOfBirth: new Date('2025-05-15'),
        nationality: 'indian',
        aadharNumber: '1234-5678-9012',
        maritalStatus: '',
        bloodGroup: 'abPositive',
        religion: 'hinduism',
        category: 'obc',
        isPhysicallyChallenged: false,
        languages: 'marathi,hindi,english',
        panNumber: 'ABCDE1234F',
        passportNumber: 'A1234567',
        drivingLicense: 'DL1234567890',
        voterID: 'ABC1234567',
        
        // Academic details
        designation: 'Admin',
        department: 'computerScience',
        employeeType: 'permanent',
        experience: '5',
        highestQualification: 'MBA',
        qualificationYear: '2000',
        university: 'Delhi University',
        specialization: 'Database Management',
        researchInterests: 'bfdf',
        
        // Contact details
        personalEmail: 'ahertejas150@gmail.com',
        alternatePhone: '09021844386',
        emergencyContactName: 'Tejas Kahinath Aher',
        emergencyContactRelation: 'me',
        emergencyContactPhone: '09021844386',
        emergencyContactEmail: 'ahertejas150@gmail.com',
        
        // Address
        presentAddress: {
          addressLine1: 'MET Boys Hostel, Near Lokmanya Hospital, Adgaon, Nashik',
          addressLine2: 'Flat No 17, Building No 13',
          city: 'Adgaon',
          state: 'Maharashtra',
          pincode: '422003',
          country: 'India'
        },
        permanentAddress: {
          addressLine1: 'MET Boys Hostel, Near Lokmanya Hospital, Adgaon, Nashik',
          addressLine2: 'Flat No 17, Building No 13',
          city: 'Adgaon',
          state: 'Maharashtra',
          pincode: '422003',
          country: 'India',
          sameAsPresentAddress: true
        }
      },
      {
        adminId: 'ADMIN002',
        name: 'Amrita Sharma',
        email: 'superadmin@met.edu',
        phone: '9876543201',
        password: commonPassword,
        avatar: 'https://randomuser.me/api/portraits/women/10.jpg',
        role: 'admin',
        
        // Personal details
        gender: 'female',
        dateOfBirth: new Date('1988-11-20'),
        nationality: 'indian',
        aadharNumber: '2345-6789-0123',
        maritalStatus: 'married',
        bloodGroup: 'bPositive',
        religion: 'hinduism',
        category: 'general',
        isPhysicallyChallenged: false,
        languages: 'hindi,english,punjabi',
        panNumber: 'BFGHI5678J',
        passportNumber: 'B7654321',
        drivingLicense: 'DL9876543210',
        voterID: 'XYZ9876543',
        
        // Academic details
        designation: 'Super Admin',
        department: 'administration',
        employeeType: 'permanent',
        experience: '8',
        highestQualification: 'M.Tech',
        qualificationYear: '2010',
        university: 'Mumbai University',
        specialization: 'System Administration',
        researchInterests: 'Enterprise Security',
        
        // Contact details
        personalEmail: 'amrita.sharma@gmail.com',
        alternatePhone: '8765432109',
        emergencyContactName: 'Vikram Sharma',
        emergencyContactRelation: 'spouse',
        emergencyContactPhone: '8765432108',
        emergencyContactEmail: 'vikram.sharma@gmail.com',
        
        // Address
        presentAddress: {
          addressLine1: 'Silver Oak Apartments',
          addressLine2: 'B-404, College Road',
          city: 'Nashik',
          state: 'Maharashtra',
          pincode: '422005',
          country: 'India'
        },
        permanentAddress: {
          addressLine1: '45, Model Town',
          addressLine2: 'Near City Mall',
          city: 'Delhi',
          state: 'Delhi',
          pincode: '110001',
          country: 'India',
          sameAsPresentAddress: false
        }
      },
      {
        adminId: 'ADMIN003',
        name: 'Rajesh Kumar Mehta',
        email: 'system@met.edu',
        phone: '9876543202',
        password: commonPassword,
        avatar: 'https://randomuser.me/api/portraits/men/11.jpg',
        role: 'admin',
        
        // Personal details
        gender: 'male',
        dateOfBirth: new Date('1982-04-05'),
        nationality: 'indian',
        aadharNumber: '3456-7890-1234',
        maritalStatus: 'married',
        bloodGroup: 'oPositive',
        religion: 'jainism',
        category: 'general',
        isPhysicallyChallenged: false,
        languages: 'gujarati,hindi,english',
        panNumber: 'CDEFG4567H',
        passportNumber: 'C1234789',
        drivingLicense: 'DL5678901234',
        voterID: 'PQR7654321',
        
        // Academic details
        designation: 'System Administrator',
        department: 'information_technology',
        employeeType: 'permanent',
        experience: '12',
        highestQualification: 'MCA',
        qualificationYear: '2004',
        university: 'Gujarat University',
        specialization: 'Network Administration',
        researchInterests: 'Cloud Computing, Network Security',
        
        // Contact details
        personalEmail: 'rajesh.mehta@gmail.com',
        alternatePhone: '7654321098',
        emergencyContactName: 'Meena Mehta',
        emergencyContactRelation: 'spouse',
        emergencyContactPhone: '7654321097',
        emergencyContactEmail: 'meena.mehta@gmail.com',
        
        // Address
        presentAddress: {
          addressLine1: 'Green Valley Heights',
          addressLine2: 'C-303, Gangapur Road',
          city: 'Nashik',
          state: 'Maharashtra',
          pincode: '422002',
          country: 'India'
        },
        permanentAddress: {
          addressLine1: '78, Satellite Area',
          addressLine2: 'Near Science City',
          city: 'Ahmedabad',
          state: 'Gujarat',
          pincode: '380015',
          country: 'India',
          sameAsPresentAddress: false
        }
      },
      {
        adminId: 'ADMIN004',
        name: 'Priya Deshmukh',
        email: 'priya@met.edu',
        phone: '9876543203',
        password: commonPassword,
        avatar: 'https://randomuser.me/api/portraits/women/15.jpg',
        role: 'admin',
        
        // Personal details
        gender: 'female',
        dateOfBirth: new Date('1990-07-12'),
        nationality: 'indian',
        aadharNumber: '4567-8901-2345',
        maritalStatus: 'single',
        bloodGroup: 'aPositive',
        religion: 'hinduism',
        category: 'sc',
        isPhysicallyChallenged: false,
        languages: 'marathi,hindi,english',
        panNumber: 'DEFGH7890I',
        passportNumber: 'D9870123',
        drivingLicense: 'DL3456789012',
        voterID: 'LMN5432109',
        
        // Academic details
        designation: 'IT Administrator',
        department: 'information_technology',
        employeeType: 'permanent',
        experience: '6',
        highestQualification: 'B.Tech',
        qualificationYear: '2012',
        university: 'Pune University',
        specialization: 'Software Development',
        researchInterests: 'Web Technologies, Mobile Applications',
        
        // Contact details
        personalEmail: 'priya.deshmukh@gmail.com',
        alternatePhone: '9087654321',
        emergencyContactName: 'Sunil Deshmukh',
        emergencyContactRelation: 'father',
        emergencyContactPhone: '9087654320',
        emergencyContactEmail: 'sunil.deshmukh@gmail.com',
        
        // Address
        presentAddress: {
          addressLine1: 'Sunshine Apartments',
          addressLine2: 'D-101, Mahatma Nagar',
          city: 'Nashik',
          state: 'Maharashtra',
          pincode: '422007',
          country: 'India'
        },
        permanentAddress: {
          addressLine1: 'Sunshine Apartments',
          addressLine2: 'D-101, Mahatma Nagar',
          city: 'Nashik',
          state: 'Maharashtra',
          pincode: '422007',
          country: 'India',
          sameAsPresentAddress: true
        }
      }
    ];
    
    // Insert all admin records
    await Admin.insertMany(adminData);
    
    console.log(`Successfully added ${adminData.length} admin records with complete information`);
    mongoose.connection.close();
    
  } catch (error) {
    console.error('Error seeding admin data:', error);
    process.exit(1);
  }
};

createAdminData();