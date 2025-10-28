import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Bar, Line, Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ArcElement
} from 'chart.js';
import { Calendar, FileText, Book, Building, Award, Mail, Phone, Download, Users, Briefcase, Camera } from 'lucide-react';
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose
} from '@/components/ui/dialog';
// @ts-ignore
import html2canvas from 'html2canvas';
import AOS from 'aos';
import 'aos/dist/aos.css';
import Barcode from 'react-barcode';
import axios from 'axios';
import { toast } from 'sonner';

ChartJS.register(CategoryScale, LinearScale, BarElement, LineElement, PointElement, Title, Tooltip, Legend, ArcElement);

// Default data to use as fallback
const defaultStaffInfo = {
  name: 'Prof. Staff',
  id: 'STAFF00001',
  department: 'Computer Science & Engineering',
  designation: 'Associate Professor',
  email: 'staff@university.edu',
  contact: '+91 9876543210',
  photo: '/staff.jpg',
  teachingHours: 24,
  activeCourses: 4,
  students: 156,
  publications: 15,
  experience: '10 Years',
};

// Utility to get theme color values
const getThemeColor = (cssVar) => getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim() || undefined;

// Gradient utility for Chart.js
function getBarGradient(ctx, area, color1, color2) {
  const gradient = ctx.createLinearGradient(0, area.bottom, 0, area.top);
  gradient.addColorStop(0, color1);
  gradient.addColorStop(1, color2);
  return gradient;
}

// Assignment and AI scores for table
const assignmentTableData = [
  { subject: 'Database Management Systems', score: 7, aiScore: 8, remark: 4, rank: 8, status: 'Above Avg' },
  { subject: 'Computer Networks', score: 5, aiScore: 7, remark: 4, rank: 12, status: 'Below Avg' },
  { subject: 'Operating Systems', score: 8, aiScore: 8, remark: 4, rank: 9, status: 'Above Avg' },
  { subject: 'Web Development', score: 7, aiScore: 8, remark: 5, rank: 4, status: 'Above Avg' },
  { subject: 'Data Structures', score: 8, aiScore: 9, remark: 4, rank: 10, status: 'Above Avg' },
];

// Red and blue theme for practical analysis
const red = '#EF4444';
const blue = '#3B82F6';
const lightRed = '#FCA5A5';
const lightBlue = '#93C5FD';

const StaffHome: React.FC = () => {
  // State for staff data
  const [staffData, setStaffData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [userEmail, setUserEmail] = useState('');
  const [academicTab, setAcademicTab] = useState('Overview');
  const [quickActionModal, setQuickActionModal] = useState<string | null>(null);
  const [idCardModal, setIdCardModal] = useState(false);
  const idCardRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const [profileImg, setProfileImg] = useState('/staff.jpg'); // Default image
  const fileInputRef = useRef<HTMLInputElement>(null);
  const assignmentBarRef = useRef<any>(null);
  const practicalBarRef = useRef<any>(null);

  // Move theme color variables here
  const themeDark = getThemeColor('--theme-dark') || '#21325B';
  const themeAccent = getThemeColor('--theme-accent') || '#3B82F6';
  const themeMedium = getThemeColor('--theme-medium') || '#4F8EDC';
  const themeLightest = getThemeColor('--theme-lightest') || '#E3EAF6';

  // Enhanced color palette for charts
  const pieColors = [
    themeAccent,
    themeMedium,
    themeDark,
    '#F59E42', // orange accent
    '#6EE7B7', // teal accent
    '#F472B6', // pink accent
  ];

  // Chart.js plugin for 3D shadow effect
  const shadowPlugin = {
    id: 'customShadow',
    beforeDraw: (chart) => {
      const ctx = chart.ctx;
      ctx.shadowColor = 'rgba(33,50,91,0.18)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 8;
    },
    afterDraw: (chart) => {
      chart.ctx.restore();
    },
  };

  // Fetch staff data
  useEffect(() => {
    const fetchStaffData = async () => {
      try {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        const userEmail = localStorage.getItem('userEmail');

        if (!token) {
          console.error("Missing authentication token");
          navigate('/login');
          return;
        }

        setLoading(true);

        const config = {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };

        console.log('Fetching staff data...');

        let staffDataFetched = false;

        // First try - direct API endpoint for staff by email
        try {
          const response = await axios.get(
            `http://localhost:5000/api/staff/email/${encodeURIComponent(userEmail)}`,
            config
          );

          if (response.data.success && response.data.staff) {
            console.log('Success! Staff data loaded by email');
            setStaffData(response.data.staff);
            staffDataFetched = true;

            // Set profile image if available
            if (response.data.staff.avatar) {
              setProfileImg(response.data.staff.avatar);
            } else {
              const storedImg = localStorage.getItem('staffProfileImg');
              if (storedImg) {
                setProfileImg(storedImg);
              }
            }
            setError(null);
          }
        } catch (err) {
          console.log('Email lookup failed:', err.message);
        }

        // Second try - Check if the userId is actually an employeeId
        if (!staffDataFetched) {
          try {
            if (userId && userId.startsWith('STAFF')) {
              const response = await axios.get(
                `http://localhost:5000/api/staff/byEmployeeId/${userId}`,
                config
              );

              if (response.data.success && response.data.staff) {
                console.log('Success! Staff data loaded by employeeId');
                setStaffData(response.data.staff);
                staffDataFetched = true;

                if (response.data.staff.avatar) {
                  setProfileImg(response.data.staff.avatar);
                } else {
                  const storedImg = localStorage.getItem('staffProfileImg');
                  if (storedImg) {
                    setProfileImg(storedImg);
                  }
                }
                setError(null);
              }
            }
          } catch (err) {
            console.log('Employee ID lookup failed:', err.message);
          }
        }

        // Third try - MongoDB ID lookup
        if (!staffDataFetched) {
          try {
            if (userId) {
              const response = await axios.get(
                `http://localhost:5000/api/staff/id/${userId}`,
                config
              );

              if (response.data.success && response.data.staff) {
                console.log('Success! Staff data loaded by MongoDB ID');
                setStaffData(response.data.staff);
                staffDataFetched = true;

                if (response.data.staff.avatar) {
                  setProfileImg(response.data.staff.avatar);
                } else {
                  const storedImg = localStorage.getItem('staffProfileImg');
                  if (storedImg) {
                    setProfileImg(storedImg);
                  }
                }
                setError(null);
              }
            }
          } catch (err) {
            console.log('MongoDB ID lookup failed:', err.message);
          }
        }

        // If we get here, all attempts failed - fall back to mock data
        if (!staffDataFetched) {
          console.log('Using fallback data for UI rendering');

          // Create a more personalized fallback
          const firstName = userEmail ? userEmail.split('.')[0] : '';
          const lastName = userEmail ? (userEmail.split('.')[1] || '').split('@')[0] : '';

          const formattedFirstName = firstName ? firstName.charAt(0).toUpperCase() + firstName.slice(1) : '';
          const formattedLastName = lastName ? lastName.charAt(0).toUpperCase() + lastName.slice(1) : '';

          const fallbackData = {
            name: `${formattedFirstName} ${formattedLastName}`.trim() || defaultStaffInfo.name,
            employeeId: userId && userId.startsWith('STAFF') ? userId : defaultStaffInfo.id,
            department: defaultStaffInfo.department,
            designation: defaultStaffInfo.designation,
            email: userEmail || defaultStaffInfo.email,
            phone: defaultStaffInfo.contact,
            teachingHours: defaultStaffInfo.teachingHours,
            activeCourses: defaultStaffInfo.activeCourses,
            students: defaultStaffInfo.students,
            publications: defaultStaffInfo.publications,
            experience: defaultStaffInfo.experience,
          };

          setStaffData(fallbackData);
        }
      } catch (err) {
        console.error('Error in staff data fetching:', err);
        setError('An error occurred while fetching staff data');
        toast.error('Could not load your profile information', {
          duration: 8000,
          action: {
            label: 'Retry',
            onClick: () => fetchStaffData()
          }
        });
      } finally {
        setLoading(false);
      }
    };

    fetchStaffData();
  }, [navigate]);

  // Initialize AOS for scroll animations
  useEffect(() => {
    AOS.init({ duration: 800, once: true });
  }, []);

  useEffect(() => {
    const storedUserType = localStorage.getItem('userType');
    const storedUserEmail = localStorage.getItem('userEmail');
    if (!storedUserType || storedUserType !== 'staff') {
      navigate('/login');
      return;
    }
    setUserEmail(storedUserEmail || '');
  }, [navigate]);

  // Effect for gradient chart rendering
  useEffect(() => {
    const chart = assignmentBarRef.current;
    if (chart) {
      const ctx = chart.ctx;
      const area = chart.chartArea;
      if (area) {
        chart.data.datasets[0].backgroundColor = [
          getBarGradient(ctx, area, '#38BDF8', '#A5B4FC'),
          getBarGradient(ctx, area, '#F472B6', '#FDE68A'),
          getBarGradient(ctx, area, '#34D399', '#F472B6'),
          getBarGradient(ctx, area, '#F59E42', '#38BDF8'),
          getBarGradient(ctx, area, '#A5B4FC', '#F472B6'),
        ];
        chart.data.datasets[1].backgroundColor = [
          getBarGradient(ctx, area, '#FDE68A', '#38BDF8'),
          getBarGradient(ctx, area, '#A5B4FC', '#F472B6'),
          getBarGradient(ctx, area, '#F472B6', '#34D399'),
          getBarGradient(ctx, area, '#38BDF8', '#F59E42'),
          getBarGradient(ctx, area, '#F472B6', '#A5B4FC'),
        ];
        chart.update();
      }
    }
  }, [assignmentBarRef.current]);

  useEffect(() => {
    const chart = practicalBarRef.current;
    if (chart) {
      const ctx = chart.ctx;
      const area = chart.chartArea;
      if (area) {
        // Apply gradients to chart...
        chart.data.datasets[0].backgroundColor = [
          getBarGradient(ctx, area, '#38BDF8', '#A5B4FC'),
          getBarGradient(ctx, area, '#F472B6', '#FDE68A'),
          getBarGradient(ctx, area, '#34D399', '#F472B6'),
          getBarGradient(ctx, area, '#F59E42', '#38BDF8'),
          getBarGradient(ctx, area, '#A5B4FC', '#F472B6'),
        ];
        chart.data.datasets[1].backgroundColor = [
          getBarGradient(ctx, area, '#FDE68A', '#38BDF8'),
          getBarGradient(ctx, area, '#A5B4FC', '#F472B6'),
          getBarGradient(ctx, area, '#F472B6', '#34D399'),
          getBarGradient(ctx, area, '#38BDF8', '#F59E42'),
          getBarGradient(ctx, area, '#F472B6', '#A5B4FC'),
        ];
        chart.data.datasets[2].backgroundColor = [
          getBarGradient(ctx, area, '#F472B6', '#FDE68A'),
          getBarGradient(ctx, area, '#A5B4FC', '#F472B6'),
          getBarGradient(ctx, area, '#F59E42', '#38BDF8'),
          getBarGradient(ctx, area, '#38BDF8', '#A5B4FC'),
          getBarGradient(ctx, area, '#F472B6', '#A5B4FC'),
        ];
        chart.update();
      }
    }
  }, [practicalBarRef.current]);

  // Download ID Card as image
  const handleDownloadIdCard = async () => {
    if (idCardRef.current) {
      const canvas = await html2canvas(idCardRef.current);
      const link = document.createElement('a');
      link.download = 'id_card.png';
      link.href = canvas.toDataURL();
      link.click();
    }
  };

  const handleProfileImgClick = () => {
    if (fileInputRef.current) fileInputRef.current.click();
  };

  const handleProfileImgChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (reader.result) {
          setProfileImg(reader.result as string);
          localStorage.setItem('staffProfileImg', reader.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Enhanced Practical Section Data
  const practicalSubjects = ['Practical 1', 'Practical 2', 'Practical 3', 'Practical 4', 'Practical 5'];
  const yourPracticalMarks = [18, 20, 17, 19, 16];
  const aiPracticalMarks = [17, 19, 18, 18, 15];
  const staffPracticalMarks = [16, 18, 16, 17, 14];

  // For Assignment Analysis Bar Chart
  const assignmentBarOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      tooltip: { enabled: true },
    },
    scales: {
      y: { beginAtZero: true, max: 100, ticks: { stepSize: 10 }, grid: { color: '#F3F4F6' } },
      x: { grid: { display: false } },
    },
  };

  // Change the static array to a function that returns the array
  const getAssignmentSummary = () => [
    { label: 'Total Assignments', value: assignmentStats.total },
    { label: 'Submission Rate', value: assignmentStats.submissionRate },
    { label: 'Graded', value: assignmentStats.graded },
    { label: 'Overdue', value: assignmentStats.overdue },
  ];
  const assignmentTrendData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    datasets: [
      {
        label: 'AI Marks',
        data: [78, 82, 85, 88, 90],
        backgroundColor: 'rgba(59,130,246,0.8)', // blue
        borderColor: 'rgba(59,130,246,1)',
        borderWidth: 2,
        borderRadius: 4,
        maxBarThickness: 32,
      },
      {
        label: 'Staff Marks',
        data: [80, 85, 87, 90, 92],
        backgroundColor: 'rgba(245,158,11,0.8)', // orange
        borderColor: 'rgba(245,158,11,1)',
        borderWidth: 2,
        borderRadius: 4,
        maxBarThickness: 32,
      },
    ],
  };
  const assignmentStudentData = [
    { name: 'A. Sharma', id: 'N04112100001', submitted: 2, pending: 2, overdue: 0, grade: 8.7, aiScore: 9 },
    { name: 'B. Patel', id: 'N04112100002', submitted: 2, pending: 2, overdue: 1, grade: 7.9, aiScore: 8 },
    { name: 'C. Singh', id: 'N04112100003', submitted: 2, pending: 2, overdue: 0, grade: 9.1, aiScore: 9 },
    { name: 'D. Kumar', id: 'N04112100004', submitted: 2, pending: 2, overdue: 2, grade: 8.2, aiScore: 7 },
    { name: 'E. Gupta', id: 'N04112100005', submitted: 2, pending: 2, overdue: 0, grade: 7.5, aiScore: 8 },
  ];

  const [assignmentSearch, setAssignmentSearch] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);

  // New state for assignment student list
  const [assignmentStudentList, setAssignmentStudentList] = useState<any[]>([]);

  const filteredAssignmentStudents = assignmentStudentList.filter(s =>
    s.name.toLowerCase().includes(assignmentSearch.toLowerCase()) ||
    s.id.toLowerCase().includes(assignmentSearch.toLowerCase())
  );

  // Practical Analysis mock data
  const practicalSummary = [
    { label: 'Total Practicals', value: 60 },
    { label: 'Completion Rate', value: '88%' },
    { label: 'Avg. Marks', value: 7.8 },
    { label: 'Top Performer', value: 'A. Sharma' },
  ];
  const practicalTrendData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    datasets: [
      {
        label: 'Completed',
        data: [40, 45, 50, 55, 60],
        backgroundColor: 'rgba(59,130,246,0.7)',
        borderRadius: 0,
        maxBarThickness: 40,
      },
    ],
  };
  const practicalStudentData = [
    { name: 'A. Sharma', id: 'STU001', completed: 12, pending: 1, avgMarks: 9.2 },
    { name: 'B. Patel', id: 'STU002', completed: 10, pending: 3, avgMarks: 7.5 },
    { name: 'C. Singh', id: 'STU003', completed: 13, pending: 0, avgMarks: 9.8 },
    { name: 'D. Kumar', id: 'STU004', completed: 9, pending: 4, avgMarks: 6.9 },
    { name: 'E. Gupta', id: 'STU005', completed: 11, pending: 2, avgMarks: 7.8 },
  ];
  const [practicalSearch, setPracticalSearch] = useState('');
  const [selectedPracticalStudent, setSelectedPracticalStudent] = useState(null);
  const filteredPracticalStudents = practicalStudentData.filter(s =>
    s.name.toLowerCase().includes(practicalSearch.toLowerCase()) ||
    s.id.toLowerCase().includes(practicalSearch.toLowerCase())
  );

  // TPO/Placement Analysis mock data
  const tpoSummary = [
    { label: 'Placement Rate', value: '75%' },
    { label: 'Avg. Package', value: '8.5 LPA' },
    { label: 'Total Companies', value: 15 },
    { label: 'Offers Made', value: 40 },
  ];
  const tpoTrendData = {
    labels: ['2020', '2021', '2022', '2023', '2024'],
    datasets: [
      {
        label: 'Placements',
        data: [20, 25, 30, 35, 40],
        backgroundColor: 'rgba(59,130,246,0.7)',
        borderRadius: 0,
        maxBarThickness: 40,
      },
    ],
  };
  const tpoStudentData = [
    { name: 'A. Sharma', id: 'STU001', company: 'Infosys', status: 'Placed', package: '8 LPA' },
    { name: 'B. Patel', id: 'STU002', company: 'TCS', status: 'Placed', package: '7.5 LPA' },
    { name: 'C. Singh', id: 'STU003', company: 'Wipro', status: 'Not Placed', package: '-' },
    { name: 'D. Kumar', id: 'STU004', company: 'Capgemini', status: 'Placed', package: '8.2 LPA' },
    { name: 'E. Gupta', id: 'STU005', company: '-', status: 'Not Placed', package: '-' },
  ];
  const [tpoSearch, setTpoSearch] = useState('');
  const [selectedTpoStudent, setSelectedTpoStudent] = useState(null);
  const filteredTpoStudents = tpoStudentData.filter(s =>
    s.name.toLowerCase().includes(tpoSearch.toLowerCase()) ||
    s.id.toLowerCase().includes(tpoSearch.toLowerCase())
  );

  // Utility function to export table data as CSV
  function exportToCSV(filename, rows) {
    if (!rows.length) return;
    const replacer = (key, value) => value === null ? '' : value;
    const header = Object.keys(rows[0]);
    const csv = [
      header.join(','),
      ...rows.map(row => header.map(fieldName => JSON.stringify(row[fieldName], replacer)).join(','))
    ].join('\r\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Practical Analysis Pie Chart Data
  const practicalPieData = {
    labels: ['AI Marks', 'Staff Marks'],
    datasets: [
      {
        data: [270, 290], // mock totals
        backgroundColor: ['rgba(59,130,246,0.7)', 'rgba(239,68,68,0.7)'],
        borderColor: ['#fff', '#fff'],
        borderWidth: 4,

      },
    ],
  };

  // Top summary mock data
  const studentSummary = [
    { label: 'Total Students', value: 156, icon: <Users className="w-6 h-6" /> },
    { label: 'Avg. CGPA', value: 8.2, icon: <Award className="w-6 h-6" /> },
    { label: 'Avg. Attendance', value: '92%', icon: <Calendar className="w-6 h-6" /> },
    { label: 'Placement Rate', value: '75%', icon: <Briefcase className="w-6 h-6" /> },
    { label: 'Top Performer', value: 'Staff', icon: <Award className="w-6 h-6" /> },
  ];


  // Practical Analysis Line Chart Data
  const practicalLineData = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May'],
    datasets: [
      {
        label: 'AI Marks',
        data: [54, 60, 62, 65, 68],
        borderColor: 'rgba(59,130,246,1)',
        backgroundColor: 'rgba(59,130,246,0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 5,
        pointBackgroundColor: 'rgba(59,130,246,1)',
      },
      {
        label: 'Staff Marks',
        data: [56, 62, 65, 67, 70],
        borderColor: 'rgba(239,68,68,1)',
        backgroundColor: 'rgba(239,68,68,0.1)',
        tension: 0.4,
        fill: true,
        pointRadius: 5,
        pointBackgroundColor: 'rgba(239,68,68,1)',
      },
    ],
  };

  // Placement Analysis 3D Pie Chart Data (company-wise distribution)
  const placementPieData = {
    labels: ['Infosys', 'TCS', 'Wipro', 'Capgemini', 'Other'],
    datasets: [
      {
        data: [12, 10, 8, 6, 4],
        backgroundColor: [
          'rgba(59,130,246,0.9)',
          'rgba(239,68,68,0.9)',
          'rgba(16,185,129,0.9)',
          'rgba(245,158,11,0.9)',
          'rgba(139,92,246,0.9)'
        ],
        borderColor: '#fff',
        borderWidth: 6,
        hoverOffset: 16,
        // 3D effect via shadow (Chart.js plugin or CSS)
      },
    ],
  };

  // Upcoming Placements and Career Development Sessions mock data
  const upcomingPlacements = [
    { company: 'Google', role: 'Software Engineer', date: '15 May' },
    { company: 'Microsoft', role: 'Full Stack Developer', date: '20 May' },
    { company: 'Amazon', role: 'Cloud Architect', date: '25 May' },
  ];
  const careerSessions = [
    { title: 'Resume Building Workshop', date: '10 May' },
    { title: 'Mock Interview Session', date: '12 May' },
    { title: 'Industry Expert Talk', date: '15 May' },
  ];

  // Add this near the top of the StaffHome component with other state declarations
  const [assignmentStats, setAssignmentStats] = useState({
    total: 0,
    submitted: 0,
    pending: 0,
    overdue: 0,
    graded: 0,
    submissionRate: '0%'
  });
  const [participatingStudents, setParticipatingStudents] = useState(0);

  // Add these interfaces at the top of the file
  interface Assignment {
    _id: string;
    title: string;
    subject: string;
    dueDate: string;
    status: string;
    submittedCount: number;
  }

  interface Submission {
    _id: string;
    studentEmail: string;
    studentId: string;
    assignmentId: string;
    aiMark: number;
    staffMark: number;
    status: string;
    submittedAt: string;
  }

  // Add these states in the component
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  // Fetch assignment data
  const fetchAssignmentData = async () => {
    try {
      const token = localStorage.getItem('token');
      const config = {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      };

      const assignmentsResponse = await axios.get('http://localhost:5000/api/assignments/staff', config);
      const submissionsResponse = await axios.get('http://localhost:5000/api/submissions/all', config);

      if (assignmentsResponse.data.success && submissionsResponse.data.success) {
        const assignmentData = assignmentsResponse.data.assignments;
        const submissionData = submissionsResponse.data.submissions;
        // Get unique students who have submitted at least one assignment
        const uniqueParticipatingStudents = new Set(submissionData.map(sub => sub.studentEmail)).size;
        setParticipatingStudents(uniqueParticipatingStudents);

        // Calculate total possible submissions
        const totalPossibleSubmissions = uniqueParticipatingStudents * assignmentData.length;

        // Calculate actual submissions
        const actualSubmissions = submissionData.length;

        // Calculate stats
        const total = assignmentData.length;
        const submitted = actualSubmissions;
        const graded = submissionData.filter(sub => sub.staffMark !== undefined).length;
        const overdue = assignmentData.filter(ass =>
          new Date(ass.dueDate) < new Date() &&
          ass.status === 'active'
        ).length;

        // Calculate pending assignments
        const pending = Math.max(0, totalPossibleSubmissions - actualSubmissions);

        // Calculate submission rate based on participating students
        const submissionRate = submitted > 0
          ? Math.round((submitted / (pending + submitted)) * 100)
          : 0;

        setAssignmentStats({
          total,
          submitted,
          pending,
          overdue,
          graded,
          submissionRate: `${Math.min(submissionRate, 100)}%`
        });

        // Process student-wise data
        const studentData = new Map();
        submissionData.forEach(sub => {
          const student = studentData.get(sub.studentEmail) || {
            name: sub.studentEmail.split('@')[0],
            id: sub.studentId,
            submitted: 0,
            pending: total, // Initialize with total assignments
            overdue: 0,
            grade: 0,
            aiScore: 0,
            totalGrades: 0,
            totalAI: 0
          };

          student.submitted++;
          // Calculate remaining pending assignments (cannot be negative)
          student.pending = Math.max(0, total - student.submitted);

          if (sub.staffMark) {
            student.totalGrades += sub.staffMark;
            student.grade = student.totalGrades / student.submitted;
          }
          if (sub.aiMark) {
            student.totalAI += sub.aiMark;
            student.aiScore = student.totalAI / student.submitted;
          }

          studentData.set(sub.studentEmail, student);
        });

        // Convert Map to array and update state
        const studentList = Array.from(studentData.values()).map(student => ({
          name: student.name,
          id: student.id,
          submitted: student.submitted,
          pending: student.pending,
          overdue: student.overdue,
          grade: parseFloat(student.grade.toFixed(1)),
          aiScore: parseFloat(student.aiScore.toFixed(1))
        }));

        // Update the UI with real data
        setAssignmentStudentList(studentList);
      }
    } catch (error) {
      console.error('Error fetching assignment data:', error);
      toast.error('Failed to load assignment data');
    }
  };

  useEffect(() => {
    fetchAssignmentData();
  }, []);

  if (loading) {
    return (
      <DashboardLayout userType="Staff" userEmail={userEmail}>
        <div className="flex justify-center items-center h-screen">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[hsl(var(--theme-accent))]"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout userType="Staff" userEmail={userEmail}>
        <div className="flex justify-center items-center h-screen">
          <div className="text-red-500 text-center">
            <p className="text-xl font-semibold">Error loading staff information</p>
            <p className="mt-2">Please try refreshing the page</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Create staffInfo object from the API data or use defaults
  const staff = staffData || {};
  const staffInfo = {
    name: staff.name || `${staff.firstName || ''} ${staff.lastName || ''}`.trim() || defaultStaffInfo.name,
    id: staff.employeeId || defaultStaffInfo.id,
    department: staff.department || defaultStaffInfo.department,
    designation: staff.designation || defaultStaffInfo.designation,
    email: staff.email || userEmail || defaultStaffInfo.email,
    contact: staff.phone || defaultStaffInfo.contact,
    photo: profileImg,
    teachingHours: staff.teachingHours || defaultStaffInfo.teachingHours,
    activeCourses: staff.activeCourses || defaultStaffInfo.activeCourses,
    students: staff.students || defaultStaffInfo.students,
    publications: staff.publications ||
      (staff.researchInterests ? staff.researchInterests.split(',').length : defaultStaffInfo.publications),
    experience: staff.experience || defaultStaffInfo.experience,
  };

  return (
    <DashboardLayout userType="Staff" userEmail={userEmail}>
      <div className="p-4 md:p-4 space-y-8 max-w-6xl mx-auto">
        {/* Enhanced Staff Info Section */}
        <div className="shadow-lg overflow-hidden bg-gradient-to-br from-[hsl(var(--theme-dark))] to-[hsl(var(--theme-accent))]">
          <div className="flex flex-col md:flex-row items-center p-8 gap-8">
            <div className="relative group">
              <img
                src={profileImg}
                alt="Staff"
                className="w-32 h-32 rounded-full border-4 border-white shadow-md object-cover bg-gray-100"
                onClick={handleProfileImgClick}
                style={{ cursor: 'pointer' }}
              />
              <div className="absolute bottom-2 right-2 bg-white rounded-full p-1 shadow group-hover:scale-110 transition-transform cursor-pointer" onClick={handleProfileImgClick}>
                <Camera className="w-5 h-5 text-[hsl(var(--theme-dark))]" />
              </div>
              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                className="hidden"
                onChange={handleProfileImgChange}
              />
            </div>
            <div className="flex-1 flex flex-col gap-2 items-center md:items-start">
              <div className="flex flex-wrap gap-2 items-center mb-1">
                <span className="text-2xl font-bold text-white">{staffInfo.name}</span>
                <span className="bg-white/80 text-[hsl(var(--theme-dark))] px-3 py-1 rounded-full text-xs font-semibold">{staffInfo.designation}</span>
                <span className="bg-white/80 text-[hsl(var(--theme-dark))] px-3 py-1 rounded-full text-xs font-semibold">{staffInfo.department}</span>
              </div>
              <div className="text-white text-base font-semibold">Staff ID: <span className="font-bold">{staffInfo.id}</span></div>
              <div className="flex flex-wrap gap-6 mt-2 text-[hsl(var(--theme-dark))]">
                <div className="flex items-center gap-2"><Mail className="w-5 h-5" /> <span className="text-white">{staffInfo.email}</span></div>
                <div className="flex items-center gap-2"><Phone className="w-5 h-5" /> <span className="text-white">{staffInfo.contact}</span></div>
                <div className="flex items-center gap-2"><Award className="w-5 h-5" /> <span className="text-white">{staffInfo.experience}</span></div>
              </div>
            </div>
            <div className="flex flex-col gap-2 items-center md:items-end">
              <button className="bg-white text-[hsl(var(--theme-dark))] font-semibold px-4 py-2 rounded-lg flex items-center gap-2 shadow hover:bg-[hsl(var(--theme-lightest))] transition" onClick={() => setIdCardModal(true)}><Download className="w-5 h-5" /> Download ID Card</button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white/90 p-6 rounded-b-3xl">
            <div className="text-center">
              <div className="text-3xl font-bold text-[hsl(var(--theme-dark))]">{staffInfo.teachingHours}</div>
              <div className="text-sm text-[hsl(var(--theme-medium))]">Teaching Hours</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-[hsl(var(--theme-dark))]">{staffInfo.activeCourses}</div>
              <div className="text-sm text-[hsl(var(--theme-medium))]">Active Courses</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-[hsl(var(--theme-dark))]">{staffInfo.students}</div>
              <div className="text-sm text-[hsl(var(--theme-medium))]">Students</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-[hsl(var(--theme-dark))]">{staffInfo.publications}</div>
              <div className="text-sm text-[hsl(var(--theme-medium))]">Publications</div>
            </div>
          </div>
        </div>

        {/* Assignment Status Section */}
        <div data-aos="fade-up" data-aos-delay="100" className="bg-white/80 backdrop-blur rounded-2xl shadow-2xl p-6 border border-[hsl(var(--theme-lightest))] mb-8">
          <h3 className="text-xl font-bold text-[hsl(var(--theme-accent))] mb-4 flex items-center gap-2"><FileText className="w-6 h-6 text-[hsl(var(--theme-accent))]" /> Assignment Status</h3>
          <div className="flex flex-wrap gap-6 justify-center">
            <div className="bg-[hsl(var(--theme-lightest))] rounded-xl p-6 text-center shadow-md min-w-[120px]">
              <div className="text-2xl font-bold text-[hsl(var(--theme-accent))]">{assignmentStats.total}</div>
              <div className="text-xs text-[hsl(var(--theme-medium))]">Total Assignments</div>
            </div>
            <div className="bg-[#E0F2FE] rounded-xl p-6 text-center shadow-md min-w-[120px]">
              <div className="text-2xl font-bold text-[#38BDF8]">{assignmentStats.submitted}</div>
              <div className="text-xs text-[#0EA5E9]">Submitted</div>
            </div>
            <div className="bg-[#FEF9C3] rounded-xl p-6 text-center shadow-md min-w-[120px]">
              <div className="text-2xl font-bold text-[#FACC15]">{assignmentStats.pending}</div>
              <div className="text-xs text-[#CA8A04]">Pending</div>
            </div>
            <div className="bg-[#FEE2E2] rounded-xl p-6 text-center shadow-md min-w-[120px]">
              <div className="text-2xl font-bold text-[#EF4444]">{assignmentStats.overdue}</div>
              <div className="text-xs text-[#B91C1C]">Overdue</div>
            </div>
          </div>
        </div>

        {/* Assignment Analysis Section */}
        <div data-aos="fade-up" className="bg-white/80 backdrop-blur rounded-2xl shadow-2xl p-6 border border-[hsl(var(--theme-lightest))] mb-8">
          <h3 className="text-2xl font-bold text-[hsl(var(--theme-dark))] mb-4 flex items-center gap-2">
            <FileText className="w-6 h-6 text-[hsl(var(--theme-accent))]" /> Assignment Analysis
          </h3>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {getAssignmentSummary().map(card => (
              <div key={card.label} className="bg-[hsl(var(--theme-lightest))] rounded-xl p-4 text-center shadow hover:shadow-lg transition">
                <div className="text-2xl font-bold text-[hsl(var(--theme-accent))]">{card.value}</div>
                <div className="text-xs text-[hsl(var(--theme-dark))]">{card.label}</div>
              </div>
            ))}
          </div>
          {/* Bar Chart */}
          <div className="mb-6">
            <Bar
              className='h-32'
              data={assignmentTrendData}
              options={{
                responsive: true,
                plugins: {
                  legend: { display: true },
                  tooltip: { enabled: true },
                },
                scales: { y: { beginAtZero: true, grid: { color: '#F3F4F6' } }, x: { grid: { display: false } } },
              }}
            />
          </div>
          {/* Search Bar */}
          <div className="mb-4 flex flex-col md:flex-row gap-2 items-center justify-between">
            <input
              type="text"
              placeholder="Search student by name or ID..."
              value={assignmentSearch}
              onChange={e => setAssignmentSearch(e.target.value)}
              className="border border-[hsl(var(--theme-lightest))] rounded px-3 py-2 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[hsl(var(--theme-accent))]"
            />
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 transition"
              onClick={() => exportToCSV('assignment_analysis.csv', assignmentStudentList)}
            >Export CSV</button>
          </div>
          {/* Student Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full text-base rounded-xl overflow-hidden">
              <thead >
                <tr className="bg-[hsl(var(--theme-dark))] text-white ">
                  <th className="p-3 text-center font-semibold ">Name</th>
                  <th className="p-3 text-center font-semibold">ID</th>
                  <th className="p-3 text-center font-semibold">Submitted</th>
                  <th className="p-3 text-center font-semibold">Pending</th>
                  <th className="p-3 text-center font-semibold">Overdue</th>
                  <th className="p-3 text-center font-semibold">Grade</th>
                  <th className="p-3 text-center font-semibold">AI Score</th>
                </tr>
              </thead>
              <tbody>
                {filteredAssignmentStudents.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={
                      (idx % 2 === 0 ? 'bg-white' : 'bg-[hsl(var(--theme-lightest))]') +
                      ' hover:bg-blue-50 transition cursor-pointer'
                    }
                    onClick={() => setSelectedStudent(row)}
                  >
                    <td className="p-3 font-medium text-[hsl(var(--theme-dark))] text-center">{row.name}</td>
                    <td className="p-3 text-center">{row.id}</td>
                    <td className="p-3 text-center">{row.submitted}</td>
                    <td className="p-3 text-center">{row.pending}</td>
                    <td className="p-3 text-center">{row.overdue}</td>
                    <td className="p-3 text-center">{row.grade}</td>
                    <td className="p-3 text-center">{row.aiScore}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Student Quick View Modal */}
          <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Student Profile</DialogTitle>
              </DialogHeader>
              {selectedStudent && (
                <div className="flex flex-col gap-2">
                  <div className="font-bold text-lg">{selectedStudent.name} ({selectedStudent.id})</div>
                  <div>Submitted: {selectedStudent.submitted}</div>
                  <div>Pending: {selectedStudent.pending}</div>
                  <div>Overdue: {selectedStudent.overdue}</div>
                  <div>Grade: {selectedStudent.grade}</div>
                  <div>AI Score: {selectedStudent.aiScore}</div>
                </div>
              )}
              <DialogFooter>
                <DialogClose asChild>
                  <button className="bg-gray-200 text-[hsl(var(--theme-dark))] px-4 py-2 rounded">Close</button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>



        {/* Practical Analysis Section */}
        <div data-aos="fade-up" className="bg-white/80 backdrop-blur rounded-2xl shadow-2xl p-6 border border-[hsl(var(--theme-lightest))] mb-8">
          <h3 className="text-2xl font-bold text-[hsl(var(--theme-dark))] mb-4 flex items-center gap-2">
            <Book className="w-6 h-6 text-[hsl(var(--theme-accent))]" /> Practical Analysis
          </h3>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {practicalSummary.map(card => (
              <div key={card.label} className="bg-[hsl(var(--theme-lightest))] rounded-xl p-4 text-center shadow hover:shadow-lg transition">
                <div className="text-2xl font-bold text-[hsl(var(--theme-accent))]">{card.value}</div>
                <div className="text-xs text-[hsl(var(--theme-dark))]">{card.label}</div>
              </div>
            ))}
          </div>
          {/* Line Chart: AI vs Staff Marks */}
          <div className="flex flex-col items-center mb-6">
            <div className="text-lg font-semibold text-[hsl(var(--theme-accent))] mb-2 text-center">AI vs Staff Marks Over Time</div>
            <div className="flex items-center justify-center w-full">
              <Line

                data={practicalLineData}
                options={{
                  responsive: true,
                  plugins: {
                    legend: { position: 'top' },
                    tooltip: { enabled: true },
                  },
                  scales: {
                    y: { beginAtZero: true, grid: { color: '#F3F4F6' } },
                    x: { grid: { display: false } },
                  },
                }}
                className="w-full h-32"
              />
            </div>
          </div>
          {/* Search Bar */}
          <div className="mb-4 flex flex-col md:flex-row gap-2 items-center justify-between">
            <input
              type="text"
              placeholder="Search student by name or ID..."
              value={practicalSearch}
              onChange={e => setPracticalSearch(e.target.value)}
              className="border border-[hsl(var(--theme-lightest))] rounded px-3 py-2 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[hsl(var(--theme-accent))]"
            />
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 transition"
              onClick={() => exportToCSV('practical_analysis.csv', practicalStudentData)}
            >Export CSV</button>
          </div>
          {/* Student Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full text-base rounded-xl overflow-hidden">
              <thead>
                <tr className="bg-[hsl(var(--theme-dark))] text-white">
                  <th className="p-3 text-left font-semibold">Name</th>
                  <th className="p-3 text-left font-semibold">ID</th>
                  <th className="p-3 text-left font-semibold">Completed</th>
                  <th className="p-3 text-left font-semibold">Pending</th>
                  <th className="p-3 text-left font-semibold">Avg. Marks</th>
                </tr>
              </thead>
              <tbody>
                {filteredPracticalStudents.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={
                      (idx % 2 === 0 ? 'bg-white' : 'bg-[hsl(var(--theme-lightest))]') +
                      ' hover:bg-blue-50 transition cursor-pointer'
                    }
                    onClick={() => setSelectedPracticalStudent(row)}
                  >
                    <td className="p-3 font-medium text-[hsl(var(--theme-dark))]">{row.name}</td>
                    <td className="p-3">{row.id}</td>
                    <td className="p-3">{row.completed}</td>
                    <td className="p-3">{row.pending}</td>
                    <td className="p-3">{row.avgMarks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Student Quick View Modal */}
          <Dialog open={!!selectedPracticalStudent} onOpenChange={() => setSelectedPracticalStudent(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Student Practical Profile</DialogTitle>
              </DialogHeader>
              {selectedPracticalStudent && (
                <div className="flex flex-col gap-2">
                  <div className="font-bold text-lg">{selectedPracticalStudent.name} ({selectedPracticalStudent.id})</div>
                  <div>Completed: {selectedPracticalStudent.completed}</div>
                  <div>Pending: {selectedPracticalStudent.pending}</div>
                  <div>Avg. Marks: {selectedPracticalStudent.avgMarks}</div>
                </div>
              )}
              <DialogFooter>
                <DialogClose asChild>
                  <button className="bg-gray-200 text-[hsl(var(--theme-dark))] px-4 py-2 rounded">Close</button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        {/* Training and Career Development Section */}
        <div data-aos="fade-up" className="bg-white/90 backdrop-blur rounded-2xl shadow-2xl p-6 border border-[hsl(var(--theme-lightest))] mb-8">
          <h3 className="text-2xl font-bold text-[hsl(var(--theme-dark))] mb-6 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-[hsl(var(--theme-accent))]" /> Training & Career Development
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Upcoming Placements */}
            <div className="bg-gradient-to-br from-[hsl(var(--theme-lightest))] to-[hsl(var(--theme-lighter))] rounded-xl shadow p-4 flex flex-col gap-3 hover:shadow-xl transition group">
              <div className="flex items-center gap-2 mb-2 text-[hsl(var(--theme-accent))] font-semibold">
                <Briefcase className="w-5 h-5 group-hover:scale-110 transition-transform" /> Upcoming Placements
              </div>
              <ul className="space-y-2">
                {upcomingPlacements.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-[hsl(var(--theme-dark))] bg-white/70 rounded-lg px-3 py-2 shadow-sm hover:bg-[hsl(var(--theme-lightest))] transition" title={`Role: ${item.role}, Date: ${item.date}`}>
                    <span className="font-bold flex items-center gap-1"><Briefcase className="w-4 h-4 text-[hsl(var(--theme-accent))]" />{item.company}</span>
                    <span className="text-xs bg-[hsl(var(--theme-accent))]/10 px-2 py-1 rounded-full">{item.role}</span>
                    <span className="text-xs text-[hsl(var(--theme-medium))]">{item.date}</span>
                  </li>
                ))}
              </ul>
            </div>
            {/* Career Development Sessions */}
            <div className="bg-gradient-to-br from-[hsl(var(--theme-lightest))] to-[hsl(var(--theme-lighter))] rounded-xl shadow p-4 flex flex-col gap-3 hover:shadow-xl transition group">
              <div className="flex items-center gap-2 mb-2 text-[hsl(var(--theme-accent))] font-semibold">
                <Award className="w-5 h-5 group-hover:scale-110 transition-transform" /> Career Development Sessions
              </div>
              <ul className="space-y-2">
                {careerSessions.map((item, idx) => (
                  <li key={idx} className="flex items-center gap-3 text-[hsl(var(--theme-dark))] bg-white/70 rounded-lg px-3 py-2 shadow-sm hover:bg-[hsl(var(--theme-lightest))] transition" title={`Date: ${item.date}`}>
                    <span className="font-bold flex items-center gap-1"><Award className="w-4 h-4 text-[hsl(var(--theme-accent))]" />{item.title}</span>
                    <span className="text-xs text-[hsl(var(--theme-medium))]">{item.date}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* ID Card Modal (profileImg used) */}
        <Dialog open={idCardModal} onOpenChange={setIdCardModal}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="text-center w-full">ID Card Preview</DialogTitle>
            </DialogHeader>
            <div ref={idCardRef} className="bg-white border-2 border-[hsl(var(--theme-accent))] shadow-xl rounded-2xl p-6 flex flex-col items-center gap-3 w-80 mx-auto relative">
              {/* Acrylic Solution Title */}
              <div className="w-full flex flex-col items-center mb-2">
                <span className="text-xl font-extrabold tracking-wide text-[hsl(var(--theme-accent))] mb-1">Acrylic Solution</span>
                <span className="block w-16 h-1 bg-[hsl(var(--theme-accent))] rounded-full mb-2"></span>
              </div>
              <img src={profileImg} alt="Staff" className="w-24 h-24 rounded-xl border-4 border-[hsl(var(--theme-accent))] shadow mb-2 object-cover bg-gray-100" />
              <div className="text-lg font-bold text-[hsl(var(--theme-dark))]">{staffInfo.name}</div>
              <div className="text-sm text-[hsl(var(--theme-medium))] font-semibold mb-1">{staffInfo.designation}</div>
              <div className="text-xs text-[hsl(var(--theme-dark))]">ID: <span className="font-bold">{staffInfo.id}</span></div>
              <div className="text-xs text-[hsl(var(--theme-dark))]">Dept: {staffInfo.department}</div>
              <div className="text-xs text-[hsl(var(--theme-dark))]">Email: {staffInfo.email}</div>
              <div className="text-xs text-[hsl(var(--theme-dark))] mb-2">Contact: {staffInfo.contact}</div>
              {/* Barcode */}
              <div className="w-full flex flex-col items-center mt-2">
                <Barcode value={staffInfo.id} width={1.5} height={40} displayValue={false} background="#fff" lineColor="#21325B" />
                <span className="text-xs text-gray-400 mt-1 tracking-widest">{staffInfo.id}</span>
              </div>
            </div>
            <DialogFooter>
              <button
                className="bg-[hsl(var(--theme-dark))] text-white px-4 py-2 rounded"
                onClick={handleDownloadIdCard}
              >
                Download
              </button>
              <DialogClose asChild>
                <button className="bg-gray-200 text-[hsl(var(--theme-dark))] px-4 py-2 rounded">Close</button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Placement Analysis Section */}
        <div data-aos="fade-up" className="bg-white/80 backdrop-blur rounded-2xl shadow-2xl p-6 border border-[hsl(var(--theme-lightest))] mb-8">
          <h3 className="text-2xl font-bold text-[hsl(var(--theme-dark))] mb-4 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-[hsl(var(--theme-accent))]" /> Placement Analysis
          </h3>
          {/* Summary Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {tpoSummary.map(card => (
              <div key={card.label} className="bg-[hsl(var(--theme-lightest))] rounded-xl p-4 text-center shadow hover:shadow-lg transition">
                <div className="text-2xl font-bold text-[hsl(var(--theme-accent))]">{card.value}</div>
                <div className="text-xs text-[hsl(var(--theme-dark))]">{card.label}</div>
              </div>
            ))}
          </div>
          {/* 3D Pie Chart: Company-wise Placement Distribution */}
          <div className="flex flex-col items-center mb-6">
            <div className="text-lg font-semibold text-[hsl(var(--theme-accent))] mb-2 text-center">Company-wise Placement Distribution</div>
            <div className="flex items-center justify-center w-1/2">
              <Pie
                data={placementPieData}
                options={{
                  plugins: {
                    legend: { position: 'bottom' },
                    tooltip: { enabled: true },
                  },
                  animation: { animateRotate: true, animateScale: true },
                }}
                className="w-full h-32"
              />
            </div>
          </div>
          {/* Search Bar */}
          <div className="mb-4 flex flex-col md:flex-row gap-2 items-center justify-between">
            <input
              type="text"
              placeholder="Search student by name or ID..."
              value={tpoSearch}
              onChange={e => setTpoSearch(e.target.value)}
              className="border border-[hsl(var(--theme-lightest))] rounded px-3 py-2 w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[hsl(var(--theme-accent))]"
            />
            <button
              className="bg-blue-600 text-white px-4 py-2 rounded shadow hover:bg-blue-700 transition"
              onClick={() => exportToCSV('placement_analysis.csv', tpoStudentData)}
            >Export CSV</button>
          </div>
          {/* Student Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full text-base rounded-xl overflow-hidden">
              <thead>
                <tr className="bg-[hsl(var(--theme-dark))] text-white">
                  <th className="p-3 text-left font-semibold">Name</th>
                  <th className="p-3 text-left font-semibold">ID</th>
                  <th className="p-3 text-left font-semibold">Company</th>
                  <th className="p-3 text-left font-semibold">Status</th>
                  <th className="p-3 text-left font-semibold">Package</th>
                </tr>
              </thead>
              <tbody>
                {filteredTpoStudents.map((row, idx) => (
                  <tr
                    key={row.id}
                    className={
                      (idx % 2 === 0 ? 'bg-white' : 'bg-[hsl(var(--theme-lightest))]') +
                      ' hover:bg-blue-50 transition cursor-pointer'
                    }
                    onClick={() => setSelectedTpoStudent(row)}
                  >
                    <td className="p-3 font-medium text-[hsl(var(--theme-dark))]">{row.name}</td>
                    <td className="p-3">{row.id}</td>
                    <td className="p-3">{row.company}</td>
                    <td className="p-3">{row.status}</td>
                    <td className="p-3">{row.package}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {/* Student Quick View Modal */}
          <Dialog open={!!selectedTpoStudent} onOpenChange={() => setSelectedTpoStudent(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Student Placement Profile</DialogTitle>
              </DialogHeader>
              {selectedTpoStudent && (
                <div className="flex flex-col gap-2">
                  <div className="font-bold text-lg">{selectedTpoStudent.name} ({selectedTpoStudent.id})</div>
                  <div>Company: {selectedTpoStudent.company}</div>
                  <div>Status: {selectedTpoStudent.status}</div>
                  <div>Package: {selectedTpoStudent.package}</div>
                </div>
              )}
              <DialogFooter>
                <DialogClose asChild>
                  <button className="bg-gray-200 text-[hsl(var(--theme-dark))] px-4 py-2 rounded">Close</button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StaffHome;
