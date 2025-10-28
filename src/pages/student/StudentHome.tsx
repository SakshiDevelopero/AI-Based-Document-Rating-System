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
  { subject: 'Database Management Systems', score: 7, aiScore: 8, remark: 4, rank: 8, status: 'Completed' },
  { subject: 'Computer Networks', score: 7, aiScore: 7, remark: 4, rank: 12, status: 'Pending' },
  { subject: 'Operating Systems', score: 7, aiScore: 8, remark: 4, rank: 9, status: 'Completed' },
  { subject: 'Web Development', score: 7, aiScore: 8, remark: 5, rank: 4, status: 'Completed' },
  { subject: 'Data Structures', score: 8, aiScore: 9, remark: 4, rank: 10, status: 'Completed' },
];

// Red and blue theme for practical analysis
const red = '#EF4444';
const blue = '#3B82F6';
const lightRed = '#FCA5A5';
const lightBlue = '#93C5FD';

const StudentHome: React.FC = () => {
  // State for student data
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const [userEmail, setUserEmail] = useState('');
  const [academicTab, setAcademicTab] = useState('Overview');
  const [quickActionModal, setQuickActionModal] = useState<string | null>(null);
  const [idCardModal, setIdCardModal] = useState(false);
  const idCardRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  
  const [profileImg, setProfileImg] = useState('/st.jpeg'); // Default image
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

  // Fetch student data
  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const token = localStorage.getItem('token');
        const userId = localStorage.getItem('userId');
        
        if (!token || !userId) {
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
        
        // Fetch student data by ID or studentId
        const response = await axios.get(`http://localhost:5000/api/students/${userId}`, config);
        
        if (response.data.success) {
          setStudentData(response.data.student);
          
          // Set profile image if available
          if (response.data.student.avatar) {
            setProfileImg(response.data.student.avatar);
          } else {
            // Check if we have a stored image in localStorage
            const storedImg = localStorage.getItem('studentProfileImg');
            if (storedImg) {
              setProfileImg(storedImg);
            }
          }
        } else {
          setError('Failed to fetch student data');
          toast.error('Failed to load student information');
        }
      } catch (err) {
        console.error('Error fetching student data:', err);
        setError('An error occurred while fetching student data');
        toast.error('Could not load your profile information');
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, [navigate]);

  // Gradient effect for bar charts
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

  // Initialize AOS for scroll animations
  useEffect(() => {
    AOS.init({ duration: 800, once: true });
  }, []);

  useEffect(() => {
    const storedUserType = localStorage.getItem('userType');
    const storedUserEmail = localStorage.getItem('userEmail');
    if (!storedUserType || storedUserType !== 'student') {
      navigate('/login');
      return;
    }
    setUserEmail(storedUserEmail || '');
  }, [navigate]);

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

  const handleProfileImgChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Check file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        toast.error("File size exceeds 2MB limit");
        e.target.value = '';
        return;
      }

      // Check file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        toast.error("Please upload JPG or PNG files only");
        e.target.value = '';
        return;
      }

      const formData = new FormData();
      formData.append('photo', file);

      try {
        const response = await axios.post('/api/students/photo', formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });

        if (response.data.success) {
          setProfileImg(response.data.avatar);
          toast.success('Profile photo updated successfully');
        } else {
          toast.error(response.data.message || 'Failed to update profile photo');
        }
      } catch (error) {
        console.error('Error uploading photo:', error);
        toast.error('Failed to update profile photo');
      }
    }
  };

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

  // Current chart data assignments
  const assignmentBarData = {
    labels: ['DBMS', 'Computer Networks', 'Operating Systems', 'Web Development', 'Data Structures'],
    datasets: [
      {
        label: 'Your Score',
        data: [87, 75, 82, 90, 78],
        backgroundColor: ['#38BDF8', '#A5B4FC', '#F472B6', '#FDE68A', '#34D399'],
        borderRadius: 0,
        borderSkipped: false,
        maxBarThickness: 48,
        barPercentage: 0.7,
      },
      {
        label: 'AI Score',
        data: [80, 78, 85, 88, 80],
        backgroundColor: ['#FDE68A', '#38BDF8', '#A5B4FC', '#F472B6', '#F59E42'],
        borderRadius: 0,
        borderSkipped: false,
        maxBarThickness: 48,
        barPercentage: 0.7,
      },
    ],
  };

  // Practical Analysis Bar Chart Data
  const practicalBarData = {
    labels: ['Practical 1', 'Practical 2', 'Practical 3', 'Practical 4', 'Practical 5'],
    datasets: [
      {
        label: 'Your Marks',
        data: [18, 20, 17, 19, 16],
        backgroundColor: ['#38BDF8', '#A5B4FC', '#F472B6', '#FDE68A', '#34D399'],
        borderRadius: 0,
        borderSkipped: false,
        maxBarThickness: 48,
        barPercentage: 0.7,
      },
      {
        label: 'AI Marks',
        data: [17, 19, 18, 18, 15],
        backgroundColor: ['#FDE68A', '#38BDF8', '#A5B4FC', '#F472B6', '#F59E42'],
        borderRadius: 0,
        borderSkipped: false,
        maxBarThickness: 48,
        barPercentage: 0.7,
      },
      {
        label: 'Staff Avg',
        data: [16, 18, 16, 17, 14],
        backgroundColor: ['#F472B6', '#A5B4FC', '#F59E42', '#38BDF8', '#A5B4FC'],
        borderRadius: 0,
        borderSkipped: false,
        maxBarThickness: 48,
        barPercentage: 0.7,
      },
    ],
  };

  // Enhanced Practical Section Data
  const practicalSubjects = ['Practical 1', 'Practical 2', 'Practical 3', 'Practical 4', 'Practical 5'];
  const yourPracticalMarks = [18, 20, 17, 19, 16];
  const aiPracticalMarks = [17, 19, 18, 18, 15];
  const staffPracticalMarks = [16, 18, 16, 17, 14];

  if (loading) {
    return (
      <DashboardLayout userType="Student" userEmail={userEmail}>
        <div className="flex justify-center items-center h-screen">
          <div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-[hsl(var(--theme-accent))]"></div>
        </div>
      </DashboardLayout>
    );
  }

  if (error) {
    return (
      <DashboardLayout userType="Student" userEmail={userEmail}>
        <div className="flex justify-center items-center h-screen">
          <div className="text-red-500 text-center">
            <p className="text-xl font-semibold">Error loading student information</p>
            <p className="mt-2">Please try refreshing the page</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  // Display data from either API or fallback
  const student = studentData || {
    name: 'Student Name',
    email: 'student@example.com',
    phone: '0000000000',
    studentId: 'N00000000000',
    collegeEmail: 'student@collegename.edu',
    branch: 'Department',
    cgpa: 0,
    attendance: 0,
  };

  return (
    <DashboardLayout userType="Student" userEmail={userEmail}>
      <div className="p-4 md:p-4 space-y-8 max-w-6xl mx-auto">
        {/* Enhanced Student Info Section */}
        <div className="shadow-lg overflow-hidden bg-gradient-to-br from-[hsl(var(--theme-dark))] to-[hsl(var(--theme-accent))]">
          <div className="flex flex-col md:flex-row items-center p-8 gap-8">
            <div className="relative group">
              <img
                src={profileImg}
                alt="Student"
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
                <span className="text-2xl font-bold text-white">{student.name}</span>
                <span className="bg-white/80 text-[hsl(var(--theme-dark))] px-3 py-1 rounded-full text-xs font-semibold">
                  {student.batch || "2021-25"}
                </span>
                <span className="bg-white/80 text-[hsl(var(--theme-dark))] px-3 py-1 rounded-full text-xs font-semibold">
                  {student.branch}
                </span>
              </div>
              <div className="text-white text-base font-semibold">GR Number: <span className="font-bold">{student.studentId}</span></div>
              <div className="flex flex-wrap gap-6 mt-2 text-[hsl(var(--theme-dark))]">
                <div className="flex items-center gap-2"><Building className="w-5 h-5" /> <span className="text-white">{student.department || student.branch}</span></div>
                <div className="flex items-center gap-2"><Mail className="w-5 h-5" /> <span className="text-white">{student.collegeEmail || student.email}</span></div>
                <div className="flex items-center gap-2"><Phone className="w-5 h-5" /> <span className="text-white">{student.phone}</span></div>
              </div>
            </div>
            <div className="flex flex-col gap-2 items-center md:items-end">
              <button className="bg-white text-[hsl(var(--theme-dark))] font-semibold px-4 py-2 rounded-lg flex items-center gap-2 shadow hover:bg-[hsl(var(--theme-lightest))] transition" onClick={() => setIdCardModal(true)}><Download className="w-5 h-5" /> Download ID Card</button>
            </div>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-white/90 p-6 rounded-b-3xl">
            <div className="text-center">
              <div className="text-3xl font-bold text-[hsl(var(--theme-dark))]">
                {student.totalCredits || 27}
              </div>
              <div className="text-sm text-[hsl(var(--theme-medium))]">Total Credits</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-[hsl(var(--theme-dark))]">
                {student.completedCredits || 23}
              </div>
              <div className="text-sm text-[hsl(var(--theme-medium))]">Completed Credits</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-[hsl(var(--theme-dark))]">
                {student.cgpa || "N/A"}
              </div>
              <div className="text-sm text-[hsl(var(--theme-medium))]">Current CGPA</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-[hsl(var(--theme-dark))]">
                {student.attendance || "N/A"}
              </div>
              <div className="text-sm text-[hsl(var(--theme-medium))]">Attendance</div>
            </div>
          </div>
        </div>

        {/* Assignment Status Section */}
        <div data-aos="fade-up" data-aos-delay="100" className="bg-white/80 backdrop-blur rounded-2xl shadow-2xl p-6 border border-[hsl(var(--theme-lightest))] mb-8">
          <h3 className="text-xl font-bold text-[hsl(var(--theme-accent))] mb-4 flex items-center gap-2"><FileText className="w-6 h-6 text-[hsl(var(--theme-accent))]" /> Assignment Status</h3>
          <div className="flex flex-wrap gap-6 justify-center">
            <div className="bg-[hsl(var(--theme-lightest))] rounded-xl p-6 text-center shadow-md min-w-[120px] transition-transform duration-200 hover:scale-105 hover:shadow-xl">
              <div className="text-2xl font-bold text-[hsl(var(--theme-accent))]">3</div>
              <div className="text-xs text-[hsl(var(--theme-medium))]">Total Assignments</div>
            </div>
            <div className="bg-[#E0F2FE] rounded-xl p-6 text-center shadow-md min-w-[120px] transition-transform duration-200 hover:scale-105 hover:shadow-xl">
              <div className="text-2xl font-bold text-[#38BDF8]">2</div>
              <div className="text-xs text-[#0EA5E9]">Submitted</div>
            </div>
            <div className="bg-[#FEF9C3] rounded-xl p-6 text-center shadow-md min-w-[120px] transition-transform duration-200 hover:scale-105 hover:shadow-xl">
              <div className="text-2xl font-bold text-[#FACC15]">1</div>
              <div className="text-xs text-[#CA8A04]">Pending</div>
            </div>
            <div className="bg-[#FEE2E2] rounded-xl p-6 text-center shadow-md min-w-[120px] transition-transform duration-200 hover:scale-105 hover:shadow-xl">
              <div className="text-2xl font-bold text-[#EF4444]">0</div>
              <div className="text-xs text-[#B91C1C]">Overdue</div>
            </div>
          </div>
        </div>

        {/* Enhanced Assignment Analysis Section */}
        <div data-aos="fade-up" data-aos-delay="200" className="bg-white/80 backdrop-blur rounded-2xl shadow-2xl p-6 border border-[hsl(var(--theme-lightest))]">
          <h3 className="text-2xl font-bold text-[hsl(var(--theme-dark))] mb-4 flex items-center gap-2">
            <span className="w-6 h-6 rounded bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mr-2">
              <FileText className="w-4 h-4 text-white" />
            </span>
            Detailed Assignment Analysis
          </h3>
          {/* Boxy Bar Chart */}
          <div className="mb-6">
            <Bar
              ref={assignmentBarRef}
              data={assignmentBarData}
              options={{
                ...assignmentBarOptions,
                plugins: {
                  ...assignmentBarOptions.plugins,
                  tooltip: { enabled: true },
                },
                // No borderRadius for boxy look
              }}
            />
          </div>
          {/* Assignment Table with AI Score */}
          <div className="overflow-x-auto">
            <table className="min-w-full text-base rounded-xl overflow-hidden">
              <thead>
                <tr className="bg-[hsl(var(--theme-dark))] text-white">
                  <th className="p-3 text-left font-semibold">Subject</th>
                  <th className="p-3 text-left font-semibold">Your Score</th>
                  <th className="p-3 text-left font-semibold">AI Score</th>
                  <th className="p-3 text-left font-semibold">Remarks</th>
                  <th className="p-3 text-left font-semibold">Rank</th>
                  <th className="p-3 text-left font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {assignmentTableData.map((row, idx) => (
                  <tr key={row.subject} className={idx % 2 === 0 ? 'bg-white' : 'bg-[hsl(var(--theme-lightest))] hover:bg-blue-50 transition'}>
                    <td className="p-3 font-medium text-[hsl(var(--theme-dark))]">{row.subject}</td>

                    <td className="p-3 text-[hsl(var(--theme-accent))] font-semibold">{row.score}/10</td>

                    <td className="p-3 text-[hsl(var(--theme-accent))] font-semibold">{row.aiScore}/10</td>

                    <td className="p-3">
                      {[1,2,3,4,5].map(i => (
                        <span key={i} className={i <= row.remark ? 'text-[hsl(var(--theme-accent))]' : 'text-gray-300'}>★</span>
                      ))}
                    </td>
                    <td className="p-3 text-[hsl(var(--theme-accent))] font-semibold">{row.rank}</td>
                    <td className="p-3">
                      {row.status === 'Completed' ? (
                        <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">Completed</span>
                      ) : (
                        <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-semibold">Pending</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Enhanced Practical Analysis Section */}
        <div 
  data-aos="fade-up" 
  data-aos-delay="300" 
  className="bg-white/90 backdrop-blur-lg rounded-2xl shadow-2xl p-8 border border-[hsl(var(--theme-lightest))]"
>
  <h3 className="text-3xl font-bold text-[hsl(var(--theme-dark))] mb-10 flex items-center gap-3">
    <Book className="w-7 h-7 text-[hsl(var(--theme-accent))]" /> Practical Analysis
  </h3>

  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-10 w-full">
    {/* Pie Chart - AI vs Your Marks */}
    <div className="flex flex-col items-center flex-1">
      <div className="text-xl font-semibold text-blue-600 mb-4 text-center">
        AI vs Your Marks
      </div>
      <div className="flex items-center justify-center w-full">
        <Pie
          data={{
            labels: ['Your Marks', 'AI Marks'],
            datasets: [{
              data: [
                yourPracticalMarks.reduce((a, b) => a + b, 0),
                aiPracticalMarks.reduce((a, b) => a + b, 0)
              ],
              backgroundColor: [blue, red],
              borderWidth: 8,
              borderColor: ['#fff', '#fff'],
              hoverOffset: 16,
              spacing: 6,
            }],
          }}
          options={{
            plugins: {
              legend: { position: 'bottom' },
              tooltip: { enabled: true },
            },
            cutout: '65%',
            animation: { animateRotate: true, animateScale: true },
          }}
          className="w-64 h-64"
        />
      </div>
    </div>

    {/* Pie Chart - Staff vs Your Marks */}
    <div className="flex flex-col items-center flex-1">
      <div className="text-xl font-semibold text-red-500 mb-4 text-center">
        Staff vs Your Marks
      </div>
      <div className="flex items-center justify-center w-full">
        <Pie
          data={{
            labels: ['Your Marks', 'Staff Avg'],
            datasets: [{
              data: [
                yourPracticalMarks.reduce((a, b) => a + b, 0),
                staffPracticalMarks.reduce((a, b) => a + b, 0)
              ],
              backgroundColor: [blue, red],
              borderWidth: 8,
              borderColor: ['#fff', '#fff'],
              hoverOffset: 16,
              spacing: 6,
            }],
          }}
          options={{
            plugins: {
              legend: { position: 'bottom' },
              tooltip: { enabled: true },
            },
            cutout: '65%',
            animation: { animateRotate: true, animateScale: true },
          }}
          className="w-64 h-64"
        />
      </div>
    </div>

    {/* Bar Chart - Comparison */}
    <div className="flex flex-col items-center flex-1 min-w-[300px]">
      <div className="text-xl font-semibold text-blue-600 mb-4 text-center">
        Marks Comparison
      </div>
      <div className="w-full h-[350px]"> {/* Increased height here */}
        <Bar
          ref={practicalBarRef}
          className="w-full h-full"
          data={practicalBarData}
          options={{
            ...assignmentBarOptions,
            plugins: {
              ...assignmentBarOptions.plugins,
              tooltip: {
                enabled: true,
                callbacks: {
                  label: function (context) {
                    return `${context.dataset.label}: ${context.parsed.y}`;
                  }
                }
              },
              legend: { display: true, position: 'bottom' },
              title: {
                display: true,

                font: { size: 16, weight: 'bold' },
                color: '#21325B',
              },
            },
            scales: {
              y: { beginAtZero: true, max: 25, title: { display: true, text: 'Marks' }, grid: { color: '#F3F4F6' } },
              x: { title: { display: true, text: 'Practicals' }, grid: { display: false } },
            },
            maintainAspectRatio: false,
          }}
        />
      </div>
    </div>
  </div>
</div>


        {/* Enhanced Training & Career Development Section */}
        <div data-aos="fade-up" data-aos-delay="400" className="bg-white rounded-2xl shadow-lg p-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8 gap-4">
            <div>
              <h3 className="text-2xl font-bold text-[hsl(var(--theme-dark))] flex items-center gap-2">
                <Briefcase className="w-6 h-6 text-[hsl(var(--theme-accent))]" /> Training & Career Development
              </h3>
              <p className="text-gray-600 mt-1">Track your progress and upcoming opportunities</p>
            </div>
            <button 
              onClick={() => setQuickActionModal('applications')}
              className="bg-[hsl(var(--theme-accent))] text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-semibold hover:bg-[hsl(var(--theme-dark))] transition shadow-md"
            >
              <Award className="w-4 h-4" /> My Applications
            </button>
          </div>

          {/* Enhanced Training Progress Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 shadow-md border-l-4 border-blue-500 hover:shadow-lg transition">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-blue-700 font-medium">Total Companies</div>
                  <div className="text-2xl font-bold text-blue-900">2</div>
                </div>
                <div className="bg-blue-200 p-2 rounded-lg">
                  <Building className="w-5 h-5 text-blue-700" />
                </div>
              </div>
              <div className="text-xs text-blue-600 mt-2">This Month</div>
            </div>
            <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 shadow-md border-l-4 border-green-500 hover:shadow-lg transition">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-green-700 font-medium">Applied</div>
                  <div className="text-2xl font-bold text-green-900">5</div>
                </div>
                <div className="bg-green-200 p-2 rounded-lg">
                  <FileText className="w-5 h-5 text-green-700" />
                </div>
              </div>
              <div className="text-xs text-green-600 mt-2">Active Applications</div>
            </div>
            <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 shadow-md border-l-4 border-purple-500 hover:shadow-lg transition">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-purple-700 font-medium">Interviews</div>
                  <div className="text-2xl font-bold text-purple-900">1</div>
                </div>
                <div className="bg-purple-200 p-2 rounded-lg">
                  <Calendar className="w-5 h-5 text-purple-700" />
                </div>
              </div>
              <div className="text-xs text-purple-600 mt-2">Scheduled</div>
            </div>
            <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 shadow-md border-l-4 border-orange-500 hover:shadow-lg transition">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-sm text-orange-700 font-medium">Offers</div>
                  <div className="text-2xl font-bold text-orange-900">0</div>
                </div>
                <div className="bg-orange-200 p-2 rounded-lg">
                  <Award className="w-5 h-5 text-orange-700" />
                </div>
              </div>
              <div className="text-xs text-orange-600 mt-2">Received</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Enhanced Upcoming Company Drives Summary */}
            <div className="bg-white rounded-xl p-4 shadow-md border border-gray-100 hover:shadow-lg transition">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-[hsl(var(--theme-dark))]">Upcoming Company Drives</h4>
                <span className="text-sm text-gray-500">Next 30 Days</span>
              </div>
              <div className="space-y-3">
                {[
                  { 
                    company: 'Winjit', 
                    role: 'Software Engineer',
                    date: '15 May',
                    status: 'Open',
                    type: 'On-Campus'
                  },
                  { 
                    company: 'Cognizant', 
                    role: 'Full Stack Developer',
                    date: '18 May',
                    status: 'Open',
                    type: 'Virtual'
                  },
                  { 
                    company: 'ESDS', 
                    role: 'Cloud Architect',
                    date: '20 May',
                    status: 'Open',
                    type: 'On-Campus'
                  },
                  
                ].map((drive, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                    <div>
                      <div className="font-medium text-[hsl(var(--theme-dark))]">{drive.company}</div>
                      <div className="text-sm text-gray-600">{drive.role}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <Calendar className="w-3 h-3 text-gray-500" />
                        <span className="text-xs text-gray-500">{drive.date}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">{drive.type}</span>
                      </div>
                    </div>
                    <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                      {drive.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Enhanced Career Development Activities */}
            <div className="bg-white rounded-xl p-4 shadow-md border border-gray-100 hover:shadow-lg transition">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-[hsl(var(--theme-dark))]">Career Development Activities</h4>
                <span className="text-sm text-gray-500">Upcoming Events</span>
              </div>
              <div className="space-y-3">
                {[
                  { 
                    activity: 'Resume Building Workshop', 
                    date: '10 May', 
                    type: 'Workshop', 
                    status: 'Upcoming',
                    time: '10:00 AM',
                    location: 'Room 302'
                  },
                  { 
                    activity: 'Mock Interview Session', 
                    date: '12 May', 
                    type: 'Interview', 
                    status: 'Scheduled',
                    time: '2:00 PM',
                    location: 'Career Center'
                  },
                  { 
                    activity: 'Industry Expert Talk', 
                    date: '15 May', 
                    type: 'Seminar', 
                    status: 'Upcoming',
                    time: '11:00 AM',
                    location: 'Auditorium'
                  },
                 
                ].map((activity, idx) => (
                  <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition">
                    <div>
                      <div className="font-medium text-[hsl(var(--theme-dark))]">{activity.activity}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <Calendar className="w-3 h-3 text-gray-500" />
                        <span className="text-xs text-gray-500">{activity.date}</span>
                        <span className="text-xs text-gray-400">•</span>
                        <span className="text-xs text-gray-500">{activity.time}</span>
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <Building className="w-3 h-3 text-gray-500" />
                        <span className="text-xs text-gray-500">{activity.location}</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                        {activity.status}
                      </span>
                      <span className="text-xs text-gray-500">{activity.type}</span>
                    </div>
                  </div>
                ))}
              </div>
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
              <img src={profileImg} alt="Student" className="w-24 h-24 rounded-xl border-4 border-[hsl(var(--theme-accent))] shadow mb-2 object-cover bg-gray-100" />
              <div className="text-lg font-bold text-[hsl(var(--theme-dark))]">{student.name}</div>
              <div className="text-sm text-[hsl(var(--theme-medium))] font-semibold mb-1">{student.branch}</div>
              <div className="text-xs text-[hsl(var(--theme-dark))]">ID: <span className="font-bold">{student.studentId}</span></div>
              <div className="text-xs text-[hsl(var(--theme-dark))]">Email: {student.collegeEmail || student.email}</div>
              <div className="text-xs text-[hsl(var(--theme-dark))] mb-2">Contact: {student.phone}</div>
              {/* Barcode */}
              <div className="w-full flex flex-col items-center mt-2">
                <Barcode value={student.studentId} width={1.5} height={40} displayValue={false} background="#fff" lineColor="#21325B" />
                <span className="text-xs text-gray-400 mt-1 tracking-widest">{student.studentId}</span>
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

        {/* Applications Modal */}
        <Dialog open={quickActionModal === 'applications'} onOpenChange={() => setQuickActionModal(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>My Applications</DialogTitle>
              <DialogDescription>View your job application status</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <div className="font-medium text-lg text-[hsl(var(--theme-dark))]">Winjit</div>
                    <div className="text-sm text-gray-600">Software Engineer</div>
                  </div>
                  <span className="px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    Applied
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-3 text-sm">
                  <div>
                    <div className="text-gray-500">Applied Date</div>
                    <div className="font-medium">10 May</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Next Step</div>
                    <div className="font-medium">Technical Interview</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Scheduled Date</div>
                    <div className="font-medium">15 May</div>
                  </div>
                  <div>
                    <div className="text-gray-500">Application ID</div>
                    <div className="font-medium">APP1001</div>
                  </div>
                </div>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <button className="bg-gray-200 text-[hsl(var(--theme-dark))] px-4 py-2 rounded">Close</button>
              </DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        
        
      </div>
    </DashboardLayout>
  );
};

export default StudentHome;
