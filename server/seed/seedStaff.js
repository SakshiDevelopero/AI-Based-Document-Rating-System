const mongoose = require('mongoose');
const connectDB = require('../db');
const Staff = require('../models/Staff');
require('dotenv').config();
const bcrypt = require('bcrypt');

const createStaffData = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB');
    
    // Clear existing staff data
    await Staff.deleteMany({});
    console.log('Existing staff records cleared');
    
    // Hash password for security
    const salt = await bcrypt.genSalt(10);
    const commonPassword = await bcrypt.hash('password', salt);
    
    // Array of staff dummy data with ALL fields populated
    const staffData = [
      {
        // Basic Info
        employeeId: 'STAFF00001',
        name: 'John Smith',
        firstName: 'John',
        middleName: '',
        lastName: 'Smith',
        email: 'john.smith@college.edu',
        phone: '9876543210',
        password: commonPassword,
        shortName: 'JS',
        printName: 'JOHN SMITH',
        description: 'Database Specialist',
        displayOrder: 1,
        
        // Personal Details
        gender: 'male',
        dateOfBirth: new Date('1985-03-12'),
        birthPlace: 'Mumbai',
        bloodGroup: 'A+',
        religion: 'Hindu',
        category: 'General',
        maritalStatus: 'Married',
        spouseName: 'Emma Smith',
        nationality: 'Indian',
        languages: 'English,Hindi,Marathi',
        drivingLicense: 'MH12-20080012345',
        voterId: 'ABC1234567',
        
        // Contact Details
        personalEmail: 'johnsmith.personal@gmail.com',
        alternatePhone: '9876543219',
        emergencyContactName: 'Emma Smith',
        emergencyContactPhone: '9876543218',
        emergencyContactRelation: 'Spouse',
        emergencyContactEmail: 'emma.smith@gmail.com',
        
        // Address Information
        presentAddress: {
          addressLine1: '301, Sunshine Apartments',
          addressLine2: 'MG Road',
          city: 'Mumbai',
          district: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
          country: 'India'
        },
        permanentAddress: {
          addressLine1: '301, Sunshine Apartments',
          addressLine2: 'MG Road',
          city: 'Mumbai',
          district: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400001',
          country: 'India',
          sameAsPresentAddress: true
        },
        
        // Employment Details
        department: 'Computer Science',
        designation: 'Assistant Professor',
        role: 'staff',
        joiningDate: new Date('2020-07-15'),
        experience: '5 years',
        teachingExperience: '3 years',
        industryExperience: '2 years',
        specialization: 'Database Management',
        facultyType: 'Regular',
        reportingManager: 'Dr. Priya Patel',
        workLocation: 'Main Campus',
        employeeType: 'Full-Time',
        
        // Education & Qualifications
        highestQualification: 'Ph.D.',
        university: 'MIT University',
        qualificationYear: '2015',
        qualifications: 'Ph.D. in Computer Science (2015)\nM.Tech in Computer Science (2010)\nB.Tech in Computer Engineering (2008)',
        certifications: 'Oracle Certified Professional\nMicrosoft Certified Solutions Expert\nAWS Solutions Architect',
        skills: 'Database Design, Java, Python, Cloud Computing, Machine Learning',
        researchInterests: 'Big Data Analytics, Cloud Databases',
        publications: 'Smith, J. (2018). Modern Database Systems. Journal of Computer Science, 15(2), 45-60.',
        achievements: 'Best Faculty Award 2021\nCorporate Excellence Award 2019',
        
        // Previous Employment
        previousEmployer: 'Tech Solutions Inc.',
        previousDesignation: 'Senior Software Engineer',
        previousExperience: '3 years',
        previousSalary: '950000',
        reasonForLeaving: 'Career growth and opportunity to work in academic environment',
        
        // Documents
        aadharNumber: '1234-5678-9012',
        panNumber: 'ABCDE1234F',
        passportNumber: 'A1234567',
        esiNumber: 'ESI12345678',
        pfNumber: 'PF876543219',
        
        // Banking Details
        accountName: 'John Smith',
        accountNumber: '12345678901234',
        bankName: 'State Bank of India',
        ifscCode: 'SBIN0001234',
        bankBranch: 'Mumbai Main Branch',
        
        // Additional Info
        isPhysicallyChallenged: false,
        physicalChallengeDetails: '',
        additionalInfo: 'Fluent in English, Hindi and Marathi',
        
        status: 'active',
        avatar: 'https://randomuser.me/api/portraits/men/1.jpg',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        // Basic Info
        employeeId: 'STAFF00002',
        name: 'Priya Patel',
        firstName: 'Priya',
        middleName: '',
        lastName: 'Patel',
        email: 'priya.patel@college.edu',
        phone: '9876543211',
        password: commonPassword,
        shortName: 'PP',
        printName: 'PRIYA PATEL',
        description: 'AI & Machine Learning Expert',
        displayOrder: 2,
        
        // Personal Details
        gender: 'female',
        dateOfBirth: new Date('1980-11-08'),
        birthPlace: 'Ahmedabad',
        bloodGroup: 'B+',
        religion: 'Hindu',
        category: 'General',
        maritalStatus: 'Married',
        spouseName: 'Rahul Patel',
        nationality: 'Indian',
        languages: 'English,Hindi,Gujarati',
        drivingLicense: 'GJ01-20050034567',
        voterId: 'DEF7654321',
        
        // Contact Details
        personalEmail: 'priya.personal@gmail.com',
        alternatePhone: '9876543220',
        emergencyContactName: 'Rahul Patel',
        emergencyContactPhone: '9876543221',
        emergencyContactRelation: 'Spouse',
        emergencyContactEmail: 'rahul.patel@gmail.com',
        
        // Address Information
        presentAddress: {
          addressLine1: '502, Royal Heights',
          addressLine2: 'Civil Lines',
          city: 'Pune',
          district: 'Pune',
          state: 'Maharashtra',
          pincode: '411001',
          country: 'India'
        },
        permanentAddress: {
          addressLine1: '45, Krishna Nagar',
          addressLine2: 'Near Station',
          city: 'Ahmedabad',
          district: 'Ahmedabad',
          state: 'Gujarat',
          pincode: '380001',
          country: 'India',
          sameAsPresentAddress: false
        },
        
        // Employment Details
        department: 'Computer Science',
        designation: 'Associate Professor',
        role: 'hod',
        joiningDate: new Date('2015-05-20'),
        experience: '10 years',
        teachingExperience: '5 years',
        industryExperience: '5 years',
        specialization: 'Machine Learning',
        facultyType: 'Regular',
        reportingManager: 'Dr. Rajesh Kumar',
        workLocation: 'Main Campus',
        employeeType: 'Full-Time',
        
        // Education & Qualifications
        highestQualification: 'Ph.D.',
        university: 'Stanford University',
        qualificationYear: '2013',
        qualifications: 'Ph.D. in Computer Science (2013)\nM.S. in Computer Science (2008)\nB.Tech in Information Technology (2005)',
        certifications: 'Google Cloud Certified Professional\nMachine Learning Specialist\nAdvanced Deep Learning Certification',
        skills: 'Machine Learning, AI, Deep Learning, Python, TensorFlow, PyTorch, Cloud Computing',
        researchInterests: 'Deep Learning, Natural Language Processing, Computer Vision',
        publications: 'Patel, P. (2020). Advances in Neural Networks. AI Journal, 8(3), 112-128.',
        achievements: 'Outstanding Research Award 2019\nBest Paper Award at IEEE Conference 2018',
        
        // Previous Employment
        previousEmployer: 'Google Research',
        previousDesignation: 'Research Scientist',
        previousExperience: '5 years',
        previousSalary: '1800000',
        reasonForLeaving: 'Wanted to contribute to academic research and teaching',
        
        // Documents
        aadharNumber: '2345-6789-0123',
        panNumber: 'BCDFE2345G',
        passportNumber: 'B2345678',
        esiNumber: 'ESI23456789',
        pfNumber: 'PF765432108',
        
        // Banking Details
        accountName: 'Priya Patel',
        accountNumber: '23456789012345',
        bankName: 'HDFC Bank',
        ifscCode: 'HDFC0002345',
        bankBranch: 'Pune Main Branch',
        
        // Additional Info
        isPhysicallyChallenged: false,
        physicalChallengeDetails: '',
        additionalInfo: 'Published 15 research papers in international journals',
        
        status: 'active',
        avatar: 'https://randomuser.me/api/portraits/women/2.jpg',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        // Basic Info
        employeeId: 'STAFF00003',
        name: 'Rajesh Kumar',
        firstName: 'Rajesh',
        middleName: '',
        lastName: 'Kumar',
        email: 'rajesh.kumar@college.edu',
        phone: '9876543212',
        password: commonPassword,
        shortName: 'RK',
        printName: 'RAJESH KUMAR',
        description: 'Networking & Security Specialist',
        displayOrder: 3,
        
        // Personal Details
        gender: 'male',
        dateOfBirth: new Date('1975-06-15'),
        birthPlace: 'Delhi',
        bloodGroup: 'O+',
        religion: 'Hindu',
        category: 'OBC',
        maritalStatus: 'Married',
        spouseName: 'Sunita Kumar',
        nationality: 'Indian',
        languages: 'English,Hindi,Punjabi',
        drivingLicense: 'DL-0720100098765',
        voterId: 'GHI9876543',
        
        // Contact Details
        personalEmail: 'rajesh.personal@gmail.com',
        alternatePhone: '9876543222',
        emergencyContactName: 'Sunita Kumar',
        emergencyContactPhone: '9876543223',
        emergencyContactRelation: 'Spouse',
        emergencyContactEmail: 'sunita.kumar@gmail.com',
        
        // Address Information
        presentAddress: {
          addressLine1: '703, Green Valley Apartments',
          addressLine2: 'Andheri West',
          city: 'Mumbai',
          district: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400053',
          country: 'India'
        },
        permanentAddress: {
          addressLine1: '703, Green Valley Apartments',
          addressLine2: 'Andheri West',
          city: 'Mumbai',
          district: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400053',
          country: 'India',
          sameAsPresentAddress: true
        },
        
        // Employment Details
        department: 'Information Technology',
        designation: 'Professor',
        role: 'staff',
        joiningDate: new Date('2010-08-10'),
        experience: '15 years',
        teachingExperience: '7 years',
        industryExperience: '8 years',
        specialization: 'Networking',
        facultyType: 'Regular',
        reportingManager: 'Dr. Sarah Khan',
        workLocation: 'Main Campus',
        employeeType: 'Full-Time',
        
        // Education & Qualifications
        highestQualification: 'Ph.D.',
        university: 'IIT Delhi',
        qualificationYear: '2005',
        qualifications: 'Ph.D. in Computer Networks (2005)\nM.Tech in Computer Engineering (2000)\nB.E. in Electronics (1998)',
        certifications: 'Cisco Certified Network Professional (CCNP)\nCisco Certified Design Professional (CCDP)\nCompTIA Network+',
        skills: 'Network Design, Network Security, IoT, Cloud Networking, SDN, NFV',
        researchInterests: 'Network Security, IoT Security, Distributed Systems',
        publications: 'Kumar, R. (2019). Secure IoT Architectures. Journal of Network Security, 12(4), 78-92.',
        achievements: '2 Patents in Network Security\nNetworking Excellence Award 2017',
        
        // Previous Employment
        previousEmployer: 'Cisco Systems',
        previousDesignation: 'Network Engineer',
        previousExperience: '8 years',
        previousSalary: '1600000',
        reasonForLeaving: 'Academic interest and research opportunities',
        
        // Documents
        aadharNumber: '3456-7890-1234',
        panNumber: 'CDEFG3456H',
        passportNumber: 'C3456789',
        esiNumber: 'ESI34567890',
        pfNumber: 'PF654321097',
        
        // Banking Details
        accountName: 'Rajesh Kumar',
        accountNumber: '34567890123456',
        bankName: 'ICICI Bank',
        ifscCode: 'ICIC0003456',
        bankBranch: 'Mumbai Andheri Branch',
        
        // Additional Info
        isPhysicallyChallenged: false,
        physicalChallengeDetails: '',
        additionalInfo: 'Has filed 2 patents in network security domain',
        
        status: 'active',
        avatar: 'https://randomuser.me/api/portraits/men/3.jpg',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        // Basic Info
        employeeId: 'STAFF00004',
        name: 'Sarah Khan',
        firstName: 'Sarah',
        middleName: '',
        lastName: 'Khan',
        email: 'sarah.khan@college.edu',
        phone: '9876543213',
        password: commonPassword,
        shortName: 'SK',
        printName: 'SARAH KHAN',
        description: 'Training & Placement Officer',
        displayOrder: 4,
        
        // Personal Details
        gender: 'female',
        dateOfBirth: new Date('1988-09-25'),
        birthPlace: 'Hyderabad',
        bloodGroup: 'AB+',
        religion: 'Muslim',
        category: 'General',
        maritalStatus: 'Single',
        spouseName: '',
        nationality: 'Indian',
        languages: 'English,Hindi,Urdu,Telugu',
        drivingLicense: 'AP09-20100054321',
        voterId: 'JKL5432109',
        
        // Contact Details
        personalEmail: 'sarah.personal@gmail.com',
        alternatePhone: '9876543224',
        emergencyContactName: 'Imran Khan',
        emergencyContactPhone: '9876543225',
        emergencyContactRelation: 'Brother',
        emergencyContactEmail: 'imran.khan@gmail.com',
        
        // Address Information
        presentAddress: {
          addressLine1: '201, Skyline Towers',
          addressLine2: 'Bandra East',
          city: 'Mumbai',
          district: 'Mumbai',
          state: 'Maharashtra',
          pincode: '400051',
          country: 'India'
        },
        permanentAddress: {
          addressLine1: '78, Old City',
          addressLine2: 'Near Charminar',
          city: 'Hyderabad',
          district: 'Hyderabad',
          state: 'Telangana',
          pincode: '500002',
          country: 'India',
          sameAsPresentAddress: false
        },
        
        // Employment Details
        department: 'Training & Placement',
        designation: 'TPO Officer',
        role: 'tpo',
        joiningDate: new Date('2018-04-12'),
        experience: '7 years',
        teachingExperience: '3 years',
        industryExperience: '4 years',
        specialization: 'Corporate Relations',
        facultyType: 'Administrative',
        reportingManager: 'Dr. David Sharma',
        workLocation: 'Main Campus',
        employeeType: 'Full-Time',
        
        // Education & Qualifications
        highestQualification: 'MBA',
        university: 'IIM Ahmedabad',
        qualificationYear: '2016',
        qualifications: 'MBA in HR (2016)\nB.Tech in Computer Science (2010)',
        certifications: 'Certified HR Professional\nCertified Placement Officer\nCareer Counselling Certification',
        skills: 'Corporate Relations, Student Mentoring, Career Counselling, HR Management, Soft Skills Training',
        researchInterests: 'Employability Enhancement, Industry-Academia Interface',
        publications: 'Khan, S. (2022). Bridging the Industry-Academia Gap. HR Journal, 5(2), 35-48.',
        achievements: 'Achieved 98% placement rate for 2023 batch\nBest TPO Award 2022',
        
        // Previous Employment
        previousEmployer: 'TCS',
        previousDesignation: 'HR Manager',
        previousExperience: '4 years',
        previousSalary: '1200000',
        reasonForLeaving: 'Better opportunity in academic environment',
        
        // Documents
        aadharNumber: '4567-8901-2345',
        panNumber: 'DEFGH4567I',
        passportNumber: 'D4567890',
        esiNumber: 'ESI45678901',
        pfNumber: 'PF543210986',
        
        // Banking Details
        accountName: 'Sarah Khan',
        accountNumber: '45678901234567',
        bankName: 'Axis Bank',
        ifscCode: 'UTIB0004567',
        bankBranch: 'Mumbai Bandra Branch',
        
        // Additional Info
        isPhysicallyChallenged: false,
        physicalChallengeDetails: '',
        additionalInfo: 'Fluent in English, Hindi, Urdu and Telugu',
        
        status: 'active',
        avatar: 'https://randomuser.me/api/portraits/women/4.jpg',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        // Basic Info
        employeeId: 'STAFF00005',
        name: 'David John Sharma',
        firstName: 'David',
        middleName: 'John',
        lastName: 'Sharma',
        email: 'david.sharma@college.edu',
        phone: '9876543214',
        password: commonPassword,
        shortName: 'DS',
        printName: 'DAVID J. SHARMA',
        description: 'Electronics Engineering Specialist',
        displayOrder: 5,
        
        // Personal Details
        gender: 'male',
        dateOfBirth: new Date('1990-02-14'),
        birthPlace: 'Bangalore',
        bloodGroup: 'A-',
        religion: 'Christian',
        category: 'General',
        maritalStatus: 'Married',
        spouseName: 'Maria Sharma',
        nationality: 'Indian',
        languages: 'English,Hindi,Kannada',
        drivingLicense: 'KA04-20120087654',
        voterId: 'MNO8765432',
        
        // Contact Details
        personalEmail: 'david.personal@gmail.com',
        alternatePhone: '9876543226',
        emergencyContactName: 'Maria Sharma',
        emergencyContactPhone: '9876543227',
        emergencyContactRelation: 'Spouse',
        emergencyContactEmail: 'maria.sharma@gmail.com',
        
        // Address Information
        presentAddress: {
          addressLine1: '401, Harmony Heights',
          addressLine2: 'Koramangala',
          city: 'Bangalore',
          district: 'Bangalore',
          state: 'Karnataka',
          pincode: '560034',
          country: 'India'
        },
        permanentAddress: {
          addressLine1: '401, Harmony Heights',
          addressLine2: 'Koramangala',
          city: 'Bangalore',
          district: 'Bangalore',
          state: 'Karnataka',
          pincode: '560034',
          country: 'India',
          sameAsPresentAddress: true
        },
        
        // Employment Details
        department: 'Electronics Engineering',
        designation: 'Assistant Professor',
        role: 'staff',
        joiningDate: new Date('2019-06-01'),
        experience: '6 years',
        teachingExperience: '3 years',
        industryExperience: '3 years',
        specialization: 'VLSI Design',
        facultyType: 'Regular',
        reportingManager: 'Dr. Rajesh Kumar',
        workLocation: 'Main Campus',
        employeeType: 'Full-Time',
        
        // Education & Qualifications
        highestQualification: 'Ph.D.',
        university: 'IISc Bangalore',
        qualificationYear: '2018',
        qualifications: 'Ph.D. in Electronics (2018)\nM.Tech in VLSI Design (2014)\nB.E. in Electronics & Communication (2012)',
        certifications: 'Cadence Certified VLSI Designer\nXilinx FPGA Design Certification\nAutodesk Circuit Designer',
        skills: 'VLSI Design, Digital Circuit Design, Microprocessor Architecture, FPGA Programming, Embedded Systems',
        researchInterests: 'Low-power VLSI, IoT Hardware, Quantum Computing Hardware',
        publications: 'Sharma, D.J. (2021). Low-power VLSI for IoT. IEEE Journal of VLSI, 9(1), 23-37.',
        achievements: 'Young Scientist Award 2020\nBest Innovation Award at VLSI Conference 2019',
        
        // Previous Employment
        previousEmployer: 'Intel India',
        previousDesignation: 'Hardware Engineer',
        previousExperience: '3 years',
        previousSalary: '1300000',
        reasonForLeaving: 'Passion for teaching and research opportunities',
        
        // Documents
        aadharNumber: '5678-9012-3456',
        panNumber: 'EFGHI5678J',
        passportNumber: 'E5678901',
        esiNumber: 'ESI56789012',
        pfNumber: 'PF432109875',
        
        // Banking Details
        accountName: 'David John Sharma',
        accountNumber: '56789012345678',
        bankName: 'Canara Bank',
        ifscCode: 'CNRB0005678',
        bankBranch: 'Bangalore Koramangala Branch',
        
        // Additional Info
        isPhysicallyChallenged: false,
        physicalChallengeDetails: '',
        additionalInfo: 'Worked on several government-funded research projects',
        
        status: 'active',
        avatar: 'https://randomuser.me/api/portraits/men/5.jpg',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        // Basic Info
        employeeId: 'STAFF00006',
        name: 'Anjali Verma',
        firstName: 'Anjali',
        middleName: 'Rohit',
        lastName: 'Verma',
        email: 'anjali.verma@college.edu',
        phone: '9876543215',
        password: commonPassword,
        shortName: 'AV',
        printName: 'ANJALI R. VERMA',
        description: 'Mathematics Professor',
        displayOrder: 6,
        
        // Personal Details
        gender: 'female',
        dateOfBirth: new Date('1986-12-03'),
        birthPlace: 'Jaipur',
        bloodGroup: 'B-',
        religion: 'Hindu',
        category: 'General',
        maritalStatus: 'Married',
        spouseName: 'Rohit Verma',
        nationality: 'Indian',
        languages: 'English,Hindi,Rajasthani',
        drivingLicense: 'RJ14-20070023456',
        voterId: 'PQR2345678',
        
        // Contact Details
        personalEmail: 'anjali.personal@gmail.com',
        alternatePhone: '9876543228',
        emergencyContactName: 'Rohit Verma',
        emergencyContactPhone: '9876543229',
        emergencyContactRelation: 'Spouse',
        emergencyContactEmail: 'rohit.verma@gmail.com',
        
        // Address Information
        presentAddress: {
          addressLine1: '202, Ganges Apartment',
          addressLine2: 'Model Colony',
          city: 'Pune',
          district: 'Pune',
          state: 'Maharashtra',
          pincode: '411016',
          country: 'India'
        },
        permanentAddress: {
          addressLine1: '56, Vaishali Nagar',
          addressLine2: 'Near Central Park',
          city: 'Jaipur',
          district: 'Jaipur',
          state: 'Rajasthan',
          pincode: '302021',
          country: 'India',
          sameAsPresentAddress: false
        },
        
        // Employment Details
        department: 'Mathematics',
        designation: 'Associate Professor',
        role: 'staff',
        joiningDate: new Date('2017-07-15'),
        experience: '9 years',
        teachingExperience: '9 years',
        industryExperience: '0 years',
        specialization: 'Applied Mathematics',
        facultyType: 'Regular',
        reportingManager: 'Dr. Rajesh Kumar',
        workLocation: 'Main Campus',
        employeeType: 'Full-Time',
        
        // Education & Qualifications
        highestQualification: 'Ph.D.',
        university: 'Delhi University',
        qualificationYear: '2016',
        qualifications: 'Ph.D. in Mathematics (2016)\nM.Sc. in Mathematics (2010)\nB.Sc. in Mathematics (2008)',
        certifications: 'Advanced Statistical Analysis\nData Science Foundations\nMathematical Modeling',
        skills: 'Statistical Analysis, Mathematical Modeling, Discrete Mathematics, Optimization Techniques',
        researchInterests: 'Graph Theory, Numerical Analysis, Mathematical Modeling',
        publications: 'Verma, A.R. (2020). Applications of Graph Theory in Network Design. Mathematics Journal, 42(3), 156-170.',
        achievements: 'Best Mathematics Teacher Award 2022\nExcellence in Research Award 2019',
        
        // Previous Employment
        previousEmployer: "St. Xavier's College",
        previousDesignation: 'Assistant Professor',
        previousExperience: '5 years',
        previousSalary: '850000',
        reasonForLeaving: 'Better growth opportunities and research facilities',
        
        // Documents
        aadharNumber: '6789-0123-4567',
        panNumber: 'FGHIJ6789K',
        passportNumber: 'F6789012',
        esiNumber: 'ESI67890123',
        pfNumber: 'PF321098764',
        
        // Banking Details
        accountName: 'Anjali Verma',
        accountNumber: '67890123456789',
        bankName: 'Punjab National Bank',
        ifscCode: 'PUNB0006789',
        bankBranch: 'Pune Model Colony Branch',
        
        // Additional Info
        isPhysicallyChallenged: false,
        physicalChallengeDetails: '',
        additionalInfo: 'Published a textbook on Applied Mathematics for Engineering',
        
        status: 'active',
        avatar: 'https://randomuser.me/api/portraits/women/6.jpg',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        // Basic Info
        employeeId: 'STAFF00007',
        name: 'Suresh Iyer',
        firstName: 'Suresh',
        middleName: '',
        lastName: 'Iyer',
        email: 'suresh.iyer@college.edu',
        phone: '9876543216',
        password: commonPassword,
        shortName: 'SI',
        printName: 'SURESH IYER',
        description: 'Physics Department Head',
        displayOrder: 7,
        
        // Personal Details
        gender: 'male',
        dateOfBirth: new Date('1972-05-22'),
        birthPlace: 'Chennai',
        bloodGroup: 'O-',
        religion: 'Hindu',
        category: 'General',
        maritalStatus: 'Married',
        spouseName: 'Lakshmi Iyer',
        nationality: 'Indian',
        languages: 'English,Tamil,Hindi',
        drivingLicense: 'TN07-19950012345',
        voterId: 'STU3456789',
        
        // Contact Details
        personalEmail: 'suresh.personal@gmail.com',
        alternatePhone: '9876543230',
        emergencyContactName: 'Lakshmi Iyer',
        emergencyContactPhone: '9876543231',
        emergencyContactRelation: 'Spouse',
        emergencyContactEmail: 'lakshmi.iyer@gmail.com',
        
        // Address Information
        presentAddress: {
          addressLine1: '501, Nilgiri Apartments',
          addressLine2: 'Kothrud',
          city: 'Pune',
          district: 'Pune',
          state: 'Maharashtra',
          pincode: '411038',
          country: 'India'
        },
        permanentAddress: {
          addressLine1: '24, Besant Nagar',
          addressLine2: 'Near Beach Road',
          city: 'Chennai',
          district: 'Chennai',
          state: 'Tamil Nadu',
          pincode: '600090',
          country: 'India',
          sameAsPresentAddress: false
        },
        
        // Employment Details
        department: 'Physics',
        designation: 'Professor',
        role: 'hod',
        joiningDate: new Date('2012-06-15'),
        experience: '25 years',
        teachingExperience: '20 years',
        industryExperience: '5 years',
        specialization: 'Theoretical Physics',
        facultyType: 'Regular',
        reportingManager: 'Dr. David Sharma',
        workLocation: 'Main Campus',
        employeeType: 'Full-Time',
        
        // Education & Qualifications
        highestQualification: 'Ph.D.',
        university: 'IIT Madras',
        qualificationYear: '1998',
        qualifications: 'Ph.D. in Physics (1998)\nM.Sc. in Physics (1995)\nB.Sc. in Physics (1993)',
        certifications: 'Advanced Quantum Physics\nParticle Physics Research\nAcademic Leadership Certificate',
        skills: 'Quantum Mechanics, Statistical Physics, Electrodynamics, Mathematical Physics',
        researchInterests: 'Quantum Field Theory, String Theory, Particle Physics',
        publications: 'Iyer, S. (2018). Recent Developments in String Theory. Physics Review, 88(4), 345-360.',
        achievements: 'Lifetime Achievement Award in Physics Education 2020\nBest Research Paper Award 2016',
        
        // Previous Employment
        previousEmployer: 'BARC',
        previousDesignation: 'Scientific Officer',
        previousExperience: '5 years',
        previousSalary: '950000',
        reasonForLeaving: 'To focus on academic research and teaching',
        
        // Documents
        aadharNumber: '7890-1234-5678',
        panNumber: 'GHIJK7890L',
        passportNumber: 'G7890123',
        esiNumber: 'ESI78901234',
        pfNumber: 'PF210987653',
        
        // Banking Details
        accountName: 'Suresh Iyer',
        accountNumber: '78901234567890',
        bankName: 'Bank of India',
        ifscCode: 'BKID0007890',
        bankBranch: 'Pune Kothrud Branch',
        
        // Additional Info
        isPhysicallyChallenged: false,
        physicalChallengeDetails: '',
        additionalInfo: 'Author of two widely used Physics textbooks',
        
        status: 'active',
        avatar: 'https://randomuser.me/api/portraits/men/7.jpg',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        // Basic Info
        employeeId: 'STAFF00008',
        name: 'Meena Desai',
        firstName: 'Meena',
        middleName: 'Prakash',
        lastName: 'Desai',
        email: 'meena.desai@college.edu',
        phone: '9876543217',
        password: commonPassword,
        shortName: 'MD',
        printName: 'MEENA P. DESAI',
        description: 'Chemistry Specialist',
        displayOrder: 8,
        
        // Personal Details
        gender: 'female',
        dateOfBirth: new Date('1984-08-14'),
        birthPlace: 'Nashik',
        bloodGroup: 'AB-',
        religion: 'Hindu',
        category: 'OBC',
        maritalStatus: 'Divorced',
        spouseName: '',
        nationality: 'Indian',
        languages: 'English,Marathi,Hindi',
        drivingLicense: 'MH15-20050045678',
        voterId: 'VWX4567890',
        
        // Contact Details
        personalEmail: 'meena.personal@gmail.com',
        alternatePhone: '9876543232',
        emergencyContactName: 'Prakash Desai',
        emergencyContactPhone: '9876543233',
        emergencyContactRelation: 'Father',
        emergencyContactEmail: 'prakash.desai@gmail.com',
        
        // Address Information
        presentAddress: {
          addressLine1: '304, Panchvati Apartments',
          addressLine2: 'College Road',
          city: 'Nashik',
          district: 'Nashik',
          state: 'Maharashtra',
          pincode: '422005',
          country: 'India'
        },
        permanentAddress: {
          addressLine1: '304, Panchvati Apartments',
          addressLine2: 'College Road',
          city: 'Nashik',
          district: 'Nashik',
          state: 'Maharashtra',
          pincode: '422005',
          country: 'India',
          sameAsPresentAddress: true
        },
        
        // Employment Details
        department: 'Chemistry',
        designation: 'Assistant Professor',
        role: 'staff',
        joiningDate: new Date('2016-12-01'),
        experience: '8 years',
        teachingExperience: '6 years',
        industryExperience: '2 years',
        specialization: 'Organic Chemistry',
        facultyType: 'Regular',
        reportingManager: 'Dr. Suresh Iyer',
        workLocation: 'Main Campus',
        employeeType: 'Full-Time',
        
        // Education & Qualifications
        highestQualification: 'Ph.D.',
        university: 'Pune University',
        qualificationYear: '2015',
        qualifications: 'Ph.D. in Chemistry (2015)\nM.Sc. in Organic Chemistry (2009)\nB.Sc. in Chemistry (2007)',
        certifications: 'Laboratory Safety Certification\nAdvanced Analytical Techniques\nResearch Methodology',
        skills: 'Organic Synthesis, Spectroscopy, Chromatography, Green Chemistry, Chemical Analysis',
        researchInterests: 'Medicinal Chemistry, Green Synthesis Methods, Sustainable Chemistry',
        publications: 'Desai, M.P. (2019). Green Synthesis of Pharmaceutical Intermediates. Journal of Organic Chemistry, 22(2), 78-93.',
        achievements: 'Young Chemist Award 2018\nBest Chemistry Faculty Award 2020',
        
        // Previous Employment
        previousEmployer: 'Sun Pharma',
        previousDesignation: 'Research Chemist',
        previousExperience: '2 years',
        previousSalary: '780000',
        reasonForLeaving: 'To pursue academic career',
        
        // Documents
        aadharNumber: '8901-2345-6789',
        panNumber: 'HIJKL8901M',
        passportNumber: 'H8901234',
        esiNumber: 'ESI89012345',
        pfNumber: 'PF109876542',
        
        // Banking Details
        accountName: 'Meena Desai',
        accountNumber: '89012345678901',
        bankName: 'Union Bank of India',
        ifscCode: 'UBIN0008901',
        bankBranch: 'Nashik College Road Branch',
        
        // Additional Info
        isPhysicallyChallenged: false,
        physicalChallengeDetails: '',
        additionalInfo: 'Conducts chemistry workshops for school students',
        
        status: 'active',
        avatar: 'https://randomuser.me/api/portraits/women/8.jpg',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        // Basic Info
        employeeId: 'STAFF00009',
        name: 'Ajay Malhotra',
        firstName: 'Ajay',
        middleName: 'Singh',
        lastName: 'Malhotra',
        email: 'ajay.malhotra@college.edu',
        phone: '9876543218',
        password: commonPassword,
        shortName: 'AM',
        printName: 'AJAY S. MALHOTRA',
        description: 'Mechanical Engineering Expert',
        displayOrder: 9,
        
        // Personal Details
        gender: 'male',
        dateOfBirth: new Date('1982-10-05'),
        birthPlace: 'Chandigarh',
        bloodGroup: 'A+',
        religion: 'Sikh',
        category: 'General',
        maritalStatus: 'Married',
        spouseName: 'Simran Malhotra',
        nationality: 'Indian',
        languages: 'English,Hindi,Punjabi',
        drivingLicense: 'CH01-20020034567',
        voterId: 'YZA5678901',
        
        // Contact Details
        personalEmail: 'ajay.personal@gmail.com',
        alternatePhone: '9876543234',
        emergencyContactName: 'Simran Malhotra',
        emergencyContactPhone: '9876543235',
        emergencyContactRelation: 'Spouse',
        emergencyContactEmail: 'simran.malhotra@gmail.com',
        
        // Address Information
        presentAddress: {
          addressLine1: '402, Silver Springs',
          addressLine2: 'Aundh Road',
          city: 'Pune',
          district: 'Pune',
          state: 'Maharashtra',
          pincode: '411007',
          country: 'India'
        },
        permanentAddress: {
          addressLine1: '67, Sector 18',
          addressLine2: 'Near City Park',
          city: 'Chandigarh',
          district: 'Chandigarh',
          state: 'Punjab',
          pincode: '160018',
          country: 'India',
          sameAsPresentAddress: false
        },
        
        // Employment Details
        department: 'Mechanical Engineering',
        designation: 'Associate Professor',
        role: 'staff',
        joiningDate: new Date('2014-08-01'),
        experience: '12 years',
        teachingExperience: '8 years',
        industryExperience: '4 years',
        specialization: 'Thermal Engineering',
        facultyType: 'Regular',
        reportingManager: 'Dr. Priya Patel',
        workLocation: 'Main Campus',
        employeeType: 'Full-Time',
        
        // Education & Qualifications
        highestQualification: 'Ph.D.',
        university: 'IIT Roorkee',
        qualificationYear: '2014',
        qualifications: 'Ph.D. in Mechanical Engineering (2014)\nM.Tech in Thermal Engineering (2007)\nB.Tech in Mechanical Engineering (2005)',
        certifications: 'HVAC Design Professional\nAutodesk Certified Professional\nEnergy Efficiency Expert',
        skills: 'CAD/CAM, Thermal Systems Design, CFD, Renewable Energy Systems, Robotics',
        researchInterests: 'Energy Efficient Systems, Thermal Energy Storage, Refrigeration',
        publications: 'Malhotra, A.S. (2021). Advancements in Thermal Energy Storage. Journal of Mechanical Engineering, 14(3), 210-225.',
        achievements: 'Filed patent for energy-efficient cooling system\nNational Design Award 2019',
        
        // Previous Employment
        previousEmployer: 'L&T',
        previousDesignation: 'Design Engineer',
        previousExperience: '4 years',
        previousSalary: '920000',
        reasonForLeaving: 'To pursue academic and research interests',
        
        // Documents
        aadharNumber: '9012-3456-7890',
        panNumber: 'IJKLM9012N',
        passportNumber: 'J9012345',
        esiNumber: 'ESI90123456',
        pfNumber: 'PF098765431',
        
        // Banking Details
        accountName: 'Ajay Singh Malhotra',
        accountNumber: '90123456789012',
        bankName: 'State Bank of India',
        ifscCode: 'SBIN0009012',
        bankBranch: 'Pune Aundh Branch',
        
        // Additional Info
        isPhysicallyChallenged: false,
        physicalChallengeDetails: '',
        additionalInfo: 'Technical consultant for two start-ups in renewable energy sector',
        
        status: 'active',
        avatar: 'https://randomuser.me/api/portraits/men/9.jpg',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        // Basic Info
        employeeId: 'STAFF00010',
        name: 'Radhika Menon',
        firstName: 'Radhika',
        middleName: '',
        lastName: 'Menon',
        email: 'radhika.menon@college.edu',
        phone: '9876543219',
        password: commonPassword,
        shortName: 'RM',
        printName: 'RADHIKA MENON',
        description: 'Library Sciences Head',
        displayOrder: 10,
        
        // Personal Details
        gender: 'female',
        dateOfBirth: new Date('1978-04-18'),
        birthPlace: 'Kochi',
        bloodGroup: 'B+',
        religion: 'Hindu',
        category: 'General',
        maritalStatus: 'Single',
        spouseName: '',
        nationality: 'Indian',
        languages: 'English,Malayalam,Hindi,Tamil',
        drivingLicense: 'KL07-20000056789',
        voterId: 'BCD6789012',
        
        // Contact Details
        personalEmail: 'radhika.personal@gmail.com',
        alternatePhone: '9876543236',
        emergencyContactName: 'Arun Menon',
        emergencyContactPhone: '9876543237',
        emergencyContactRelation: 'Brother',
        emergencyContactEmail: 'arun.menon@gmail.com',
        
        // Address Information
        presentAddress: {
          addressLine1: '205, Riverdale Apartments',
          addressLine2: 'Baner Road',
          city: 'Pune',
          district: 'Pune',
          state: 'Maharashtra',
          pincode: '411045',
          country: 'India'
        },
        permanentAddress: {
          addressLine1: '42, Panampilly Nagar',
          addressLine2: 'Near Marine Drive',
          city: 'Kochi',
          district: 'Ernakulam',
          state: 'Kerala',
          pincode: '682036',
          country: 'India',
          sameAsPresentAddress: false
        },
        
        // Employment Details
        department: 'Library Sciences',
        designation: 'Chief Librarian',
        role: 'staff',
        joiningDate: new Date('2013-01-15'),
        experience: '15 years',
        teachingExperience: '5 years',
        industryExperience: '10 years',
        specialization: 'Digital Library Management',
        facultyType: 'Administrative',
        reportingManager: 'Dr. David Sharma',
        workLocation: 'Main Campus',
        employeeType: 'Full-Time',
        
        // Education & Qualifications
        highestQualification: 'Ph.D.',
        university: 'Delhi University',
        qualificationYear: '2012',
        qualifications: 'Ph.D. in Library Science (2012)\nM.Lib. in Library Science (2006)\nB.Lib. in Library Science (2004)',
        certifications: 'Digital Library Management\nInformation Science Specialist\nData Archiving Professional',
        skills: 'Library Management Systems, Database Management, Digital Archiving, Research Methodology',
        researchInterests: 'Digital Libraries, Information Retrieval Systems, Knowledge Management',
        publications: 'Menon, R. (2022). Digital Transformation of Academic Libraries. Library Science Journal, 25(4), 112-128.',
        achievements: 'Best Library Award 2021 for the institution\nInnovative Librarian Award 2018',
        
        // Previous Employment
        previousEmployer: 'National Library',
        previousDesignation: 'Senior Librarian',
        previousExperience: '8 years',
        previousSalary: '880000',
        reasonForLeaving: 'To lead academic library and implement modern systems',
        
        // Documents
        aadharNumber: '0123-4567-8901',
        panNumber: 'JKLMN0123O',
        passportNumber: 'K0123456',
        esiNumber: 'ESI01234567',
        pfNumber: 'PF987654320',
        
        // Banking Details
        accountName: 'Radhika Menon',
        accountNumber: '01234567890123',
        bankName: 'Federal Bank',
        ifscCode: 'FDRL0001234',
        bankBranch: 'Pune Baner Branch',
        
        // Additional Info
        isPhysicallyChallenged: true,
        physicalChallengeDetails: 'Mild hearing impairment',
        additionalInfo: 'Developed custom digital cataloging system used by multiple institutions',
        
        status: 'active',
        avatar: 'https://randomuser.me/api/portraits/women/10.jpg',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];
    
    // Insert all staff records
    await Staff.insertMany(staffData);
    
    console.log(`Successfully added ${staffData.length} staff records with complete information`);
    mongoose.connection.close();
    
  } catch (error) {
    console.error('Error seeding staff data:', error);
    process.exit(1);
  }
};

createStaffData();