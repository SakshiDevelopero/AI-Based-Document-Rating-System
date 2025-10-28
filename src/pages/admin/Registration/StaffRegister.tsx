import React, { useState, useRef, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  FileText,
  User,
  Phone,
  MapPin,
  GraduationCap,
  Briefcase,
  File,
  CreditCard,
  Settings,
  Camera,
  UserCircle,
  X,
  Search,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DatePicker } from "@/components/ui/date-picker";
import { toast } from "sonner";
import DashboardLayout from '@/components/layout/DashboardLayout';
import axios from 'axios';

interface FormData {
  employment: {
    employeeId: string;
    joiningDate: Date | null;
    designation: string;
    employmentType: string;
    department: string;
    reportingManager: string;
    status: string;
  };
  personal: {
    firstName: string;
    middleName: string;
    lastName: string;
    dateOfBirth: Date | null;
    gender: string;
    bloodGroup: string;
    nationality: string;
    religion: string;
    category: string;
    maritalStatus: string;
    spouseName: string;
    photo: string | null;
    physicallyChallenged: string;
    languagesKnown: string[];
    passportNumber: string;
    drivingLicense: string;
    voterId: string;
    researchInterests: string;
  };
  contact: {
    personalEmail: string;
    phoneNumber: string;
    alternatePhone: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
    emergencyContactRelation: string;
  };
  address: {
    present: {
      addressLine1: string;
      addressLine2: string;
      city: string;
      district: string;
      state: string;
      pinCode: string;
    };
    permanent: {
      addressLine1: string;
      addressLine2: string;
      city: string;
      district: string;
      state: string;
      pinCode: string;
    };
    sameAsPresentAddress: boolean;
  };
  education: {
    highestQualification: string;
    specialization: string;
    university: string;
    yearOfPassing: string;
    percentage: string;
    otherQualifications: string;
  };
  experience: {
    totalExperience: string;
    teachingExperience: string;
    industryExperience: string;
    previousEmployer: string;
    previousDesignation: string;
    previousSalary: string;
    reasonForLeaving: string;
  };
  documents: {
    aadharNumber: string;
    panNumber: string;
    esiNumber: string;
    pfNumber: string;
    aadharCard: File | null;
    panCard: File | null;
    resumeCV: File | null;
    certificates: File | null;
  };
  banking: {
    accountHolderName: string;
    accountNumber: string;
    bankName: string;
    ifscCode: string;
    branchName: string;
  };
  other: {
    skills: string;
    achievements: string;
    publications: string;
    additionalNotes: string;
    confirmAccuracy: boolean;
    consentDataProcessing: boolean;
  };
}

const StaffRegistrationForm: React.FC = () => {
  // State definitions remain mostly the same...
  const [activeTab, setActiveTab] = useState("employment");
  const [progress, setProgress] = useState(0);
  const [photoURL, setPhotoURL] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || '';

  const [formData, setFormData] = useState<FormData>({
    employment: {
      employeeId: "", // Will be set programmatically
      joiningDate: null,
      designation: "",
      employmentType: "Full-time",
      department: "",
      reportingManager: "",
      status: "Inactive", // Changed from "Active" to "Inactive"
    },
    personal: {
      firstName: "",
      middleName: "",
      lastName: "",
      dateOfBirth: null,
      gender: "",
      bloodGroup: "",
      nationality: "Indian",
      religion: "",
      category: "",
      maritalStatus: "Single",
      spouseName: "",
      photo: null,
      physicallyChallenged: "No",
      languagesKnown: [],
      passportNumber: "",
      drivingLicense: "",
      voterId: "",
      researchInterests: "",
    },
    contact: {
      personalEmail: "",
      phoneNumber: "",
      alternatePhone: "",
      emergencyContactName: "",
      emergencyContactPhone: "",
      emergencyContactRelation: "",
    },
    address: {
      present: {
        addressLine1: "",
        addressLine2: "",
        city: "",
        district: "",
        state: "",
        pinCode: "",
      },
      permanent: {
        addressLine1: "",
        addressLine2: "",
        city: "",
        district: "",
        state: "",
        pinCode: "",
      },
      sameAsPresentAddress: false,
    },
    education: {
      highestQualification: "",
      specialization: "",
      university: "",
      yearOfPassing: "",
      percentage: "",
      otherQualifications: "",
    },
    experience: {
      totalExperience: "",
      teachingExperience: "",
      industryExperience: "",
      previousEmployer: "",
      previousDesignation: "",
      previousSalary: "",
      reasonForLeaving: "",
    },
    documents: {
      aadharNumber: "",
      panNumber: "",
      esiNumber: "",
      pfNumber: "",
      aadharCard: null,
      panCard: null,
      resumeCV: null,
      certificates: null,
    },
    banking: {
      accountHolderName: "",
      accountNumber: "",
      bankName: "",
      ifscCode: "",
      branchName: "",
    },
    other: {
      skills: "",
      achievements: "",
      publications: "",
      additionalNotes: "",
      confirmAccuracy: false,
      consentDataProcessing: false,
    },
  });

  // Modified to generate a temporary ID
  const generateEmployeeId = () => {
    // Generate a temporary ID with timestamp to ensure uniqueness
    const timestamp = new Date().getTime();
    return `TEMP_${timestamp}`;
  };

  // Keep this useEffect to set the temporary ID internally
  useEffect(() => {
    if (!formData.employment?.employeeId) {
      const employeeId = generateEmployeeId();
      handleInputChange('employment', 'employeeId', employeeId);
    }
  }, [formData]);

  // Remove this useEffect that generates institution email
  /* 
  useEffect(() => {
    if (formData.personal.firstName && formData.personal.lastName) {
      const firstName = formData.personal.firstName.toLowerCase().replace(/\s+/g, '');
      const lastName = formData.personal.lastName.toLowerCase().replace(/\s+/g, '');
      const institutionEmail = `${firstName}.${lastName}@collegename.edu`;
      handleInputChange("contact", "institutionEmail", institutionEmail);
    }
  }, [formData.personal.firstName, formData.personal.lastName]);
  */

  useEffect(() => {
    if (formData.address?.sameAsPresentAddress) {
      setFormData(prev => ({
        ...prev,
        address: {
          ...prev.address,
          permanent: { ...prev.address.present }
        }
      }));
    }
  }, [formData.address?.sameAsPresentAddress, formData.address?.present]);

  useEffect(() => {
    let filledFields = 0;
    let totalFields = 0;

    // Count fields in each section
    Object.values(formData).forEach(section => {
      Object.entries(section).forEach(([key, value]) => {
        if (key !== 'sameAsPresentAddress' && typeof value !== 'object') {
          totalFields++;
          if (value !== "" && value !== null && value !== false) filledFields++;
        }
      });
    });

    // Count address fields separately
    if (formData.address) {
      Object.values(formData.address.present).forEach(value => {
        totalFields++;
        if (value !== "") filledFields++;
      });

      if (!formData.address.sameAsPresentAddress) {
        Object.values(formData.address.permanent).forEach(value => {
          totalFields++;
          if (value !== "") filledFields++;
        });
      }
    }

    const calculatedProgress = Math.floor((filledFields / totalFields) * 100);
    setProgress(calculatedProgress);
  }, [formData]);

  const handleInputChange = (section: keyof FormData, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  const handleNestedInputChange = (section: 'address', subsection: 'present' | 'permanent', field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [subsection]: {
          ...prev[section][subsection],
          [field]: value
        }
      }
    }));
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();

      reader.onloadend = () => {
        setPhotoURL(reader.result as string);
        handleInputChange("personal", "photo", reader.result);
      };

      reader.readAsDataURL(file);
    }
  };

  const triggerFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const removePhoto = () => {
    setPhotoURL(null);
    handleInputChange("personal", "photo", null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDocumentUpload = (documentType: string, e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // Check file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error("File too large - File size exceeds 2MB limit");
        e.target.value = '';
        return;
      }

      // Check file type
      const allowedTypes = documentType === 'resumeCV' || documentType === 'certificates'
        ? ['application/pdf']
        : ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];

      if (!allowedTypes.includes(file.type)) {
        toast.error(`Please upload ${allowedTypes.includes('image/jpeg') ? 'PDF or image files' : 'PDF files'} only`);
        e.target.value = '';
        return;
      }

      handleInputChange("documents", documentType, file);
    }
  };

  const handleDocumentRemove = (documentType: string) => {
    handleInputChange("documents", documentType, null);
  };

  // Modified saveForm function
  const saveForm = async () => {
    // Validations remain the same
    if (!formData.personal.firstName || !formData.personal.lastName) {
      toast.error("Please enter first and last name");
      return;
    }

    if (!formData.contact.personalEmail || !formData.contact.phoneNumber) {
      toast.error("Please ensure personal email and phone number are filled");
      return;
    }

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.contact.phoneNumber.replace(/\D/g, ''))) {
      toast.error("Please enter a valid 10-digit phone number");
      return;
    }

    if (!formData.other.confirmAccuracy || !formData.other.consentDataProcessing) {
      toast.error("Please confirm accuracy and consent to data processing before saving");
      setActiveTab("other");
      return;
    }

    try {
      // Format the data for MongoDB storage - with ALL fields included
      const staffData = {
        // Basic identification (unchanged)
        employeeId: formData.employment.employeeId,
        name: `${formData.personal.firstName} ${formData.personal.middleName ? formData.personal.middleName + ' ' : ''}${formData.personal.lastName}`,
        firstName: formData.personal.firstName,
        middleName: formData.personal.middleName,
        lastName: formData.personal.lastName,
        email: formData.contact.personalEmail,
        phone: formData.contact.phoneNumber,
        password: 'password',
        
        // Display fields (unchanged)
        shortName: `${formData.personal.firstName.charAt(0)}${formData.personal.lastName.charAt(0)}`,
        printName: `${formData.personal.firstName.toUpperCase()} ${formData.personal.lastName.toUpperCase()}`,
        description: formData.employment.designation,
        displayOrder: 1,
        status: 'inactive',
        
        // Employment details - add any missing fields
        department: formData.employment.department,
        designation: formData.employment.designation,
        employeeType: formData.employment.employmentType,
        joiningDate: formData.employment.joiningDate,
        reportingManager: formData.employment.reportingManager,
        workLocation: "Main Campus", // Default value
        facultyType: formData.employment.employmentType === "Full-time" ? "Regular" : "Visiting",
        
        // Personal details - add missing fields
        gender: formData.personal.gender?.toLowerCase(),
        dateOfBirth: formData.personal.dateOfBirth,
        birthPlace: "", // Add if you have this field in your form
        bloodGroup: formData.personal.bloodGroup,
        nationality: formData.personal.nationality,
        religion: formData.personal.religion,
        category: formData.personal.category,
        maritalStatus: formData.personal.maritalStatus,
        spouseName: formData.personal.spouseName,
        drivingLicense: formData.personal.drivingLicense,
        voterId: formData.personal.voterId,
        
        // Education & Qualifications
        highestQualification: formData.education.highestQualification,
        specialization: formData.education.specialization,
        university: formData.education.university,
        qualificationYear: formData.education.yearOfPassing,
        qualifications: formData.education.otherQualifications,
        certifications: "", // Add if you have this field in your form
        skills: formData.other.skills,
        
        // Experience
        experience: formData.experience.totalExperience,
        teachingExperience: formData.experience.teachingExperience,
        industryExperience: formData.experience.industryExperience,
        previousEmployer: formData.experience.previousEmployer,
        previousDesignation: formData.experience.previousDesignation,
        previousExperience: formData.experience.totalExperience,
        previousSalary: formData.experience.previousSalary,
        reasonForLeaving: formData.experience.reasonForLeaving,
        
        // Contact details
        personalEmail: formData.contact.personalEmail,
        alternatePhone: formData.contact.alternatePhone,
        emergencyContactName: formData.contact.emergencyContactName,
        emergencyContactPhone: formData.contact.emergencyContactPhone,
        emergencyContactRelation: formData.contact.emergencyContactRelation,
        
        // Address information - make sure the structure matches Staff model
        presentAddress: {
          addressLine1: formData.address.present.addressLine1,
          addressLine2: formData.address.present.addressLine2,
          city: formData.address.present.city,
          district: formData.address.present.district,
          state: formData.address.present.state,
          pincode: formData.address.present.pinCode // Changed to pincode to match model
        },
        permanentAddress: {
          addressLine1: formData.address.permanent.addressLine1,
          addressLine2: formData.address.permanent.addressLine2,
          city: formData.address.permanent.city,
          district: formData.address.permanent.district,
          state: formData.address.permanent.state,
          pincode: formData.address.permanent.pinCode, // Changed to pincode to match model
          sameAsPresentAddress: formData.address.sameAsPresentAddress
        },
        
        // Documents
        aadharNumber: formData.documents.aadharNumber,
        panNumber: formData.documents.panNumber,
        passportNumber: formData.personal.passportNumber,
        esiNumber: formData.documents.esiNumber,
        pfNumber: formData.documents.pfNumber,
        
        // Banking details - fix field naming
        accountName: formData.banking.accountHolderName,
        accountNumber: formData.banking.accountNumber,
        bankName: formData.banking.bankName,
        ifscCode: formData.banking.ifscCode,
        bankBranch: formData.banking.branchName,
        
        // Additional info
        isPhysicallyChallenged: formData.personal.physicallyChallenged === 'Yes',
        physicalChallengeDetails: formData.personal.physicallyChallenged === 'Yes' ? "Yes" : "",
        additionalInfo: formData.other.additionalNotes,
        achievements: formData.other.achievements,
        publications: formData.other.publications,
        researchInterests: formData.personal.researchInterests,
        
        // Set role for authentication
        role: 'staff',

        // Avatar
        avatar: formData.personal.photo,
      };

      // Send the data to the server
      const response = await axios.post(
        'http://localhost:5000/api/admin/staff', 
        staffData,
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          }
        }
      );

      if (response.data.success) {
        toast.success("Staff registration successful", {
          id: "staff-registration-success",
          description: "Once approved by admin, staff member will receive their Staff ID, institution email, and login credentials at their personal email address",
          duration: Infinity,
          action: {
            label: "Close",
            onClick: () => toast.dismiss("staff-registration-success")
          }
        });
        window.location.href = "/admin/view-details/staffprofile";
      } else {
        toast.error("Registration failed", { 
          description: response.data.message || "Failed to register staff"
        });
      }
    } catch (error: any) {
      console.error('Staff registration error:', error);
      toast.error("Registration error", {
        description: error.response?.data?.message || "Failed to register staff"
      });
    }
  };

  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <div>
        <h1 className="text-2xl font-bold mb-4 text-[hsl(var(--theme-dark))]">Staff Registration</h1>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
            <div>
              <h2 className="text-xl font-bold text-[hsl(var(--theme-dark))]">Add New Staff</h2>
              <p className="text-sm text-gray-500">Complete all details to add a new staff member to the system</p>
            </div>

            <div className="relative border border-dashed border-gray-300 rounded-lg p-4 mt-4 md:mt-0 w-full md:w-[200px] h-[150px] flex flex-col items-center justify-center">
              {!photoURL ? (
                <>
                  <UserCircle className="h-12 w-12 text-gray-400" />
                  <p className="text-center text-sm text-gray-500 mt-2">
                    Upload Photo<br />Passport Size
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={triggerFileInput}
                  >
                    <Camera className="h-4 w-4 mr-1" /> Upload
                  </Button>
                </>
              ) : (
                <div className="relative w-full h-full">
                  <img
                    src={photoURL}
                    alt="Staff"
                    className="object-cover rounded-md w-full h-full"
                  />
                  <Button
                    variant="outline"
                    size="icon"
                    className="absolute top-0 right-0 h-6 w-6 rounded-full bg-white"
                    onClick={removePhoto}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                ref={fileInputRef}
                onChange={handlePhotoUpload}
              />
            </div>
          </div>

          <div className="w-full bg-gray-100 rounded-full h-2 mb-8">
            <div
              className="bg-[hsl(var(--theme-primary))] h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
            <div className="text-right mt-1 text-xs text-gray-500">{progress}%</div>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-gray-200 mb-6">
            <Button
              variant={activeTab === "employment" ? "secondary" : "ghost"}
              className={`gap-1 rounded-none border-b-2 ${activeTab === "employment" ? "border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]" : "border-transparent"}`}
              onClick={() => setActiveTab("employment")}
            >
              <FileText className="h-4 w-4" /> Employment
            </Button>
            <Button
              variant={activeTab === "personal" ? "secondary" : "ghost"}
              className={`gap-1 rounded-none border-b-2 ${activeTab === "personal" ? "border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]" : "border-transparent"}`}
              onClick={() => setActiveTab("personal")}
            >
              <User className="h-4 w-4" /> Personal
            </Button>
            <Button
              variant={activeTab === "contact" ? "secondary" : "ghost"}
              className={`gap-1 rounded-none border-b-2 ${activeTab === "contact" ? "border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]" : "border-transparent"}`}
              onClick={() => setActiveTab("contact")}
            >
              <Phone className="h-4 w-4" /> Contact
            </Button>
            <Button
              variant={activeTab === "address" ? "secondary" : "ghost"}
              className={`gap-1 rounded-none border-b-2 ${activeTab === "address" ? "border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]" : "border-transparent"}`}
              onClick={() => setActiveTab("address")}
            >
              <MapPin className="h-4 w-4" /> Address
            </Button>
            <Button
              variant={activeTab === "education" ? "secondary" : "ghost"}
              className={`gap-1 rounded-none border-b-2 ${activeTab === "education" ? "border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]" : "border-transparent"}`}
              onClick={() => setActiveTab("education")}
            >
              <GraduationCap className="h-4 w-4" /> Education
            </Button>
            <Button
              variant={activeTab === "experience" ? "secondary" : "ghost"}
              className={`gap-1 rounded-none border-b-2 ${activeTab === "experience" ? "border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]" : "border-transparent"}`}
              onClick={() => setActiveTab("experience")}
            >
              <Briefcase className="h-4 w-4" /> Experience
            </Button>
            <Button
              variant={activeTab === "documents" ? "secondary" : "ghost"}
              className={`gap-1 rounded-none border-b-2 ${activeTab === "documents" ? "border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]" : "border-transparent"}`}
              onClick={() => setActiveTab("documents")}
            >
              <File className="h-4 w-4" /> Documents
            </Button>
            <Button
              variant={activeTab === "banking" ? "secondary" : "ghost"}
              className={`gap-1 rounded-none border-b-2 ${activeTab === "banking" ? "border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]" : "border-transparent"}`}
              onClick={() => setActiveTab("banking")}
            >
              <CreditCard className="h-4 w-4" /> Banking
            </Button>
            <Button
              variant={activeTab === "other" ? "secondary" : "ghost"}
              className={`gap-1 rounded-none border-b-2 ${activeTab === "other" ? "border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]" : "border-transparent"}`}
              onClick={() => setActiveTab("other")}
            >
              <Settings className="h-4 w-4" /> Other
            </Button>
          </div>

          <div className="border rounded-lg p-6">
            {activeTab === "employment" && (
              <div>
                <h2 className="text-xl font-semibold flex items-center mb-2">
                  <FileText className="h-5 w-5 mr-2" />
                  Employment Details
                </h2>
                <p className="text-sm text-gray-500 mb-6">Enter the staff member's employment information</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Employee ID field removed from here */}

                  <div>
                    <Label htmlFor="joiningDate">Joining Date</Label>
                    <DatePicker
                      date={formData.employment.joiningDate}
                      onDateChange={(date) => handleInputChange("employment", "joiningDate", date)}
                      className="w-full mt-1"
                      placeholder="Select joining date"
                    />
                  </div>

                  <div>
                    <Label htmlFor="designation">Designation</Label>
                    <Input
                      id="designation"
                      placeholder="Enter Designation"
                      value={formData.employment.designation}
                      onChange={(e) => handleInputChange("employment", "designation", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="employmentType">Employment Type</Label>
                    <select
                      id="employmentType"
                      value={formData.employment.employmentType}
                      onChange={(e) => handleInputChange("employment", "employmentType", e.target.value)}
                      className="mt-1 w-full p-2 rounded-md border border-gray-300"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Visiting">Visiting</option>
                      <option value="Guest">Guest</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Input
                      id="department"
                      placeholder="Enter Department"
                      value={formData.employment.department}
                      onChange={(e) => handleInputChange("employment", "department", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="reportingManager">Reporting Manager</Label>
                    <Input
                      id="reportingManager"
                      placeholder="Enter Reporting Manager"
                      value={formData.employment.reportingManager}
                      onChange={(e) => handleInputChange("employment", "reportingManager", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  {/* Make sure status is always Inactive by default */}
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <select
                      id="status"
                      value="Inactive"
                      disabled
                      className="mt-1 w-full p-2 rounded-md border border-gray-300 bg-gray-100 cursor-not-allowed"
                    >
                      <option value="Inactive">Inactive</option>
                    </select>
                    <p className="text-xs text-gray-500 mt-1">New staff are inactive until approved by admin</p>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "personal" && (
              <div>
                <h2 className="text-xl font-semibold flex items-center mb-2">
                  <User className="h-5 w-5 mr-2" />
                  Personal Details
                </h2>
                <p className="text-sm text-gray-500 mb-6">Enter the staff member's personal information</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    <Input
                      id="firstName"
                      placeholder="First Name"
                      value={formData.personal.firstName}
                      onChange={(e) => handleInputChange("personal", "firstName", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="middleName">Middle Name</Label>
                    <Input
                      id="middleName"
                      placeholder="Middle Name"
                      value={formData.personal.middleName}
                      onChange={(e) => handleInputChange("personal", "middleName", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    <Input
                      id="lastName"
                      placeholder="Last Name"
                      value={formData.personal.lastName}
                      onChange={(e) => handleInputChange("personal", "lastName", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="dateOfBirth">Date of Birth</Label>
                    <DatePicker
                      date={formData.personal.dateOfBirth}
                      onDateChange={(date) => handleInputChange("personal", "dateOfBirth", date)}
                      className="w-full mt-1"
                      placeholder="Pick a date"
                    />
                  </div>

                  <div>
                    <Label htmlFor="gender">Gender</Label>
                    <select
                      id="gender"
                      value={formData.personal.gender}
                      onChange={(e) => handleInputChange("personal", "gender", e.target.value)}
                      className="mt-1 w-full p-2 rounded-md border border-gray-300"
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="bloodGroup">Blood Group</Label>
                    <select
                      id="bloodGroup"
                      value={formData.personal.bloodGroup}
                      onChange={(e) => handleInputChange("personal", "bloodGroup", e.target.value)}
                      className="mt-1 w-full p-2 rounded-md border border-gray-300"
                    >
                      <option value="">Select Blood Group</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="nationality">Nationality</Label>
                    <Input
                      id="nationality"
                      placeholder="Nationality"
                      value={formData.personal.nationality}
                      onChange={(e) => handleInputChange("personal", "nationality", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="religion">Religion</Label>
                    <select
                      id="religion"
                      value={formData.personal.religion}
                      onChange={(e) => handleInputChange("personal", "religion", e.target.value)}
                      className="mt-1 w-full p-2 rounded-md border border-gray-300"
                    >
                      <option value="">Select Religion</option>
                      <option value="Hinduism">Hinduism</option>
                      <option value="Islam">Islam</option>
                      <option value="Christianity">Christianity</option>
                      <option value="Sikhism">Sikhism</option>
                      <option value="Buddhism">Buddhism</option>
                      <option value="Jainism">Jainism</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="category">Category</Label>
                    <select
                      id="category"
                      value={formData.personal.category}
                      onChange={(e) => handleInputChange("personal", "category", e.target.value)}
                      className="mt-1 w-full p-2 rounded-md border border-gray-300"
                    >
                      <option value="">Select Category</option>
                      <option value="General">General</option>
                      <option value="SC">SC</option>
                      <option value="ST">ST</option>
                      <option value="OBC">OBC</option>
                      <option value="EWS">EWS</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="physicallyChallenged">Physically Challenged</Label>
                    <select
                      id="physicallyChallenged"
                      value={formData.personal.physicallyChallenged}
                      onChange={(e) => handleInputChange("personal", "physicallyChallenged", e.target.value)}
                      className="mt-1 w-full p-2 rounded-md border border-gray-300"
                    >
                      <option value="No">No</option>
                      <option value="Yes">Yes</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="maritalStatus">Marital Status</Label>
                    <select
                      id="maritalStatus"
                      value={formData.personal.maritalStatus}
                      onChange={(e) => handleInputChange("personal", "maritalStatus", e.target.value)}
                      className="mt-1 w-full p-2 rounded-md border border-gray-300"
                    >
                      <option value="Single">Single</option>
                      <option value="Married">Married</option>
                      <option value="Divorced">Divorced</option>
                      <option value="Widowed">Widowed</option>
                    </select>
                  </div>

                  {formData.personal.maritalStatus === "Married" && (
                    <div>
                      <Label htmlFor="spouseName">Spouse Name</Label>
                      <Input
                        id="spouseName"
                        placeholder="Spouse Name"
                        value={formData.personal.spouseName}
                        onChange={(e) => handleInputChange("personal", "spouseName", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  )}

                  <div>
                    <Label htmlFor="passportNumber">Passport Number</Label>
                    <Input
                      id="passportNumber"
                      placeholder="Passport Number"
                      value={formData.personal.passportNumber}
                      onChange={(e) => handleInputChange("personal", "passportNumber", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="drivingLicense">Driving License</Label>
                    <Input
                      id="drivingLicense"
                      placeholder="Driving License Number"
                      value={formData.personal.drivingLicense}
                      onChange={(e) => handleInputChange("personal", "drivingLicense", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="voterId">Voter ID</Label>
                    <Input
                      id="voterId"
                      placeholder="Voter ID"
                      value={formData.personal.voterId}
                      onChange={(e) => handleInputChange("personal", "voterId", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div className="md:col-span-3">
                    <Label htmlFor="researchInterests">Research Interests</Label>
                    <textarea
                      id="researchInterests"
                      placeholder="Enter research interests"
                      value={formData.personal.researchInterests}
                      onChange={(e) => handleInputChange("personal", "researchInterests", e.target.value)}
                      className="mt-1 w-full p-2 rounded-md border border-gray-300 h-24"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "contact" && (
              <div>
                <h2 className="text-xl font-semibold flex items-center mb-2">
                  <Phone className="h-5 w-5 mr-2" />
                  Contact Information
                </h2>
                <p className="text-sm text-gray-500 mb-6">Enter the staff member's contact information</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Institution Email field removed from here */}

                  <div>
                    <Label htmlFor="personalEmail">Personal Email</Label>
                    <Input
                      id="personalEmail"
                      type="email"
                      placeholder="Personal Email"
                      value={formData.contact.personalEmail}
                      onChange={(e) => handleInputChange("contact", "personalEmail", e.target.value)}
                      className="mt-1"
                    />
                    <p className="text-xs text-gray-500 mt-1">You will receive your institutional email after approval</p>
                  </div>

                  <div>
                    <Label htmlFor="phoneNumber">Phone Number</Label>
                    <Input
                      id="phoneNumber"
                      placeholder="Phone Number"
                      value={formData.contact.phoneNumber}
                      onChange={(e) => handleInputChange("contact", "phoneNumber", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="alternatePhone">Alternate Phone</Label>
                    <Input
                      id="alternatePhone"
                      placeholder="Alternate Phone"
                      value={formData.contact.alternatePhone}
                      onChange={(e) => handleInputChange("contact", "alternatePhone", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="emergencyContactName">Emergency Contact Name</Label>
                    <Input
                      id="emergencyContactName"
                      placeholder="Emergency Contact Name"
                      value={formData.contact.emergencyContactName}
                      onChange={(e) => handleInputChange("contact", "emergencyContactName", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="emergencyContactPhone">Emergency Contact Phone</Label>
                    <Input
                      id="emergencyContactPhone"
                      placeholder="Emergency Contact Phone"
                      value={formData.contact.emergencyContactPhone}
                      onChange={(e) => handleInputChange("contact", "emergencyContactPhone", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="emergencyContactRelation">Emergency Contact Relation</Label>
                    <Input
                      id="emergencyContactRelation"
                      placeholder="Emergency Contact Relation"
                      value={formData.contact.emergencyContactRelation}
                      onChange={(e) => handleInputChange("contact", "emergencyContactRelation", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "address" && (
              <div>
                <h2 className="text-xl font-semibold flex items-center mb-2">
                  <MapPin className="h-5 w-5 mr-2" />
                  Address Information
                </h2>
                <p className="text-sm text-gray-500 mb-6">Enter the staff member's address details</p>

                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-2">Present Address</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="present-addressLine1">Address Line 1</Label>
                      <Input
                        id="present-addressLine1"
                        placeholder="Address Line 1"
                        value={formData.address.present.addressLine1}
                        onChange={(e) => handleNestedInputChange("address", "present", "addressLine1", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="present-addressLine2">Address Line 2</Label>
                      <Input
                        id="present-addressLine2"
                        placeholder="Address Line 2"
                        value={formData.address.present.addressLine2}
                        onChange={(e) => handleNestedInputChange("address", "present", "addressLine2", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="present-city">City</Label>
                      <Input
                        id="present-city"
                        placeholder="City"
                        value={formData.address.present.city}
                        onChange={(e) => handleNestedInputChange("address", "present", "city", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="present-district">District</Label>
                      <Input
                        id="present-district"
                        placeholder="District"
                        value={formData.address.present.district}
                        onChange={(e) => handleNestedInputChange("address", "present", "district", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label htmlFor="present-state">State</Label>
                      <select
                        id="present-state"
                        value={formData.address.present.state}
                        onChange={(e) => handleNestedInputChange("address", "present", "state", e.target.value)}
                        className="mt-1 w-full p-2 rounded-md border border-gray-300"
                      >
                        <option value="">Select State</option>
                        {[
                          "Andhra Pradesh",
                          "Arunachal Pradesh", 
                          "Assam",
                          "Bihar",
                          "Chhattisgarh",
                          "Goa",
                          "Gujarat", 
                          "Haryana",
                          "Himachal Pradesh",
                          "Jharkhand",
                          "Karnataka",
                          "Kerala",
                          "Madhya Pradesh",
                          "Maharashtra",
                          "Manipur",
                          "Meghalaya",
                          "Mizoram", 
                          "Nagaland",
                          "Odisha",
                          "Punjab",
                          "Rajasthan",
                          "Sikkim",
                          "Tamil Nadu",
                          "Telangana",
                          "Tripura",
                          "Uttar Pradesh",
                          "Uttarakhand",
                          "West Bengal"
                        ].map((state) => (
                          <option key={state} value={state}>{state}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="present-pinCode">PIN Code</Label>
                      <Input
                        id="present-pinCode"
                        placeholder="PIN Code"
                        value={formData.address.present.pinCode}
                        onChange={(e) => handleNestedInputChange("address", "present", "pinCode", e.target.value)}
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center mb-6">
                  <input
                    type="checkbox"
                    id="sameAsPresentAddress"
                    checked={formData.address.sameAsPresentAddress}
                    onChange={(e) => handleInputChange("address", "sameAsPresentAddress", e.target.checked)}
                    className="h-4 w-4 text-[hsl(var(--theme-primary))]"
                  />
                  <Label htmlFor="sameAsPresentAddress" className="ml-2">
                    Permanent address same as present address
                  </Label>
                </div>

                <div className={formData.address.sameAsPresentAddress ? "opacity-50 pointer-events-none" : ""}>
                  <h3 className="text-lg font-semibold mb-2">Permanent Address</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="permanent-addressLine1">Address Line 1</Label>
                      <Input
                        id="permanent-addressLine1"
                        placeholder="Address Line 1"
                        value={formData.address.permanent.addressLine1}
                        onChange={(e) => handleNestedInputChange("address", "permanent", "addressLine1", e.target.value)}
                        className="mt-1"
                        disabled={formData.address.sameAsPresentAddress}
                      />
                    </div>
                    <div>
                      <Label htmlFor="permanent-addressLine2">Address Line 2</Label>
                      <Input
                        id="permanent-addressLine2"
                        placeholder="Address Line 2"
                        value={formData.address.permanent.addressLine2}
                        onChange={(e) => handleNestedInputChange("address", "permanent", "addressLine2", e.target.value)}
                        className="mt-1"
                        disabled={formData.address.sameAsPresentAddress}
                      />
                    </div>
                    <div>
                      <Label htmlFor="permanent-city">City</Label>
                      <Input
                        id="permanent-city"
                        placeholder="City"
                        value={formData.address.permanent.city}
                        onChange={(e) => handleNestedInputChange("address", "permanent", "city", e.target.value)}
                        className="mt-1"
                        disabled={formData.address.sameAsPresentAddress}
                      />
                    </div>
                    <div>
                      <Label htmlFor="permanent-district">District</Label>
                      <Input
                        id="permanent-district"
                        placeholder="District"
                        value={formData.address.permanent.district}
                        onChange={(e) => handleNestedInputChange("address", "permanent", "district", e.target.value)}
                        className="mt-1"
                        disabled={formData.address.sameAsPresentAddress}
                      />
                    </div>
                    <div>
                      <Label htmlFor="permanent-state">State</Label>
                      <select
                        id="permanent-state"
                        value={formData.address.permanent.state}
                        onChange={(e) => handleNestedInputChange("address", "permanent", "state", e.target.value)}
                        className="mt-1 w-full p-2 rounded-md border border-gray-300"
                        disabled={formData.address.sameAsPresentAddress}
                      >
                        <option value="">Select State</option>
                        {[
                          "Andhra Pradesh",
                          "Arunachal Pradesh", 
                          "Assam",
                          "Bihar",
                          "Chhattisgarh",
                          "Goa",
                          "Gujarat", 
                          "Haryana",
                          "Himachal Pradesh",
                          "Jharkhand",
                          "Karnataka",
                          "Kerala",
                          "Madhya Pradesh",
                          "Maharashtra",
                          "Manipur",
                          "Meghalaya",
                          "Mizoram", 
                          "Nagaland",
                          "Odisha",
                          "Punjab",
                          "Rajasthan",
                          "Sikkim",
                          "Tamil Nadu",
                          "Telangana",
                          "Tripura",
                          "Uttar Pradesh",
                          "Uttarakhand",
                          "West Bengal"
                        ].map((state) => (
                          <option key={state} value={state}>{state}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label htmlFor="permanent-pinCode">PIN Code</Label>
                      <Input
                        id="permanent-pinCode"
                        placeholder="PIN Code"
                        value={formData.address.permanent.pinCode}
                        onChange={(e) => handleNestedInputChange("address", "permanent", "pinCode", e.target.value)}
                        className="mt-1"
                        disabled={formData.address.sameAsPresentAddress}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "education" && (
              <div>
                <h2 className="text-xl font-semibold flex items-center mb-2">
                  <GraduationCap className="h-5 w-5 mr-2" />
                  Educational Qualifications
                </h2>
                <p className="text-sm text-gray-500 mb-6">Enter the staff member's educational background</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="highestQualification">Highest Qualification</Label>
                    <select
                      id="highestQualification"
                      value={formData.education.highestQualification}
                      onChange={(e) => handleInputChange("education", "highestQualification", e.target.value)}
                      className="mt-1 w-full p-2 rounded-md border border-gray-300"
                    >
                      <option value="">Select Qualification</option>
                      <option value="Diploma">Diploma</option>
                      <option value="Bachelor's">Bachelor's</option>
                      <option value="Master's">Master's</option>
                      <option value="Ph.D">Ph.D</option>
                      <option value="Post Doctorate">Post Doctorate</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="specialization">Specialization</Label>
                    <Input
                      id="specialization"
                      placeholder="Specialization"
                      value={formData.education.specialization}
                      onChange={(e) => handleInputChange("education", "specialization", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="university">University/Institution</Label>
                    <Input
                      id="university"
                      placeholder="University/Institution"
                      value={formData.education.university}
                      onChange={(e) => handleInputChange("education", "university", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="yearOfPassing">Year of Passing</Label>
                    <Input
                      id="yearOfPassing"
                      placeholder="Year of Passing"
                      value={formData.education.yearOfPassing}
                      onChange={(e) => handleInputChange("education", "yearOfPassing", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="percentage">Percentage/CGPA</Label>
                    <Input
                      id="percentage"
                      placeholder="Percentage/CGPA"
                      value={formData.education.percentage}
                      onChange={(e) => handleInputChange("education", "percentage", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="mt-6">
                  <Label htmlFor="otherQualifications">Other Qualifications & Certifications</Label>
                  <textarea
                    id="otherQualifications"
                    placeholder="List other qualifications, certifications, etc."
                    value={formData.education.otherQualifications}
                    onChange={(e) => handleInputChange("education", "otherQualifications", e.target.value)}
                    className="mt-1 w-full p-2 rounded-md border border-gray-300 h-24"
                  />
                </div>
              </div>
            )}

            {activeTab === "experience" && (
              <div>
                <h2 className="text-xl font-semibold flex items-center mb-2">
                  <Briefcase className="h-5 w-5 mr-2" />
                  Work Experience
                </h2>
                <p className="text-sm text-gray-500 mb-6">Enter the staff member's professional experience</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="totalExperience">Total Experience (years)</Label>
                    <Input
                      id="totalExperience"
                      placeholder="Total Years of Experience"
                      value={formData.experience.totalExperience}
                      onChange={(e) => handleInputChange("experience", "totalExperience", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="teachingExperience">Teaching Experience (years)</Label>
                    <Input
                      id="teachingExperience"
                      placeholder="Years of Teaching Experience"
                      value={formData.experience.teachingExperience}
                      onChange={(e) => handleInputChange("experience", "teachingExperience", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="industryExperience">Industry Experience (years)</Label>
                    <Input
                      id="industryExperience"
                      placeholder="Years of Industry Experience"
                      value={formData.experience.industryExperience}
                      onChange={(e) => handleInputChange("experience", "industryExperience", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <h3 className="text-lg font-semibold mt-8 mb-4">Previous Employment</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="previousEmployer">Previous Employer</Label>
                    <Input
                      id="previousEmployer"
                      placeholder="Previous Employer"
                      value={formData.experience.previousEmployer}
                      onChange={(e) => handleInputChange("experience", "previousEmployer", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="previousDesignation">Previous Designation</Label>
                    <Input
                      id="previousDesignation"
                      placeholder="Previous Designation"
                      value={formData.experience.previousDesignation}
                      onChange={(e) => handleInputChange("experience", "previousDesignation", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="previousSalary">Previous Salary</Label>
                    <Input
                      id="previousSalary"
                      placeholder="Previous Salary"
                      value={formData.experience.previousSalary}
                      onChange={(e) => handleInputChange("experience", "previousSalary", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="reasonForLeaving">Reason for Leaving</Label>
                    <Input
                      id="reasonForLeaving"
                      placeholder="Reason for Leaving"
                      value={formData.experience.reasonForLeaving}
                      onChange={(e) => handleInputChange("experience", "reasonForLeaving", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === "documents" && (
              <div>
                <h2 className="text-xl font-semibold flex items-center mb-2">
                  <File className="h-5 w-5 mr-2" />
                  Identity Documents
                </h2>
                <p className="text-sm text-gray-500 mb-6">Enter the staff member's identification details</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div>
                    <Label htmlFor="aadharNumber">Aadhar Number</Label>
                    <Input
                      id="aadharNumber"
                      placeholder="Aadhar Number"
                      value={formData.documents.aadharNumber}
                      onChange={(e) => handleInputChange("documents", "aadharNumber", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="panNumber">PAN Number</Label>
                    <Input
                      id="panNumber"
                      placeholder="PAN Number"
                      value={formData.documents.panNumber}
                      onChange={(e) => handleInputChange("documents", "panNumber", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="esiNumber">ESI Number</Label>
                    <Input
                      id="esiNumber"
                      placeholder="ESI Number"
                      value={formData.documents.esiNumber}
                      onChange={(e) => handleInputChange("documents", "esiNumber", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="pfNumber">PF Number</Label>
                    <Input
                      id="pfNumber"
                      placeholder="PF Number"
                      value={formData.documents.pfNumber}
                      onChange={(e) => handleInputChange("documents", "pfNumber", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <h3 className="text-lg font-semibold mb-4">Document Uploads</h3>
                <p className="text-sm text-gray-500 mb-4">Upload scanned copies of all required documents</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="border rounded-lg p-4">
                    <Label htmlFor="aadharCard" className="block mb-2">Aadhar Card</Label>
                    <div className="flex items-center justify-between">
                      <div>
                        <Input
                          id="aadharCard"
                          type="file"
                          onChange={(e) => handleDocumentUpload("aadharCard", e)}
                          className="mt-1"
                        />
                        <p className="text-xs text-gray-500 mt-1">Upload PDF or image (JPG, PNG) - Max 2MB</p>
                      </div>
                      {formData.documents.aadharCard && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDocumentRemove("aadharCard")}
                          className="ml-2"
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <Label htmlFor="panCard" className="block mb-2">PAN Card</Label>
                    <div className="flex items-center justify-between">
                      <div>
                        <Input
                          id="panCard"
                          type="file"
                          onChange={(e) => handleDocumentUpload("panCard", e)}
                          className="mt-1"
                        />
                        <p className="text-xs text-gray-500 mt-1">Upload PDF or image (JPG, PNG) - Max 2MB</p>
                      </div>
                      {formData.documents.panCard && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDocumentRemove("panCard")}
                          className="ml-2"
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <Label htmlFor="resumeCV" className="block mb-2">Resume/CV</Label>
                    <div className="flex items-center justify-between">
                      <div>
                        <Input
                          id="resumeCV"
                          type="file"
                          onChange={(e) => handleDocumentUpload("resumeCV", e)}
                          className="mt-1"
                        />
                        <p className="text-xs text-gray-500 mt-1">Upload PDF document - Max 2MB</p>
                      </div>
                      {formData.documents.resumeCV && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDocumentRemove("resumeCV")}
                          className="ml-2"
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <Label htmlFor="certificates" className="block mb-2">Educational Certificates</Label>
                    <div className="flex items-center justify-between">
                      <div>
                        <Input
                          id="certificates"
                          type="file"
                          onChange={(e) => handleDocumentUpload("certificates", e)}
                          className="mt-1"
                        />
                        <p className="text-xs text-gray-500 mt-1">Upload PDF document - Max 2MB</p>
                      </div>
                      {formData.documents.certificates && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDocumentRemove("certificates")}
                          className="ml-2"
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "banking" && (
              <div>
                <h2 className="text-xl font-semibold flex items-center mb-2">
                  <CreditCard className="h-5 w-5 mr-2" />
                  Banking Information
                </h2>
                <p className="text-sm text-gray-500 mb-6">Enter the staff member's banking details</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="accountHolderName">Account Holder Name</Label>
                    <Input
                      id="accountHolderName"
                      placeholder="Account Holder Name"
                      value={formData.banking.accountHolderName}
                      onChange={(e) => handleInputChange("banking", "accountHolderName", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="accountNumber">Account Number</Label>
                    <Input
                      id="accountNumber"
                      placeholder="Account Number"
                      value={formData.banking.accountNumber}
                      onChange={(e) => handleInputChange("banking", "accountNumber", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="bankName">Bank Name</Label>
                    <Input
                      id="bankName"
                      placeholder="Bank Name"
                      value={formData.banking.bankName}
                      onChange={(e) => handleInputChange("banking", "bankName", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="ifscCode">IFSC Code</Label>
                    <Input
                      id="ifscCode"
                      placeholder="IFSC Code"
                      value={formData.banking.ifscCode}
                      onChange={(e) => handleInputChange("banking", "ifscCode", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="branchName">Branch Name</Label>
                    <Input
                      id="branchName"
                      placeholder="Branch Name"
                      value={formData.banking.branchName}
                      onChange={(e) => handleInputChange("banking", "branchName", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <p className="text-sm text-yellow-800">
                    <strong>Note:</strong> Banking information is collected for payroll purposes only. This information will be kept confidential.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "other" && (
              <div>
                <h2 className="text-xl font-semibold flex items-center mb-4">
                  <Settings className="h-5 w-5 mr-2" />
                  Additional Information
                </h2>
                <p className="text-sm text-gray-500 mb-8">Enter other relevant details about the staff member</p>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <Label htmlFor="skills">Skills & Area of Expertise</Label>
                    <textarea
                      id="skills"
                      placeholder="List skills and areas of expertise"
                      value={formData.other.skills}
                      onChange={(e) => handleInputChange("other", "skills", e.target.value)}
                      className="mt-1 w-full p-2 rounded-md border border-gray-300 h-24"
                    />
                  </div>

                  <div>
                    <Label htmlFor="achievements">Achievements & Awards</Label>
                    <textarea
                      id="achievements"
                      placeholder="List achievements and awards"
                      value={formData.other.achievements}
                      onChange={(e) => handleInputChange("other", "achievements", e.target.value)}
                      className="mt-1 w-full p-2 rounded-md border border-gray-300 h-24"
                    />
                  </div>

                  <div className="lg:col-span-2">
                    <Label htmlFor="publications">Publications & Research</Label>
                    <textarea
                      id="publications"
                      placeholder="List publications and research work"
                      value={formData.other.publications}
                      onChange={(e) => handleInputChange("other", "publications", e.target.value)}
                      className="mt-1 w-full p-2 rounded-md border border-gray-300 h-24"
                    />
                  </div>

                  <div className="lg:col-span-2">
                    <Label htmlFor="additionalNotes">Additional Notes</Label>
                    <textarea
                      id="additionalNotes"
                      placeholder="Any additional information"
                      value={formData.other.additionalNotes}
                      onChange={(e) => handleInputChange("other", "additionalNotes", e.target.value)}
                      className="mt-1 w-full p-2 rounded-md border border-gray-300 h-24"
                    />
                  </div>
                </div>

                <div className="mt-8 border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold mb-4">Verification</h3>

                  <div className="space-y-4">
                    <div className="flex items-start">
                      <div className="flex items-center h-5">
                        <input
                          id="confirmAccuracy"
                          type="checkbox"
                          checked={formData.other.confirmAccuracy}
                          onChange={(e) => handleInputChange("other", "confirmAccuracy", e.target.checked)}
                          className="h-4 w-4 rounded border-gray-300 text-[hsl(var(--theme-primary))]"
                        />
                      </div>
                      <div className="ml-3">
                        <Label htmlFor="confirmAccuracy" className="font-medium text-gray-900">
                          I confirm that all information provided is accurate
                        </Label>
                        <p className="text-sm text-gray-500">
                          By checking this box, I declare that all the information provided above is true and correct.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start">
                      <div className="flex items-center h-5">
                        <input
                          id="consentDataProcessing"
                          type="checkbox"
                          checked={formData.other.consentDataProcessing}
                          onChange={(e) => handleInputChange("other", "consentDataProcessing", e.target.checked)}
                          className="h-4 w-4 rounded border-gray-300 text-[hsl(var(--theme-primary))]"
                        />
                      </div>
                      <div className="ml-3">
                        <Label htmlFor="consentDataProcessing" className="font-medium text-gray-900">
                          I consent to the processing of my personal data
                        </Label>
                        <p className="text-sm text-gray-500">
                          I understand that this information will be used for employment and administrative purposes.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button
              variant="outline"
              onClick={() => window.history.back()}
              className="border-[hsl(var(--theme-primary))] text-[hsl(var(--theme-primary))] hover:bg-[hsla(var(--theme-primary),0.05)]"
            >
              Cancel
            </Button>
            <Button
              onClick={saveForm}
              className="bg-[hsl(var(--theme-primary))] hover:bg-[hsl(var(--theme-medium))] text-white"
            >
              Save Staff Information
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default function StaffRegister() {
  return <StaffRegistrationForm />;
}