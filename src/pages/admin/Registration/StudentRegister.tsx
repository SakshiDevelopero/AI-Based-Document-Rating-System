import React, { useState, useRef, useEffect } from "react";
import { UserCircle, Camera, X, FileText, User, Phone, MapPin, GraduationCap, File, CreditCard, Settings, Building, HeartPulse, ShieldCheck, InfoIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { toast } from "sonner";
import DashboardLayout from "@/components/layout/DashboardLayout";
import axios from "axios";

const INDIAN_STATES = [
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
  "West Bengal",
  // Union Territories
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry"
];

const STATE_DISTRICTS = {
  "Andhra Pradesh": [
    "Anantapur", "Chittoor", "East Godavari", "Guntur", "Krishna", "Kurnool", "Nellore", "Prakasam",
    "Srikakulam", "Visakhapatnam", "Vizianagaram", "West Godavari", "YSR Kadapa"
  ],
  "Arunachal Pradesh": [
    "Anjaw", "Changlang", "Dibang Valley", "East Kameng", "East Siang", "Kamle", "Kra Daadi", "Kurung Kumey",
    "Lepa Rada", "Lohit", "Longding", "Lower Dibang Valley", "Lower Siang", "Lower Subansiri", "Namsai",
    "Pakke Kessang", "Papum Pare", "Shi Yomi", "Siang", "Tawang", "Tirap", "Upper Siang", "Upper Subansiri",
    "West Kameng", "West Siang"
  ],
  "Assam": [
    "Baksa", "Barpeta", "Biswanath", "Bongaigaon", "Cachar", "Charaideo", "Chirang", "Darrang", "Dhemaji",
    "Dhubri", "Dibrugarh", "Dima Hasao", "Goalpara", "Golaghat", "Hailakandi", "Hojai", "Jorhat", "Kamrup",
    "Kamrup Metropolitan", "Karbi Anglong", "Karimganj", "Kokrajhar", "Lakhimpur", "Majuli", "Morigaon",
    "Nagaon", "Nalbari", "Sivasagar", "Sonitpur", "South Salmara-Mankachar", "Tinsukia", "Udalguri", "West Karbi Anglong"
  ],
  "Bihar": [
    "Araria", "Arwal", "Aurangabad", "Banka", "Begusarai", "Bhagalpur", "Bhojpur", "Buxar", "Darbhanga",
    "East Champaran", "Gaya", "Gopalganj", "Jamui", "Jehanabad", "Kaimur", "Katihar", "Khagaria", "Kishanganj",
    "Lakhisarai", "Madhepura", "Madhubani", "Munger", "Muzaffarpur", "Nalanda", "Nawada", "Patna", "Purnia",
    "Rohtas", "Saharsa", "Samastipur", "Saran", "Sheikhpura", "Sheohar", "Sitamarhi", "Siwan", "Supaul", "Vaishali",
    "West Champaran"
  ],
  "Chhattisgarh": [
    "Balod", "Baloda Bazar", "Balrampur", "Bastar", "Bemetara", "Bijapur", "Bilaspur", "Dantewada", "Dhamtari",
    "Durg", "Gariaband", "Gaurela-Pendra-Marwahi", "Janjgir-Champa", "Jashpur", "Kabirdham", "Kanker", "Kondagaon",
    "Korba", "Koriya", "Mahasamund", "Mungeli", "Narayanpur", "Raigarh", "Raipur", "Rajnandgaon", "Sukma", "Surajpur", "Surguja"
  ],
  "Goa": [
    "North Goa", "South Goa"
  ],
  "Gujarat": [
    "Ahmedabad", "Amreli", "Anand", "Aravalli", "Banaskantha", "Bharuch", "Bhavnagar",
    "Botad", "Chhota Udaipur", "Dahod", "Dang", "Devbhoomi Dwarka", "Gandhinagar",
    "Gir Somnath", "Jamnagar", "Junagadh", "Kheda", "Kutch", "Mahisagar", "Mehsana",
    "Morbi", "Narmada", "Navsari", "Panchmahal", "Patan", "Porbandar", "Rajkot",
    "Sabarkantha", "Surat", "Surendranagar", "Tapi", "Vadodara", "Valsad"
  ],
  "Haryana": [
    "Ambala", "Bhiwani", "Charkhi Dadri", "Faridabad", "Fatehabad", "Gurugram", "Hisar", "Jhajjar", "Jind",
    "Kaithal", "Karnal", "Kurukshetra", "Mahendragarh", "Nuh", "Palwal", "Panchkula", "Panipat", "Rewari",
    "Rohtak", "Sirsa", "Sonipat", "Yamunanagar"
  ],
  "Himachal Pradesh": [
    "Bilaspur", "Chamba", "Hamirpur", "Kangra", "Kinnaur", "Kullu", "Lahaul and Spiti", "Mandi", "Shimla",
    "Sirmaur", "Solan", "Una"
  ],
  "Jharkhand": [
    "Bokaro", "Chatra", "Deoghar", "Dhanbad", "Dumka", "East Singhbhum", "Garhwa", "Giridih", "Godda", "Gumla",
    "Hazaribagh", "Jamtara", "Khunti", "Koderma", "Latehar", "Lohardaga", "Pakur", "Palamu", "Ramgarh", "Ranchi",
    "Sahibganj", "Seraikela Kharsawan", "Simdega", "West Singhbhum"
  ],
  "Karnataka": [
    "Bagalkot", "Ballari", "Belagavi", "Bengaluru Rural", "Bengaluru Urban", "Bidar", "Chamarajanagar", "Chikballapur",
    "Chikkamagaluru", "Chitradurga", "Dakshina Kannada", "Davanagere", "Dharwad", "Gadag", "Hassan", "Haveri",
    "Kalaburagi", "Kodagu", "Kolar", "Koppal", "Mandya", "Mysuru", "Raichur", "Ramanagara", "Shivamogga", "Tumakuru",
    "Udupi", "Uttara Kannada", "Vijayapura", "Yadgir"
  ],
  "Kerala": [
    "Alappuzha", "Ernakulam", "Idukki", "Kannur", "Kasaragod", "Kollam", "Kottayam", "Kozhikode", "Malappuram",
    "Palakkad", "Pathanamthitta", "Thiruvananthapuram", "Thrissur", "Wayanad"
  ],
  "Madhya Pradesh": [
    "Agar Malwa", "Alirajpur", "Anuppur", "Ashoknagar", "Balaghat", "Barwani", "Betul", "Bhind", "Bhopal", "Burhanpur",
    "Chhatarpur", "Chhindwara", "Damoh", "Datia", "Dewas", "Dhar", "Dindori", "Guna", "Gwalior", "Harda", "Hoshangabad",
    "Indore", "Jabalpur", "Jhabua", "Katni", "Khandwa", "Khargone", "Mandla", "Mandsaur", "Morena", "Narsinghpur",
    "Neemuch", "Panna", "Raisen", "Rajgarh", "Ratlam", "Rewa", "Sagar", "Satna", "Sehore", "Seoni", "Shahdol",
    "Shajapur", "Sheopur", "Shivpuri", "Sidhi", "Singrauli", "Tikamgarh", "Ujjain", "Umaria", "Vidisha"
  ],
  "Maharashtra": [
    "Ahmednagar", "Akola", "Amravati", "Aurangabad", "Beed", "Bhandara", "Buldhana", "Chandrapur",
    "Dhule", "Gadchiroli", "Gondia", "Hingoli", "Jalgaon", "Jalna", "Kolhapur", "Latur", "Mumbai City",
    "Mumbai Suburban", "Nagpur", "Nanded", "Nandurbar", "Nashik", "Osmanabad", "Palghar", "Parbhani",
    "Pune", "Raigad", "Ratnagiri", "Sangli", "Satara", "Sindhudurg", "Solapur", "Thane", "Wardha",
    "Washim", "Yavatmal"
  ],
  "Manipur": [
    "Bishnupur", "Chandel", "Churachandpur", "Imphal East", "Imphal West", "Jiribam", "Kakching", "Kamjong",
    "Kangpokpi", "Noney", "Pherzawl", "Senapati", "Tamenglong", "Tengnoupal", "Thoubal", "Ukhrul"
  ],
  "Meghalaya": [
    "East Khasi Hills", "East Jaintia Hills", "Eastern West Khasi Hills", "North Garo Hills",
    "Ri Bhoi", "South Garo Hills", "South West Garo Hills", "South West Khasi Hills",
    "West Garo Hills", "West Jaintia Hills", "West Khasi Hills"
  ],
  "Mizoram": [
    "Aizawl", "Champhai", "Hnahthial", "Khawzawl", "Kolasib", "Lawngtlai", "Lunglei",
    "Mamit", "Saiha", "Saitual", "Serchhip"
  ],
  "Nagaland": [
    "Dimapur", "Kiphire", "Kohima", "Longleng", "Mokokchung", "Mon", "Noklak", "Peren",
    "Phek", "Tuensang", "Wokha", "Zunheboto"
  ],
  "Odisha": [
    "Angul", "Balangir", "Balasore", "Bargarh", "Bhadrak", "Boudh", "Cuttack", "Deogarh", "Dhenkanal",
    "Gajapati", "Ganjam", "Jagatsinghpur", "Jajpur", "Jharsuguda", "Kalahandi", "Kandhamal", "Kendrapara",
    "Kendujhar", "Khordha", "Koraput", "Malkangiri", "Mayurbhanj", "Nabarangpur", "Nayagarh", "Nuapada",
    "Puri", "Rayagada", "Sambalpur", "Subarnapur", "Sundargarh"
  ],
  "Punjab": [
    "Amritsar", "Barnala", "Bathinda", "Faridkot", "Fatehgarh Sahib", "Fazilka", "Ferozepur", "Gurdaspur",
    "Hoshiarpur", "Jalandhar", "Kapurthala", "Ludhiana", "Mansa", "Moga", "Mohali", "Muktsar", "Pathankot",
    "Patiala", "Rupnagar", "Sangrur", "Shaheed Bhagat Singh Nagar", "Tarn Taran"
  ],
  "Rajasthan": [
    "Ajmer", "Alwar", "Banswara", "Baran", "Barmer", "Bharatpur", "Bhilwara", "Bikaner", "Bundi",
    "Chittorgarh", "Churu", "Dausa", "Dholpur", "Dungarpur", "Hanumangarh", "Jaipur", "Jaisalmer",
    "Jalore", "Jhalawar", "Jhunjhunu", "Jodhpur", "Karauli", "Kota", "Nagaur", "Pali", "Pratapgarh",
    "Rajsamand", "Sawai Madhopur", "Sikar", "Sirohi", "Sri Ganganagar", "Tonk", "Udaipur"
  ],
  "Sikkim": [
    "East Sikkim", "North Sikkim", "South Sikkim", "West Sikkim"
  ],
  "Tamil Nadu": [
    "Ariyalur", "Chennai", "Coimbatore", "Cuddalore", "Dharmapuri", "Dindigul", "Erode",
    "Kanchipuram", "Kanyakumari", "Karur", "Krishnagiri", "Madurai", "Nagapattinam",
    "Namakkal", "Nilgiris", "Perambalur", "Pudukkottai", "Ramanathapuram", "Salem",
    "Sivaganga", "Thanjavur", "Theni", "Thoothukudi", "Tiruchirappalli", "Tirunelveli",
    "Tiruppur", "Tiruvallur", "Tiruvannamalai", "Tiruvarur", "Vellore", "Viluppuram",
    "Virudhunagar"
  ],
  "Telangana": [
    "Adilabad", "Bhadradri Kothagudem", "Hyderabad", "Jagtial", "Jangaon", "Jayashankar Bhupalpally",
    "Jogulamba Gadwal", "Kamareddy", "Karimnagar", "Khammam", "Komaram Bheem", "Mahabubabad",
    "Mahabubnagar", "Mancherial", "Medak", "Medchal-Malkajgiri", "Mulugu", "Nagarkurnool",
    "Narayanpet", "Nalgonda", "Nirmal", "Nizamabad", "Peddapalli", "Rajanna Sircilla", "Rangareddy",
    "Sangareddy", "Siddipet", "Suryapet", "Vikarabad", "Wanaparthy", "Warangal Rural", "Warangal Urban", "Yadadri Bhuvanagiri"
  ],
  "Tripura": [
    "Dhalai", "Gomati", "Khowai", "North Tripura", "Sepahijala", "South Tripura", "Unakoti", "West Tripura"
  ],
  "Uttar Pradesh": [
    "Agra", "Aligarh", "Allahabad", "Ambedkar Nagar", "Amethi", "Amroha", "Auraiya", "Azamgarh",
    "Baghpat", "Bahraich", "Ballia", "Balrampur", "Banda", "Barabanki", "Bareilly", "Basti",
    "Bhadohi", "Bijnor", "Budaun", "Bulandshahr", "Chandauli", "Chitrakoot", "Deoria", "Etah",
    "Etawah", "Faizabad", "Farrukhabad", "Fatehpur", "Firozabad", "Gautam Buddha Nagar",
    "Ghaziabad", "Ghazipur", "Gonda", "Gorakhpur", "Hamirpur", "Hapur", "Hardoi", "Hathras",
    "Jalaun", "Jaunpur", "Jhansi", "Kannauj", "Kanpur Dehat", "Kanpur Nagar", "Kasganj",
    "Kaushambi", "Kheri", "Kushinagar", "Lalitpur", "Lucknow", "Maharajganj", "Mahoba",
    "Mainpuri", "Mathura", "Mau", "Meerut", "Mirzapur", "Moradabad", "Muzaffarnagar",
    "Pilibhit", "Pratapgarh", "Raebareli", "Rampur", "Saharanpur", "Sambhal", "Sant Kabir Nagar",
    "Shahjahanpur", "Shamli", "Shravasti", "Siddharthnagar", "Sitapur", "Sonbhadra", "Sultanpur",
    "Unnao", "Varanasi"
  ],
  "Uttarakhand": [
    "Almora", "Bageshwar", "Chamoli", "Champawat", "Dehradun", "Haridwar", "Nainital",
    "Pauri Garhwal", "Pithoragarh", "Rudraprayag", "Tehri Garhwal", "Udham Singh Nagar", "Uttarkashi"
  ],
  "West Bengal": [
    "Alipurduar", "Bankura", "Birbhum", "Cooch Behar", "Dakshin Dinajpur", "Darjeeling", "Hooghly",
    "Howrah", "Jalpaiguri", "Jhargram", "Kalimpong", "Kolkata", "Malda", "Murshidabad", "Nadia",
    "North 24 Parganas", "Paschim Bardhaman", "Paschim Medinipur", "Purba Bardhaman", "Purba Medinipur",
    "Purulia", "South 24 Parganas", "Uttar Dinajpur"
  ],
  "Delhi": [
    "Central Delhi", "East Delhi", "New Delhi", "North Delhi", "North East Delhi",
    "North West Delhi", "Shahdara", "South Delhi", "South East Delhi", "South West Delhi",
    "West Delhi"
  ],
  "Andaman and Nicobar Islands": [
    "Nicobar", "North and Middle Andaman", "South Andaman"
  ],
  "Chandigarh": [
    "Chandigarh"
  ],
  "Dadra and Nagar Haveli and Daman and Diu": [
    "Dadra and Nagar Haveli", "Daman", "Diu"
  ],
  "Jammu and Kashmir": [
    "Anantnag", "Bandipora", "Baramulla", "Budgam", "Doda", "Ganderbal", "Jammu", "Kathua",
    "Kishtwar", "Kulgam", "Kupwara", "Poonch", "Pulwama", "Rajouri", "Ramban", "Reasi",
    "Samba", "Shopian", "Srinagar", "Udhampur"
  ],
  "Ladakh": [
    "Kargil", "Leh"
  ],
  "Lakshadweep": [
    "Lakshadweep"
  ],
  "Puducherry": [
    "Karaikal", "Mahe", "Puducherry", "Yanam"
  ],
  "Other": ["Other"]
};

const ALL_STATES = Object.keys(STATE_DISTRICTS);

interface FormData {
  admission: {
    grNumber: string;
    capRound: string;
    admissionType: string;
    batch: string;
    admissionDate: Date | null;
   
    applicationId: string;
    stateMeritNumber: string;
    generalMeritNumber: string;
  };
  personal: {
    firstName: string;
    lastName: string;
    middleName: string;
    dateOfBirth: Date | null;
    gender: string;
    bloodGroup: string;
    birthPlace: string;
    nationality: string;
    fatherName: string;
    motherName: string;
    fatherOccupation: string;
    familyIncome: string;
    religion: string;
    category: string;
    motherTongue: string;
    aadharNumber: string;
    photo: string | null;
    branch: string;
  };
  contact: {
    personalEmail: string;
    phoneNumber: string;
    alternatePhone: string;
    parentPhone: string;
    emergencyContactName: string;
    emergencyContactPhone: string;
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
  academic: {
    // Current Education
    branch: string;
    semester: string;
    division: string;
    
    batch: string;
    

    // Previous Education
    previousInstitution: string;
    previousQualification: string;
    previousScore: string;
  };
  documents: {
    aadharNumber: string;
    panNumber: string;
    passportNumber: string;
    aadharCard: File | null;
    panCard: File | null;
    previousMarksheet: File | null;
    domicileCertificate: File | null;
  };
  banking: {
    accountHolderName: string;
    accountNumber: string;
    bankName: string;
    ifscCode: string;
    branchName: string;
  };
  other: {
    hostelRequired: boolean;
    transportRequired: boolean;
    scholarshipRequired: boolean;
    personWithDisability: boolean;
    confirmAccuracy: boolean;
    consentDataProcessing: boolean;
    additionalNotes: string;
  };
}

const StudentRegister = () => {
  const [activeTab, setActiveTab] = useState("admission");
  const [progress, setProgress] = useState(0);
  const [photoURL, setPhotoURL] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || '';

  const [formData, setFormData] = useState<FormData>({
    admission: {
      grNumber: null,
      capRound: "",
      admissionType: "",
      batch: "",
      admissionDate: null,
    
      applicationId: "",
      stateMeritNumber: "",
      generalMeritNumber: "",
    },
    personal: {
      firstName: "",
      lastName: "",
      middleName: "",
      dateOfBirth: null,
      gender: "",
      bloodGroup: "",
      birthPlace: "",
      nationality: "",
      fatherName: "",
      motherName: "",
      fatherOccupation: "",
      familyIncome: "",
      religion: "",
      category: "",
      motherTongue: "",
      aadharNumber: "",
      photo: null,
      branch: "",
    },
    contact: {
      personalEmail: "",
      phoneNumber: "",
      alternatePhone: "",
      parentPhone: "",
      emergencyContactName: "",
      emergencyContactPhone: "",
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
    academic: {
      branch: "",
      semester: "",
      division: "",
    
      batch: "",
      
      previousInstitution: "",
      previousQualification: "",
      previousScore: "",
    },
    documents: {
      aadharNumber: "",
      panNumber: "",
      passportNumber: "",
      aadharCard: null,
      panCard: null,
      previousMarksheet: null,
      domicileCertificate: null,
    },
    banking: {
      accountHolderName: "",
      accountNumber: "",
      bankName: "",
      ifscCode: "",
      branchName: ""
    },
    other: {
      hostelRequired: false,
      transportRequired: false,
      scholarshipRequired: false,
      personWithDisability: false,
      confirmAccuracy: false,
      consentDataProcessing: false,
      additionalNotes: "",
    },
  });

  const [presentDistricts, setPresentDistricts] = useState<string[]>([]);

  useEffect(() => {
    const selectedState = formData.address.present.state;
    if (selectedState && STATE_DISTRICTS[selectedState]) {
      setPresentDistricts(STATE_DISTRICTS[selectedState]);
    } else {
      setPresentDistricts([]);
    }
  }, [formData.address.present.state]);

  useEffect(() => {
    const selectedState = formData.address.permanent.state;
    if (selectedState && STATE_DISTRICTS[selectedState]) {
      setPresentDistricts(STATE_DISTRICTS[selectedState]);
    } else {
      setPresentDistricts([]);
    }
  }, [formData.address.permanent.state]);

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

  const handleInputChange = (section: keyof FormData, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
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
        toast.error("File size exceeds 2MB limit");
        e.target.value = '';
        return;
      }

      // Check file type
      const allowedTypes = documentType === 'previousMarksheet' || documentType === 'domicileCertificate'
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

  const saveForm = async () => {
    try {
      // Validate form data
      if (!validateForm()) {
        return;
      }

      // Generate temporary student ID and password
      const tempStudentId = `N${Date.now().toString().slice(-8)}`;
      const tempPassword = Math.random().toString(36).slice(-8);

      // Get next display order
      const lastStudent = await axios.get('/api/students?sort=displayOrder&limit=1');
      const nextDisplayOrder = lastStudent.data.length > 0 ? lastStudent.data[0].displayOrder + 1 : 1;

      // Format the data for MongoDB storage
      const studentData = {
        // Required fields
        studentId: tempStudentId,
        branch: formData.academic.branch,
        semester: formData.academic.semester,
        dateOfBirth: formData.personal.dateOfBirth,
        gender: formData.personal.gender,
        status: 'inactive',
        password: tempPassword,

        // Basic identification
        name: `${formData.personal.firstName} ${formData.personal.middleName ? formData.personal.middleName + ' ' : ''}${formData.personal.lastName}`,
        firstName: formData.personal.firstName,
        middleName: formData.personal.middleName,
        lastName: formData.personal.lastName,
        email: formData.contact.personalEmail,
        phone: formData.contact.phoneNumber,

        // Display fields
        shortName: `${formData.personal.firstName.charAt(0)}${formData.personal.lastName.charAt(0)}`,
        printName: `${formData.personal.firstName.toUpperCase()} ${formData.personal.lastName.toUpperCase()}`,
        description: `${formData.admission.batch || ''} student`,
        displayOrder: nextDisplayOrder,

        // Admission details
        grNumber: formData.admission.grNumber,
        capRound: formData.admission.capRound,
        admissionType: formData.admission.admissionType,
        applicationId: formData.admission.applicationId,
        stateMeritNo: formData.admission.stateMeritNumber,
        generalMeritNo: formData.admission.generalMeritNumber,
        admissionDate: formData.admission.admissionDate,

        // Personal details
        bloodGroup: formData.personal.bloodGroup,
        birthPlace: formData.personal.birthPlace,
        nationality: formData.personal.nationality,
        fathersName: formData.personal.fatherName,
        mothersName: formData.personal.motherName,
        fatherOccupation: formData.personal.fatherOccupation,
        annualIncome: formData.personal.familyIncome,
        religion: formData.personal.religion,
        category: formData.personal.category,
        motherTongue: formData.personal.motherTongue,
        aadharNumber: formData.personal.aadharNumber,

        // Contact details
        personalEmail: formData.contact.personalEmail,
        alternatePhone: formData.contact.alternatePhone,
        parentPhone: formData.contact.parentPhone,
        emergencyContactName: formData.contact.emergencyContactName,
        emergencyContactPhone: formData.contact.emergencyContactPhone,

        // Address information
        presentAddress: formData.address.present,
        permanentAddress: {
          ...formData.address.permanent,
          sameAsPresentAddress: formData.address.sameAsPresentAddress
        },

        // Academic details
        department: formData.academic.branch,
        year: `Year ${Math.ceil(parseInt(formData.academic.semester) / 2)}`,
        division: formData.academic.division,
        batch: formData.academic.batch,
        yearOfPassing: (parseInt(formData.academic.batch.split('-')[0]) + 4).toString(),

        // Previous education
        previousInstituteName: formData.academic.previousInstitution,
        previousQualification: formData.academic.previousQualification,
        previousScore: formData.academic.previousScore,
        // Document details
        documents: {
          aadharNumber: formData.documents.aadharNumber,
          panNumber: formData.documents.panNumber,
          passportNumber: formData.documents.passportNumber
        },

        // Other details
        hostelRequired: formData.other.hostelRequired,
        transportRequired: formData.other.transportRequired,
        scholarshipRequired: formData.other.scholarshipRequired,
        isHandicapped: formData.other.personWithDisability
      };

      // Create FormData for file uploads
      const formDataToSend = new FormData();
      
      // Add student data
      formDataToSend.append('studentData', JSON.stringify(studentData));

      // Add photo if exists
      if (formData.personal.photo) {
        // Convert base64 to blob
        const photoBlob = await fetch(formData.personal.photo).then(r => r.blob());
        formDataToSend.append('photo', photoBlob, 'photo.jpg');
      }

      // Add documents if they exist
      if (formData.documents.aadharCard) {
        formDataToSend.append('aadharCard', formData.documents.aadharCard);
      }
      if (formData.documents.panCard) {
        formDataToSend.append('panCard', formData.documents.panCard);
      }
      if (formData.documents.previousMarksheet) {
        formDataToSend.append('previousMarksheet', formData.documents.previousMarksheet);
      }
      if (formData.documents.domicileCertificate) {
        formDataToSend.append('domicileCertificate', formData.documents.domicileCertificate);
      }

      // Send registration request
      const response = await axios.post('/api/students/register', formDataToSend, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      if (response.data.success) {
        toast.success('Student registered successfully');
        // Reset form
        setFormData({
          admission: {
            grNumber: null,
            capRound: "",
            admissionType: "",
            batch: "",
            admissionDate: null,
            applicationId: "",
            stateMeritNumber: "",
            generalMeritNumber: "",
          },
          personal: {
            firstName: "",
            lastName: "",
            middleName: "",
            dateOfBirth: null,
            gender: "",
            bloodGroup: "",
            birthPlace: "",
            nationality: "",
            fatherName: "",
            motherName: "",
            fatherOccupation: "",
            familyIncome: "",
            religion: "",
            category: "",
            motherTongue: "",
            aadharNumber: "",
            photo: null,
            branch: "",
          },
          contact: {
            personalEmail: "",
            phoneNumber: "",
            alternatePhone: "",
            parentPhone: "",
            emergencyContactName: "",
            emergencyContactPhone: "",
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
          academic: {
            branch: "",
            semester: "",
            division: "",
            batch: "",
            previousInstitution: "",
            previousQualification: "",
            previousScore: "",
          },
          documents: {
            aadharNumber: "",
            panNumber: "",
            passportNumber: "",
            aadharCard: null,
            panCard: null,
            previousMarksheet: null,
            domicileCertificate: null,
          },
          banking: {
            accountHolderName: "",
            accountNumber: "",
            bankName: "",
            ifscCode: "",
            branchName: "",
          },
          other: {
            hostelRequired: false,
            transportRequired: false,
            scholarshipRequired: false,
            personWithDisability: false,
            confirmAccuracy: false,
            consentDataProcessing: false,
            additionalNotes: "",
          }
        });
        setPhotoURL(null);
        setProgress(0);
        setActiveTab("admission");
      } else {
        toast.error(response.data.message || 'Failed to register student');
      }
    } catch (error) {
      console.error('Error registering student:', error);
      toast.error('Failed to register student');
    }
  };

  const validateForm = () => {
    if (!formData.personal.firstName || !formData.personal.lastName) {
      toast.error("Please enter first and last name");
      return false;
    }

    if (!formData.contact.phoneNumber) {
      toast.error("Please ensure phone number is filled");
      return false;
    }

    if (!formData.contact.personalEmail) {
      toast.error("Please provide a personal email address to receive registration details");
      return false;
    }

    if (!formData.academic.semester) {
      toast.error("Please select semester");
      return false;
    }

    if (!formData.academic.branch) {
      toast.error("Please select branch");
      return false;
    }

    if (!formData.personal.dateOfBirth) {
      toast.error("Please enter date of birth");
      return false;
    }

    if (!formData.personal.gender) {
      toast.error("Please select gender");
      return false;
    }

    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.contact.phoneNumber.replace(/\D/g, ''))) {
      toast.error("Please enter a valid 10-digit phone number");
      return false;
    }

    if (!formData.other.confirmAccuracy || !formData.other.consentDataProcessing) {
      toast.error("Please confirm accuracy and consent to data processing before saving");
      setActiveTab("other");
      return false;
    }

    return true;
  };

  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <div >
        <h1 className="text-2xl font-bold mb-4">Student Registration</h1>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Add New Student</h2>
              <p className="text-sm text-gray-500">Complete all details to add a new student to the system</p>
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
                    alt="Student"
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
              className="bg-[hsl(var(--theme-dark))] h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
            <div className="text-right mt-1 text-xs text-gray-500">{progress}%</div>
          </div>

          <div className="flex flex-wrap gap-2 border-b border-gray-200 mb-6">
            <Button
              variant={activeTab === "admission" ? "secondary" : "ghost"}
              className={`gap-1 rounded-none border-b-2 ${activeTab === "admission" ? "border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]" : "border-transparent"}`}
              onClick={() => setActiveTab("admission")}
            >
              <FileText className="h-4 w-4" /> Admission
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
              variant={activeTab === "academic" ? "secondary" : "ghost"}
              className={`gap-1 rounded-none border-b-2 ${activeTab === "academic" ? "border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]" : "border-transparent"}`}
              onClick={() => setActiveTab("academic")}
            >
              <GraduationCap className="h-4 w-4" /> Academic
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
            {activeTab === "admission" && (
              <div>
                <h2 className="text-xl font-semibold flex items-center mb-2">
                  <FileText className="h-5 w-5 mr-2" />
                  Admission Details
                </h2>
                <p className="text-sm text-gray-500 mb-6">Enter the student's admission information</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="capRound">CAP Round</Label>
                    <Select
                      value={formData.admission.capRound}
                      onValueChange={(value) => handleInputChange("admission", "capRound", value)}
                    >
                      <SelectTrigger id="capRound" className="mt-1">
                        <SelectValue placeholder="Select CAP Round" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">Round 1</SelectItem>
                        <SelectItem value="2">Round 2</SelectItem>
                        <SelectItem value="3">Round 3</SelectItem>
                        <SelectItem value="institute">Institute Level</SelectItem>
                        <SelectItem value="management">Management Quota</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="admissionType">Admission Type</Label>
                    <Select
                      value={formData.admission.admissionType}
                      onValueChange={(value) => handleInputChange("admission", "admissionType", value)}
                    >
                      <SelectTrigger id="admissionType" className="mt-1">
                        <SelectValue placeholder="Select Admission Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="regular">Regular</SelectItem>
                        <SelectItem value="transfer">Transfer</SelectItem>
                        <SelectItem value="lateral">Lateral Entry</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="applicationId">Application ID</Label>
                    <Input
                      id="applicationId"
                      placeholder="Enter Application ID"
                      value={formData.admission.applicationId}
                      onChange={(e) => handleInputChange("admission", "applicationId", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="stateMeritNumber">State Merit Number</Label>
                    <Input
                      id="stateMeritNumber"
                      placeholder="Enter State Merit Number"
                      value={formData.admission.stateMeritNumber}
                      onChange={(e) => handleInputChange("admission", "stateMeritNumber", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="generalMeritNumber">General Merit Number</Label>
                    <Input
                      id="generalMeritNumber"
                      placeholder="Enter General Merit Number"
                      value={formData.admission.generalMeritNumber}
                      onChange={(e) => handleInputChange("admission", "generalMeritNumber", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="batch">Batch</Label>
                    <Select
                      value={formData.admission.batch}
                      onValueChange={(value) => handleInputChange("admission", "batch", value)}
                    >
                      <SelectTrigger id="batch" className="mt-1">
                        <SelectValue placeholder="Select Batch" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="2023-24">2023-24</SelectItem>
                        <SelectItem value="2024-25">2024-25</SelectItem>
                        <SelectItem value="2025-26">2025-26</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="admissionDate">Admission Date</Label>
                    <DatePicker
                      date={formData.admission.admissionDate}
                      onDateChange={(date) => handleInputChange("admission", "admissionDate", date)}
                      className="w-full mt-1"
                      placeholder="Select admission date"
                    />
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
                <p className="text-sm text-gray-500 mb-6">Enter the student's personal information</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <Label htmlFor="firstName" className="flex items-start gap-1 mb-1.5">
                      First Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="firstName"
                      placeholder="First Name"
                      value={formData.personal.firstName}
                      onChange={(e) => handleInputChange("personal", "firstName", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="middleName">Middle Name</Label>
                    <Input
                      id="middleName"
                      placeholder="Middle Name"
                      value={formData.personal.middleName}
                      onChange={(e) => handleInputChange("personal", "middleName", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="lastName" className="flex items-start gap-1 mb-1.5">
                      Last Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="lastName"
                      placeholder="Last Name"
                      value={formData.personal.lastName}
                      onChange={(e) => handleInputChange("personal", "lastName", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="gender" className="flex items-start gap-1 mb-1.5">
                      Gender <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={formData.personal.gender}
                      onValueChange={(value) => handleInputChange("personal", "gender", value)}
                    >
                      <SelectTrigger id="gender">
                        <SelectValue placeholder="Select Gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="bloodGroup">Blood Group</Label>
                    <Select
                      value={formData.personal.bloodGroup}
                      onValueChange={(value) => handleInputChange("personal", "bloodGroup", value)}
                    >
                      <SelectTrigger id="bloodGroup">
                        <SelectValue placeholder="Select Blood Group" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="A+">A+</SelectItem>
                        <SelectItem value="A-">A-</SelectItem>
                        <SelectItem value="B+">B+</SelectItem>
                        <SelectItem value="B-">B-</SelectItem>
                        <SelectItem value="AB+">AB+</SelectItem>
                        <SelectItem value="AB-">AB-</SelectItem>
                        <SelectItem value="O+">O+</SelectItem>
                        <SelectItem value="O-">O-</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="dateOfBirth" className="flex items-start gap-1 mb-1.5">
                      Date of Birth <span className="text-red-500">*</span>
                    </Label>
                    <DatePicker
                      date={formData.personal.dateOfBirth}
                      onDateChange={(date) => handleInputChange("personal", "dateOfBirth", date)}
                      className="w-full"
                      placeholder="Pick a date"
                    />
                  </div>

                  <div>
                    <Label htmlFor="birthPlace">Birth Place</Label>
                    <Input
                      id="birthPlace"
                      placeholder="Place of Birth"
                      value={formData.personal.birthPlace}
                      onChange={(e) => handleInputChange("personal", "birthPlace", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="nationality">Nationality</Label>
                    <Input
                      id="nationality"
                      placeholder="Nationality"
                      value={formData.personal.nationality}
                      onChange={(e) => handleInputChange("personal", "nationality", e.target.value)}
                    />
                  </div>

                  <div className="col-span-full mt-2">
                    <h3 className="text-lg font-semibold mb-3">Family Information</h3>
                  </div>

                  <div>
                    <Label htmlFor="fatherName">Father's Name</Label>
                    <Input
                      id="fatherName"
                      placeholder="Father's Name"
                      value={formData.personal.fatherName}
                      onChange={(e) => handleInputChange("personal", "fatherName", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="motherName">Mother's Name</Label>
                    <Input
                      id="motherName"
                      placeholder="Mother's Name"
                      value={formData.personal.motherName}
                      onChange={(e) => handleInputChange("personal", "motherName", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="fatherOccupation">Father's Occupation</Label>
                    <Input
                      id="fatherOccupation"
                      placeholder="Father's Occupation"
                      value={formData.personal.fatherOccupation}
                      onChange={(e) => handleInputChange("personal", "fatherOccupation", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="familyIncome">Annual Family Income</Label>
                    <Input
                      id="familyIncome"
                      placeholder="Annual Income"
                      value={formData.personal.familyIncome}
                      onChange={(e) => handleInputChange("personal", "familyIncome", e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="religion">Religion</Label>
                    <Select
                      value={formData.personal.religion}
                      onValueChange={(value) => handleInputChange("personal", "religion", value)}
                    >
                      <SelectTrigger id="religion">
                        <SelectValue placeholder="Select Religion" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hindu">Hindu</SelectItem>
                        <SelectItem value="muslim">Muslim</SelectItem>
                        <SelectItem value="christian">Christian</SelectItem>
                        <SelectItem value="sikh">Sikh</SelectItem>
                        <SelectItem value="buddhist">Buddhist</SelectItem>
                        <SelectItem value="jain">Jain</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select
                      value={formData.personal.category}
                      onValueChange={(value) => handleInputChange("personal", "category", value)}
                    >
                      <SelectTrigger id="category">
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General</SelectItem>
                        <SelectItem value="obc">OBC</SelectItem>
                        <SelectItem value="sc">SC</SelectItem>
                        <SelectItem value="st">ST</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="motherTongue">Mother Tongue</Label>
                    <Select
                      value={formData.personal.motherTongue}
                      onValueChange={(value) => handleInputChange("personal", "motherTongue", value)}
                    >
                      <SelectTrigger id="motherTongue">
                        <SelectValue placeholder="Select Mother Tongue" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hindi">Hindi</SelectItem>
                        <SelectItem value="english">English</SelectItem>
                        <SelectItem value="marathi">Marathi</SelectItem>
                        <SelectItem value="gujarati">Gujarati</SelectItem>
                        <SelectItem value="punjabi">Punjabi</SelectItem>
                        <SelectItem value="tamil">Tamil</SelectItem>
                        <SelectItem value="telugu">Telugu</SelectItem>
                        <SelectItem value="kannada">Kannada</SelectItem>
                        <SelectItem value="malayalam">Malayalam</SelectItem>
                        <SelectItem value="bengali">Bengali</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="branch">Branch</Label>
                    <Select
                      value={formData.personal.branch}
                      onValueChange={(value) => handleInputChange("personal", "branch", value)}
                    >
                      <SelectTrigger id="branch">
                        <SelectValue placeholder="Select Branch" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Computer Science">Computer Science</SelectItem>
                        <SelectItem value="Information Technology">Information Technology</SelectItem>
                        <SelectItem value="Mechanical Engineering">Mechanical Engineering</SelectItem>
                        <SelectItem value="Electrical Engineering">Electrical Engineering</SelectItem>
                        <SelectItem value="Civil Engineering">Civil Engineering</SelectItem>
                      </SelectContent>
                    </Select>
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
                <p className="text-sm text-gray-500 mb-6">Enter the student's contact details</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="personalEmail" className="flex items-start gap-1 mb-1.5">
                      Personal Email <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="personalEmail"
                      type="email"
                      placeholder="personal.email@example.com"
                      value={formData.contact.personalEmail}
                      onChange={(e) => handleInputChange("contact", "personalEmail", e.target.value)}
                      className="mt-1"
                    />
                    <p className="text-xs text-gray-500 mt-1">This will be used to receive registration details</p>
                  </div>

                  <div>
                    <Label htmlFor="phoneNumber" className="flex items-start gap-1 mb-1.5">
                      Phone Number <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="phoneNumber"
                      placeholder="10-digit mobile number"
                      value={formData.contact.phoneNumber}
                      onChange={(e) => {
                        // Allow only numbers in phone number
                        const value = e.target.value.replace(/\D/g, '');
                        if (value.length <= 10) {
                          handleInputChange("contact", "phoneNumber", value);
                        }
                      }}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="alternatePhone">Alternate Phone</Label>
                    <Input
                      id="alternatePhone"
                      placeholder="Alternate Phone Number"
                      value={formData.contact.alternatePhone}
                      onChange={(e) => handleInputChange("contact", "alternatePhone", e.target.value)}
                      className="mt-1"
                    />
                  </div>

                  <div className="col-span-full mt-2">
                    <h3 className="text-lg font-semibold mb-3">Emergency Contact Information</h3>
                  </div>

                  <div>
                    <Label htmlFor="parentPhone">Parent Phone</Label>
                    <Input
                      id="parentPhone"
                      placeholder="Parent's Phone Number"
                      value={formData.contact.parentPhone}
                      onChange={(e) => handleInputChange("contact", "parentPhone", e.target.value)}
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
                </div>
              </div>
            )}

            {activeTab === "address" && (
              <div>
                <h2 className="text-xl font-semibold flex items-center mb-2">
                  <MapPin className="h-5 w-5 mr-2" />
                  Address Information
                </h2>
                <p className="text-sm text-gray-500 mb-6">Enter the student's address details</p>

                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Present Address</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <Label htmlFor="presentAddressLine1">Address Line 1</Label>
                      <Input
                        id="presentAddressLine1"
                        placeholder="House/Flat No., Building Name"
                        value={formData.address.present.addressLine1}
                        onChange={(e) => handleNestedInputChange("address", "present", "addressLine1", e.target.value)}
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="presentAddressLine2">Address Line 2</Label>
                      <Input
                        id="presentAddressLine2"
                        placeholder="Street, Area"
                        value={formData.address.present.addressLine2}
                        onChange={(e) => handleNestedInputChange("address", "present", "addressLine2", e.target.value)}
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="presentCity">City</Label>
                      <Input
                        id="presentCity"
                        placeholder="Enter City"
                        value={formData.address.present.city}
                        onChange={(e) => handleNestedInputChange("address", "present", "city", e.target.value)}
                        className="mt-1"
                      />
                    </div>

                    <div>
                      <Label htmlFor="presentState">State</Label>
                      <Select
                        value={formData.address.present.state}
                        onValueChange={(value) => handleNestedInputChange("address", "present", "state", value)}
                      >
                        <SelectTrigger id="presentState" className="mt-1">
                          <SelectValue placeholder="Select State" />
                        </SelectTrigger>
                        <SelectContent>
                          {INDIAN_STATES.map((state) => (
                            <SelectItem key={state} value={state}>{state}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="presentDistrict">District</Label>
                      <Select
                        value={formData.address.present.district}
                        onValueChange={(value) => handleNestedInputChange("address", "present", "district", value)}
                        disabled={!formData.address.present.state}
                      >
                        <SelectTrigger id="presentDistrict" className="mt-1">
                          <SelectValue placeholder="Select District" />
                        </SelectTrigger>
                        <SelectContent>
                          {formData.address.present.state && STATE_DISTRICTS[formData.address.present.state] ? (
                            STATE_DISTRICTS[formData.address.present.state].map((district) => (
                              <SelectItem key={district} value={district}>{district}</SelectItem>
                            ))
                          ) : (
                            <SelectItem value="other">Please select state first</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="presentPinCode">PIN Code</Label>
                      <Input
                        id="presentPinCode"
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
                    className="h-4 w-4 text-[hsl(var(--theme-dark))]"
                  />
                  <label htmlFor="sameAsPresentAddress" className="ml-2 text-sm font-medium text-gray-700">
                    Permanent address is same as present address
                  </label>
                </div>

                <div className={formData.address.sameAsPresentAddress ? "opacity-50 pointer-events-none" : ""}>
                  <h3 className="text-lg font-semibold mb-3">Permanent Address</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <Label htmlFor="permanentAddressLine1">Address Line 1</Label>
                      <Input
                        id="permanentAddressLine1"
                        placeholder="House/Flat No., Building Name"
                        value={formData.address.permanent.addressLine1}
                        onChange={(e) => handleNestedInputChange("address", "permanent", "addressLine1", e.target.value)}
                        className="mt-1"
                        disabled={formData.address.sameAsPresentAddress}
                      />
                    </div>

                    <div>
                      <Label htmlFor="permanentAddressLine2">Address Line 2</Label>
                      <Input
                        id="permanentAddressLine2"
                        placeholder="Street, Area"
                        value={formData.address.permanent.addressLine2}
                        onChange={(e) => handleNestedInputChange("address", "permanent", "addressLine2", e.target.value)}
                        className="mt-1"
                        disabled={formData.address.sameAsPresentAddress}
                      />
                    </div>

                    <div>
                      <Label htmlFor="permanentCity">City</Label>
                      <Input
                        id="permanentCity"
                        placeholder="Enter City"
                        value={formData.address.permanent.city}
                        onChange={(e) => handleNestedInputChange("address", "permanent", "city", e.target.value)}
                        className="mt-1"
                        disabled={formData.address.sameAsPresentAddress}
                      />
                    </div>

                    <div>
                      <Label htmlFor="permanentState">State</Label>
                      <Select
                        value={formData.address.permanent.state}
                        onValueChange={(value) => handleNestedInputChange("address", "permanent", "state", value)}
                        disabled={formData.address.sameAsPresentAddress}
                      >
                        <SelectTrigger id="permanentState" className="mt-1">
                          <SelectValue placeholder="Select State" />
                        </SelectTrigger>
                        <SelectContent>
                          {INDIAN_STATES.map((state) => (
                            <SelectItem key={state} value={state}>{state}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="permanentDistrict">District</Label>
                      <Select
                        value={formData.address.permanent.district}
                        onValueChange={(value) => handleNestedInputChange("address", "permanent", "district", value)}
                        disabled={formData.address.sameAsPresentAddress || !formData.address.permanent.state}
                      >
                        <SelectTrigger id="permanentDistrict" className="mt-1">
                          <SelectValue placeholder="Select District" />
                        </SelectTrigger>
                        <SelectContent>
                          {formData.address.permanent.state && STATE_DISTRICTS[formData.address.permanent.state] ? (
                            STATE_DISTRICTS[formData.address.permanent.state].map((district) => (
                              <SelectItem key={district} value={district}>{district}</SelectItem>
                            ))
                          ) : (
                            <SelectItem value="other">Please select state first</SelectItem>
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="permanentPinCode">PIN Code</Label>
                      <Input
                        id="permanentPinCode"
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

            {activeTab === "academic" && (
              <div>
                <h2 className="text-xl font-semibold flex items-center mb-2">
                  <GraduationCap className="h-5 w-5 mr-2" />
                  Academic Information
                </h2>
                <p className="text-sm text-gray-500 mb-6">Enter the student's academic details</p>

                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Current Education</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <Label htmlFor="academicBranch" className="flex items-start gap-1 mb-1.5">
                        Branch <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={formData.academic.branch}
                        onValueChange={(value) => handleInputChange("academic", "branch", value)}
                      >
                        <SelectTrigger id="academicBranch">
                          <SelectValue placeholder="Select Branch" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Computer Science">Computer Science</SelectItem>
                          <SelectItem value="Information Technology">Information Technology</SelectItem>
                          <SelectItem value="Mechanical Engineering">Mechanical Engineering</SelectItem>
                          <SelectItem value="Electrical Engineering">Electrical Engineering</SelectItem>
                          <SelectItem value="Civil Engineering">Civil Engineering</SelectItem>
                          <SelectItem value="Electronics Engineering">Electronics Engineering</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="semester" className="flex items-start gap-1 mb-1.5">
                        Semester <span className="text-red-500">*</span>
                      </Label>
                      <Select
                        value={formData.academic.semester}
                        onValueChange={(value) => handleInputChange("academic", "semester", value)}
                      >
                        <SelectTrigger id="semester">
                          <SelectValue placeholder="Select Semester" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">Semester 1</SelectItem>
                          <SelectItem value="2">Semester 2</SelectItem>
                          <SelectItem value="3">Semester 3</SelectItem>
                          <SelectItem value="4">Semester 4</SelectItem>
                          <SelectItem value="5">Semester 5</SelectItem>
                          <SelectItem value="6">Semester 6</SelectItem>
                          <SelectItem value="7">Semester 7</SelectItem>
                          <SelectItem value="8">Semester 8</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="division">Division</Label>
                      <Select
                        value={formData.academic.division}
                        onValueChange={(value) => handleInputChange("academic", "division", value)}
                      >
                        <SelectTrigger id="division">
                          <SelectValue placeholder="Select Division" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="A">Division A</SelectItem>
                          <SelectItem value="B">Division B</SelectItem>
                          <SelectItem value="C">Division C</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="academicBatch">Batch</Label>
                      <Select
                        value={formData.academic.batch}
                        onValueChange={(value) => handleInputChange("academic", "batch", value)}
                      >
                        <SelectTrigger id="academicBatch">
                          <SelectValue placeholder="Select Batch" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="2021-25">2021-25</SelectItem>
                          <SelectItem value="2022-26">2022-26</SelectItem>
                          <SelectItem value="2023-27">2023-27</SelectItem>
                          <SelectItem value="2024-28">2024-28</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3">Previous Education</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div>
                      <Label htmlFor="previousInstitution">Previous Institution</Label>
                      <Input
                        id="previousInstitution"
                        placeholder="Previous Institution Name"
                        value={formData.academic.previousInstitution}
                        onChange={(e) => handleInputChange("academic", "previousInstitution", e.target.value)}
                      />
                    </div>

                    <div>
                      <Label htmlFor="previousQualification">Previous Qualification</Label>
                      <Input
                        id="previousQualification"
                        placeholder="e.g., HSC, Diploma"
                        value={formData.academic.previousQualification}
                        onChange={(e) => handleInputChange("academic", "previousQualification", e.target.value)}
                      />
                    </div>

                    <div>
                      <Label htmlFor="previousScore">Previous Score (%/CGPA)</Label>
                      <Input
                        id="previousScore"
                        placeholder="Previous Score"
                        value={formData.academic.previousScore}
                        onChange={(e) => handleInputChange("academic", "previousScore", e.target.value)}
                      />
                    </div>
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
                <p className="text-sm text-gray-500 mb-6">Enter the student's identification details</p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <div>
                    <Label htmlFor="aadharNumber">Aadhar Number</Label>
                    <Input
                      id="aadharNumber"
                      placeholder="XXXX-XXXX-XXXX"
                      value={formData.documents.aadharNumber}
                      onChange={(e) => {
                        // Format Aadhar number as XXXX-XXXX-XXXX
                        let value = e.target.value.replace(/\D/g, '');
                        if (value.length > 12) value = value.slice(0, 12);
                        if (value.length > 8) value = value.slice(0, 8) + '-' + value.slice(8);
                        if (value.length > 4) value = value.slice(0, 4) + '-' + value.slice(4);
                        handleInputChange("documents", "aadharNumber", value);
                      }}
                      className="mt-1"
                    />
                    <p className="text-xs text-gray-500 mt-1">Format: XXXX-XXXX-XXXX</p>
                  </div>

                  <div>
                    <Label htmlFor="panNumber">PAN Number</Label>
                    <Input
                      id="panNumber"
                      placeholder="AAAAA0000A"
                      value={formData.documents.panNumber}
                      onChange={(e) => {
                        // Convert to uppercase for PAN format
                        let value = e.target.value.toUpperCase();
                        if (value.length > 10) value = value.slice(0, 10);
                        handleInputChange("documents", "panNumber", value);
                      }}
                      className="mt-1"
                    />
                  </div>

                  <div>
                    <Label htmlFor="passportNumber">Passport Number (if any)</Label>
                    <Input
                      id="passportNumber"
                      placeholder="Passport Number"
                      value={formData.documents.passportNumber}
                      onChange={(e) => handleInputChange("documents", "passportNumber", e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <h3 className="text-lg font-semibold mb-4">Document Uploads</h3>
                <p className="text-sm text-gray-500 mb-4">Upload scanned copies of all required documents</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {/* Aadhar Card Upload */}
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex justify-between items-center mb-2">
                      <Label htmlFor="aadharCardUpload" className="font-medium">Aadhar Card</Label>
                      {formData.documents.aadharCard && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-gray-500 hover:text-red-500"
                          onClick={() => handleDocumentRemove("aadharCard")}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    {formData.documents.aadharCard ? (
                      <div className="text-sm text-gray-700 mb-2">
                        <span className="font-medium">File:</span> {formData.documents.aadharCard.name}
                      </div>
                    ) : (
                      <div className="mb-2">
                        <Input
                          id="aadharCardUpload"
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => handleDocumentUpload("aadharCard", e)}
                          className="mt-1"
                        />
                        <p className="text-xs text-gray-500 mt-1">Upload scanned copy of Aadhar Card (PDF or JPG, max 2MB)</p>
                      </div>
                    )}
                  </div>

                  {/* PAN Card Upload */}
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex justify-between items-center mb-2">
                      <Label htmlFor="panCardUpload" className="font-medium">PAN Card</Label>
                      {formData.documents.panCard && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-gray-500 hover:text-red-500"
                          onClick={() => handleDocumentRemove("panCard")}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    {formData.documents.panCard ? (
                      <div className="text-sm text-gray-700 mb-2">
                        <span className="font-medium">File:</span> {formData.documents.panCard.name}
                      </div>
                    ) : (
                      <div className="mb-2">
                        <Input
                          id="panCardUpload"
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={(e) => handleDocumentUpload("panCard", e)}
                          className="mt-1"
                        />
                        <p className="text-xs text-gray-500 mt-1">Upload scanned copy of PAN Card (PDF or JPG, max 2MB)</p>
                      </div>
                    )}
                  </div>

                  {/* Previous Marksheet Upload */}
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex justify-between items-center mb-2">
                      <Label htmlFor="previousMarksheetUpload" className="font-medium">Previous Marksheet</Label>
                      {formData.documents.previousMarksheet && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-gray-500 hover:text-red-500"
                          onClick={() => handleDocumentRemove("previousMarksheet")}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    {formData.documents.previousMarksheet ? (
                      <div className="text-sm text-gray-700 mb-2">
                        <span className="font-medium">File:</span> {formData.documents.previousMarksheet.name}
                      </div>
                    ) : (
                      <div className="mb-2">
                        <Input
                          id="previousMarksheetUpload"
                          type="file"
                          accept=".pdf"
                          onChange={(e) => handleDocumentUpload("previousMarksheet", e)}
                          className="mt-1"
                        />
                        <p className="text-xs text-gray-500 mt-1">Upload scanned copy of HSC/Diploma Marksheet (PDF, max 2MB)</p>
                      </div>
                    )}
                  </div>

                  {/* Domicile Certificate Upload */}
                  <div className="border rounded-lg p-4 bg-gray-50">
                    <div className="flex justify-between items-center mb-2">
                      <Label htmlFor="domicileCertificateUpload" className="font-medium">Domicile Certificate</Label>
                      {formData.documents.domicileCertificate && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 text-gray-500 hover:text-red-500"
                          onClick={() => handleDocumentRemove("domicileCertificate")}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    {formData.documents.domicileCertificate ? (
                      <div className="text-sm text-gray-700 mb-2">
                        <span className="font-medium">File:</span> {formData.documents.domicileCertificate.name}
                      </div>
                    ) : (
                      <div className="mb-2">
                        <Input
                          id="domicileCertificateUpload"
                          type="file"
                          accept=".pdf"
                          onChange={(e) => handleDocumentUpload("previousMarksheet", e)}
                          className="mt-1"
                        />
                        <p className="text-xs text-gray-500 mt-1">Upload scanned copy of Domicile Certificate (PDF, max 2MB)</p>
                      </div>
                    )}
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
                <p className="text-sm text-gray-500 mb-6">Enter the student's banking details</p>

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
                    <p className="text-xs text-gray-500 mt-1">Exactly as it appears in bank records</p>
                  </div>

                  <div>
                    <Label htmlFor="accountNumber">Account Number</Label>
                    <Input
                      id="accountNumber"
                      placeholder="Account Number"
                      value={formData.banking.accountNumber}
                      onChange={(e) => {
                        // Allow only numbers in account number
                        const value = e.target.value.replace(/\D/g, '');
                        handleInputChange("banking", "accountNumber", value);
                      }}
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
                      onChange={(e) => {
                        // Convert to uppercase for IFSC format
                        const value = e.target.value.toUpperCase();
                        // Limit to 11 characters
                        if (value.length <= 11) {
                          handleInputChange("banking", "ifscCode", value);
                        }
                      }}
                      className="mt-1"
                    />
                    <p className="text-xs text-gray-500 mt-1">11-character code that identifies the bank branch</p>
                  </div>

                  <div>
                    <Label htmlFor="branchName">Branch</Label>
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
                  <h3 className="font-medium text-yellow-800 mb-2">Verification</h3>
                  <p className="text-sm text-yellow-700">
                    Please double-check all banking details for accuracy. Errors may lead to failed transactions.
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
                <p className="text-sm text-gray-500 mb-8">Enter other relevant details about the student</p>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Services Required Section */}
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
                    <h3 className="text-lg font-semibold mb-4 flex items-center text-[hsl(var(--theme-dark))]">
                      <Building className="h-5 w-5 mr-2" />
                      Services Required
                    </h3>
                    <div className="space-y-5">
                      <div className="flex items-start bg-gray-50 p-3 rounded-lg hover:bg-gray-100 transition">
                        <div className="flex items-center h-5">
                          <input
                            id="hostelRequired"
                            type="checkbox"
                            checked={formData.other.hostelRequired}
                            onChange={(e) => handleInputChange("other", "hostelRequired", e.target.checked)}
                            className="h-5 w-5 rounded border-gray-300 text-[hsl(var(--theme-dark))] focus:ring-[hsl(var(--theme-accent))]"
                          />
                        </div>
                        <div className="ml-3">
                          <Label htmlFor="hostelRequired" className="font-semibold text-[hsl(var(--theme-dark))]">Hostel Required</Label>
                          <p className="text-sm text-gray-500 mt-1">Student needs hostel accommodation on campus</p>
                        </div>
                      </div>

                      <div className="flex items-start bg-gray-50 p-3 rounded-lg hover:bg-gray-100 transition">
                        <div className="flex items-center h-5">
                          <input
                            id="transportRequired"
                            type="checkbox"
                            checked={formData.other.transportRequired}
                            onChange={(e) => handleInputChange("other", "transportRequired", e.target.checked)}
                            className="h-5 w-5 rounded border-gray-300 text-[hsl(var(--theme-dark))] focus:ring-[hsl(var(--theme-accent))]"
                          />
                        </div>
                        <div className="ml-3">
                          <Label htmlFor="transportRequired" className="font-semibold text-[hsl(var(--theme-dark))]">Transport Required</Label>
                          <p className="text-sm text-gray-500 mt-1">Student needs transportation services to and from campus</p>
                        </div>
                      </div>

                      <div className="flex items-start bg-gray-50 p-3 rounded-lg hover:bg-gray-100 transition">
                        <div className="flex items-center h-5">
                          <input
                            id="scholarshipRequired"
                            type="checkbox"
                            checked={formData.other.scholarshipRequired}
                            onChange={(e) => handleInputChange("other", "scholarshipRequired", e.target.checked)}
                            className="h-5 w-5 rounded border-gray-300 text-[hsl(var(--theme-dark))] focus:ring-[hsl(var(--theme-accent))]"
                          />
                        </div>
                        <div className="ml-3">
                          <Label htmlFor="scholarshipRequired" className="font-semibold text-[hsl(var(--theme-dark))]">Scholarship Required</Label>
                          <p className="text-sm text-gray-500 mt-1">Student is applying for financial aid or scholarship</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Special Considerations Section */}
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
                    <h3 className="text-lg font-semibold mb-4 flex items-center text-[hsl(var(--theme-dark))]">
                      <HeartPulse className="h-5 w-5 mr-2" />
                      Special Considerations
                    </h3>
                    <div className="space-y-5">
                      <div className="flex items-start bg-gray-50 p-3 rounded-lg hover:bg-gray-100 transition">
                        <div className="flex items-center h-5">
                          <input
                            id="personWithDisability"
                            type="checkbox"
                            checked={formData.other.personWithDisability}
                            onChange={(e) => handleInputChange("other", "personWithDisability", e.target.checked)}
                            className="h-5 w-5 rounded border-gray-300 text-[hsl(var(--theme-dark))] focus:ring-[hsl(var(--theme-accent))]"
                          />
                        </div>
                        <div className="ml-3">
                          <Label htmlFor="personWithDisability" className="font-semibold text-[hsl(var(--theme-dark))]">Person with Disability</Label>
                          <p className="text-sm text-gray-500 mt-1">
                            Student requires special accommodations due to disability. Please provide details in the notes section below.
                          </p>
                        </div>
                      </div>

                      {/* Additional checkboxes can be added here */}
                      <div className="p-4 border border-dashed rounded-lg bg-gray-50 mt-4">
                        <p className="text-sm text-gray-500">
                          If there are any other special considerations or accommodations needed,
                          please provide details in the additional notes section below.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Notes Section */}
                <div className="mt-8 bg-white p-6 rounded-xl shadow-sm border border-gray-100 hover:shadow-md transition">
                  <h3 className="text-lg font-semibold mb-4 flex items-center text-[hsl(var(--theme-dark))]">
                    <FileText className="h-5 w-5 mr-2" />
                    Additional Notes
                  </h3>
                  <div className="relative">
                    <textarea
                      id="additionalNotes"
                      rows={4}
                      placeholder="Enter any additional information about the student that may be relevant (medical conditions, special talents, etc.)"
                      value={formData.other.additionalNotes}
                      onChange={(e) => handleInputChange("other", "additionalNotes", e.target.value)}
                      className="w-full rounded-md border border-gray-300 py-3 px-4 shadow-sm focus:border-[hsl(var(--theme-accent))] focus:ring focus:ring-[hsl(var(--theme-accent))] focus:ring-opacity-30"
                      maxLength={500}
                    />
                    <div className="text-xs text-gray-400 mt-2 text-right">
                      {formData.other.additionalNotes?.length || 0}/500 characters
                    </div>
                  </div>
                </div>

                {/* Verification Section */}
                <div className="mt-8 bg-[hsl(var(--theme-lightest))] p-6 rounded-xl shadow-sm border border-[hsl(var(--theme-lighter))]">
                  <h3 className="text-lg font-semibold mb-4 flex items-center text-[hsl(var(--theme-dark))]">
                    <ShieldCheck className="h-5 w-5 mr-2" />
                    Verification
                  </h3>
                  <div className="space-y-5">
                    <div className="flex items-start bg-white p-4 rounded-lg border border-gray-100">
                      <div className="flex items-center h-5">
                        <input
                          id="confirmAccuracy"
                          type="checkbox"
                          checked={formData.other.confirmAccuracy}
                          onChange={(e) => handleInputChange("other", "confirmAccuracy", e.target.checked)}
                          className="h-5 w-5 rounded border-gray-300 text-[hsl(var(--theme-dark))] focus:ring-[hsl(var(--theme-accent))]"
                        />
                      </div>
                      <div className="ml-3">
                        <Label htmlFor="confirmAccuracy" className="font-semibold text-[hsl(var(--theme-dark))]">
                          I confirm that all the information provided is accurate
                        </Label>
                        <p className="text-sm text-gray-500 mt-1">
                          By checking this box, I acknowledge that the information provided is correct to the best of my knowledge.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start bg-white p-4 rounded-lg border border-gray-100">
                      <div className="flex items-center h-5">
                        <input
                          id="consentDataProcessing"
                          type="checkbox"
                          checked={formData.other.consentDataProcessing}
                          onChange={(e) => handleInputChange("other", "consentDataProcessing", e.target.checked)}
                          className="h-5 w-5 rounded border-gray-300 text-[hsl(var(--theme-dark))] focus:ring-[hsl(var(--theme-accent))]"
                        />
                      </div>
                      <div className="ml-3">
                        <Label htmlFor="consentDataProcessing" className="font-semibold text-[hsl(var(--theme-dark))]">
                          I consent to the processing of my personal data
                        </Label>
                        <p className="text-sm text-gray-500 mt-1">
                          I authorize the institution to collect, process and store my data for educational and administrative purposes as per the institution's privacy policy.
                        </p>
                      </div>
                    </div>

                    <div className="bg-amber-50 border border-amber-100 p-4 rounded-lg mt-4">
                      <div className="flex items-start">
                        <InfoIcon className="h-5 w-5 text-amber-500 mt-0.5 mr-2 flex-shrink-0" />
                        <p className="text-sm text-amber-700">
                          Please review all information before submitting. You must check both verification boxes above to proceed with saving this student record.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 mt-6">
            <Button variant="outline">Cancel</Button>
            <Button onClick={saveForm} className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white">Save</Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentRegister;