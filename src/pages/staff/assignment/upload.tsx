import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload, Eye, X as XIcon } from 'lucide-react';
import { toast } from 'sonner';
import dayjs from 'dayjs';
import axios from 'axios';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_TOTAL_FILES = 5;
const ALLOWED_FILE_TYPES = {
  files: ['.pdf', '.doc', '.docx'],
  images: ['image/jpeg', 'image/png', 'image/gif']
};

const BRANCHES = [
  'Computer Science and Design',
  'Information Technology',
  'Electronics and Communication',
  'Mechanical Engineering',
  'Civil Engineering'
];

const SEMESTERS = Array.from({ length: 8 }, (_, i) => (i + 1).toString());

const SUBJECTS: { [key: string]: { [key: string]: string[] } } = {
  'Computer Science and Design': {
    '1': ['Mathematics', 'Physics', 'Basic Electronics'],
    '2': ['Chemistry', 'Programming Fundamentals', 'Digital Electronics'],
    '3': ['Data Structures', 'Computer Networks', 'Database Management'],
    '4': ['Operating Systems', 'Software Engineering', 'Web Development'],
    '5': ['Cloud Computing', 'Artificial Intelligence', 'Machine Learning'],
    '6': ['Big Data Analytics', 'Cyber Security', 'Mobile Development'],
    '7': ['Internet of Things', 'Blockchain Technology', 'Natural Language Processing'],
    '8': ['Project Management', 'Enterprise Software', 'System Design']
  },
  // Add other branches with their semester-wise subjects
};

const StaffUploadAssignment: React.FC = () => {
  const [userEmail, setUserEmail] = useState('');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [ampm, setAmpm] = useState('AM');
  const [jobdesc, setJobdesc] = useState('');
  const [detail, setDetail] = useState('');
  const [conclusion, setConclusion] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [images, setImages] = useState<File[]>([]);
  const [answerTitle, setAnswerTitle] = useState('');
  const [answerDesc, setAnswerDesc] = useState('');
  const [answerDetail, setAnswerDetail] = useState('');
  const [answerConclusion, setAnswerConclusion] = useState('');
  const [answerFiles, setAnswerFiles] = useState<File[]>([]);
  const [answerImages, setAnswerImages] = useState<File[]>([]);
  const [subject, setSubject] = useState('');
  const [branch, setBranch] = useState('');
  const [semester, setSemester] = useState('');
  const [loading, setLoading] = useState(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [previewType, setPreviewType] = useState<'image' | 'file' | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const [availableSubjects, setAvailableSubjects] = useState<string[]>([]);
  
  const navigate = useNavigate();
   
  useEffect(() => {
    try {
      // Check if user is logged in and is a staff
      const storedUserType = localStorage.getItem('userType');
      const storedUserEmail = localStorage.getItem('userEmail');
      
      if (!storedUserType || storedUserType !== 'staff') {
        navigate('/login');
        return;
      }
      
      setUserEmail(storedUserEmail || '');
    } catch (error) {
      console.error('Initialization error:', error);
      setInitError('Failed to initialize component. Please try refreshing the page.');
    }
  }, [navigate]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const selectedFiles = Array.from(e.target.files || []);

      // Check total number of files
      if (selectedFiles.length + images.length > MAX_TOTAL_FILES) {
        toast.error(`Maximum ${MAX_TOTAL_FILES} images allowed`);
        e.target.value = '';
        return;
      }

      // Validate each file
      const invalidFiles = selectedFiles.filter(file => {
        // Check file size
        if (file.size > MAX_FILE_SIZE) {
          toast.error(`${file.name} exceeds 10MB limit`);
          return true;
        }

        // Check file type
        if (!ALLOWED_FILE_TYPES.images.includes(file.type)) {
          toast.error(`${file.name} - Invalid image type. Allowed: JPG, PNG, GIF`);
          return true;
        }
        return false;
      });

      if (invalidFiles.length > 0) {
        e.target.value = '';
        return;
      }

      setImages(prev => [...prev, ...selectedFiles]);
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
    }
  };
  
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const selectedFiles = Array.from(e.target.files || []);

      // Check total number of files
      if (selectedFiles.length + files.length > MAX_TOTAL_FILES) {
        toast.error(`Maximum ${MAX_TOTAL_FILES} files allowed`);
        e.target.value = '';
        return;
      }

      // Validate each file
      const invalidFiles = selectedFiles.filter(file => {
        // Check file size
        if (file.size > MAX_FILE_SIZE) {
          toast.error(`${file.name} exceeds 10MB limit`);
          return true;
        }

        // Check file type
        const ext = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
        if (!ALLOWED_FILE_TYPES.files.includes(ext)) {
          toast.error(`${file.name} - Invalid file type. Allowed: PDF, DOC, DOCX`);
          return true;
        }
        return false;
      });

      if (invalidFiles.length > 0) {
        e.target.value = '';
        return;
      }

      setFiles(prev => [...prev, ...selectedFiles]);
    } catch (error) {
      console.error('Error uploading file:', error);
      toast.error('Failed to upload file');
    }
  };
  
  const handleAnswerImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const selectedFiles = Array.from(e.target.files || []);

      // Check total number of files
      if (selectedFiles.length + answerImages.length > MAX_TOTAL_FILES) {
        toast.error(`Maximum ${MAX_TOTAL_FILES} answer images allowed`);
        e.target.value = '';
        return;
      }

      // Validate each file
      const invalidFiles = selectedFiles.filter(file => {
        // Check file size
        if (file.size > MAX_FILE_SIZE) {
          toast.error(`${file.name} exceeds 10MB limit`);
          return true;
        }

        // Check file type
        if (!ALLOWED_FILE_TYPES.images.includes(file.type)) {
          toast.error(`${file.name} - Invalid image type. Allowed: JPG, PNG, GIF`);
          return true;
        }
        return false;
      });

      if (invalidFiles.length > 0) {
        e.target.value = '';
        return;
      }

      setAnswerImages(prev => [...prev, ...selectedFiles]);
    } catch (error) {
      console.error('Error uploading answer image:', error);
      toast.error('Failed to upload answer image');
    }
  };
  
  const handleAnswerFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const selectedFiles = Array.from(e.target.files || []);

      // Check total number of files
      if (selectedFiles.length + answerFiles.length > MAX_TOTAL_FILES) {
        toast.error(`Maximum ${MAX_TOTAL_FILES} answer files allowed`);
        e.target.value = '';
        return;
      }

      // Validate each file
      const invalidFiles = selectedFiles.filter(file => {
        // Check file size
        if (file.size > MAX_FILE_SIZE) {
          toast.error(`${file.name} exceeds 10MB limit`);
          return true;
        }

        // Check file type
        const ext = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
        if (!ALLOWED_FILE_TYPES.files.includes(ext)) {
          toast.error(`${file.name} - Invalid file type. Allowed: PDF, DOC, DOCX`);
          return true;
        }
        return false;
      });

      if (invalidFiles.length > 0) {
        e.target.value = '';
        return;
      }

      setAnswerFiles(prev => [...prev, ...selectedFiles]);
    } catch (error) {
      console.error('Error uploading answer file:', error);
      toast.error('Failed to upload answer file');
    }
  };
  
  const handleRemoveImage = (idx: number) => {
    try {
      setImages(prev => prev.filter((_, i) => i !== idx));
    } catch (error) {
      console.error('Error removing image:', error);
    }
  };
  
  const handleRemoveFile = (idx: number) => {
    try {
      setFiles(prev => prev.filter((_, i) => i !== idx));
    } catch (error) {
      console.error('Error removing file:', error);
    }
  };
  
  const handleRemoveAnswerImage = (idx: number) => {
    try {
      setAnswerImages(prev => prev.filter((_, i) => i !== idx));
    } catch (error) {
      console.error('Error removing answer image:', error);
    }
  };
  
  const handleRemoveAnswerFile = (idx: number) => {
    try {
      setAnswerFiles(prev => prev.filter((_, i) => i !== idx));
    } catch (error) {
      console.error('Error removing answer file:', error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title || !date || !time || !subject || !branch || !semester) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Add this right after if (!title || !date || !time...)
    if (!time.match(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)) {
      toast.error('Please enter a valid time in HH:MM format');
      return;
    }

    if (!date.match(/^\d{4}-\d{2}-\d{2}$/)) {
      toast.error('Please enter a valid date in YYYY-MM-DD format');
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      if (!token) {
        toast.error('Authentication token not found');
        return;
      }

      const formData = new FormData();
      
      // Basic fields
      formData.append('title', title.trim());
      formData.append('jobdesc', jobdesc.trim());
      formData.append('detail', detail.trim());
      formData.append('conclusion', conclusion.trim());
      formData.append('subject', subject.trim());
      formData.append('branch', branch.trim());
      formData.append('semester', semester.trim());

      // Fix date/time formatting
      try {
        // Parse time correctly
        const [hours, minutes] = time.split(':');
        let hour24 = parseInt(hours);
        
        // Convert to 24-hour format
        if (ampm === 'PM' && hour24 !== 12) {
          hour24 += 12;
        } else if (ampm === 'AM' && hour24 === 12) {
          hour24 = 0;
        }

        // Create date object with proper timezone handling
        const dueDate = new Date(date);
        dueDate.setHours(hour24, parseInt(minutes), 0, 0);

        // Format date as ISO string
        formData.append('dueDate', dueDate.toISOString());
      } catch (dateError) {
        console.error('Date formatting error:', dateError);
        toast.error('Invalid date or time format');
        return;
      }

      // Handle files
      if (files.length > 0) {
        files.forEach(file => {
          formData.append('files', file);
        });
      }

      // Handle images
      if (images.length > 0) {
        images.forEach(image => {
          formData.append('images', image);
        });
      }
      
      // Answer key fields
      formData.append('answerTitle', answerTitle.trim());
      formData.append('answerDesc', answerDesc.trim());
      formData.append('answerDetail', answerDetail.trim());
      formData.append('answerConclusion', answerConclusion.trim());

      // Handle answer files
      if (answerFiles.length > 0) {
        answerFiles.forEach(file => {
          formData.append('answerFiles', file);
        });
      }

      // Handle answer images
      if (answerImages.length > 0) {
        answerImages.forEach(image => {
          formData.append('answerImages', image);
        });
      }

      const response = await axios.post(
        'http://localhost:5000/api/assignments',
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      if (response.data.success) {
        toast.success('Assignment created successfully!');
        clearForm();
        navigate('/staff/assignment/view');
      }
    } catch (error: any) {
      console.error('Assignment upload error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to create assignment';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };
  
  const clearForm = () => {
    setTitle('');
    setDate('');
    setTime('');
    setAmpm('AM');
    setJobdesc('');
    setDetail('');
    setConclusion('');
    setFiles([]);
    setImages([]);
    setAnswerTitle('');
    setAnswerDesc('');
    setAnswerDetail('');
    setAnswerConclusion('');
    setAnswerFiles([]);
    setAnswerImages([]);
    setSubject('');
    setBranch('');
    setSemester('');
  };

  const handleAnswerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Answer sheet saved!');
  };

  // Only allow upcoming dates
  const today = dayjs().format('YYYY-MM-DD');

  // If there was an initialization error, show error message
  if (initError) {
    return (
      <DashboardLayout userType="Staff" userEmail={userEmail || ''}>
        <div className="p-6 flex flex-col items-center justify-center min-h-[60vh]">
          <div className="bg-red-50 text-red-800 p-4 rounded-lg max-w-md text-center">
            <h2 className="text-lg font-semibold mb-2">Error</h2>
            <p>{initError}</p>
            <Button 
              onClick={() => window.location.reload()} 
              className="mt-4"
            >
              Refresh Page
            </Button>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout 
      userType="Staff"
      userEmail={userEmail}
    >
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Create Assignment</h1>
        
        <Card>
          <CardHeader>
            <CardTitle>Upload Assignment</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Assignment Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Basic Assignment Fields */}
                <div className="space-y-2">
                  <Label htmlFor="title">Assignment Title</Label>
                  <Input 
                    id="title" 
                    name="title"
                    placeholder="Enter assignment title" 
                    required 
                    value={title} 
                    onChange={e => setTitle(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="jobdesc">Job Description</Label>
                  <Input 
                    id="jobdesc" 
                    name="jobdesc"
                    placeholder="Enter job description" 
                    required 
                    value={jobdesc} 
                    onChange={e => setJobdesc(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="detail">Detail</Label>
                  <Input 
                    id="detail" 
                    name="detail"
                    placeholder="Enter detail" 
                    required 
                    value={detail} 
                    onChange={e => setDetail(e.target.value)} 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="conclusion">Conclusion</Label>
                  <Input 
                    id="conclusion" 
                    name="conclusion"
                    placeholder="Enter conclusion" 
                    required 
                    value={conclusion} 
                    onChange={e => setConclusion(e.target.value)} 
                  />
                </div>
              </div>

              {/* Date and Time */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="date">Due Date</Label>
                  <Input 
                    id="date" 
                    name="date"
                    type="date" 
                    min={today} 
                    value={date} 
                    onChange={e => setDate(e.target.value)} 
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Time</Label>
                  <div className="flex items-center gap-2">
                    <Input 
                      id="time" 
                      name="time"
                      type="time" 
                      value={time} 
                      onChange={e => setTime(e.target.value)} 
                      required 
                      className="w-32"
                    />
                    <select
                      id="ampm"
                      name="ampm"
                      value={ampm}
                      onChange={e => setAmpm(e.target.value)}
                      className="border rounded px-2 py-1"
                    >
                      <option value="AM">AM</option>
                      <option value="PM">PM</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Files Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="images">Upload Images</Label>
                  <Input 
                    id="images" 
                    name="images"
                    type="file" 
                    accept="image/*" 
                    multiple 
                    onChange={handleImageUpload} 
                  />
                  <p className="text-xs text-gray-500">
                    Max {MAX_TOTAL_FILES} images. Each image should be less than 10MB.
                    <br />
                    Allowed formats: JPG, PNG, GIF
                  </p>
                  {images.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {images.map((file, idx) => (
                        <div key={idx} className="flex items-center gap-2 bg-gray-100 px-2 py-1 rounded">
                          <span className="text-sm">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <XIcon className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="files">Upload Files (doc/pdf)</Label>
                  <Input 
                    id="files" 
                    name="files"
                    type="file" 
                    accept=".pdf,.doc,.docx" 
                    multiple 
                    onChange={handleFileUpload} 
                  />
                  <p className="text-xs text-gray-500">
                    Max {MAX_TOTAL_FILES} files. Each file should be less than 10MB.
                    <br />
                    Allowed formats: PDF, DOC, DOCX
                  </p>
                  {files.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {files.map((file, idx) => (
                        <div key={idx} className="flex items-center gap-2 bg-gray-100 px-2 py-1 rounded">
                          <span className="text-sm">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveFile(idx)}
                            className="text-red-500 hover:text-red-700"
                          >
                            <XIcon className="h-4 w-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Answer Sheet Section */}
              <div className="border-t pt-6 mt-6">
                <h3 className="text-lg font-semibold mb-4">Answer Sheet</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="answer-title">Answer Title</Label>
                    <Input 
                      id="answer-title" 
                      name="answerTitle"
                      placeholder="Enter answer title" 
                      value={answerTitle} 
                      onChange={e => setAnswerTitle(e.target.value)} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="answer-desc">Answer Description</Label>
                    <Input 
                      id="answer-desc" 
                      name="answerDesc"
                      placeholder="Enter answer description" 
                      value={answerDesc} 
                      onChange={e => setAnswerDesc(e.target.value)} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="answer-detail">Answer Detail</Label>
                    <Input 
                      id="answer-detail" 
                      name="answerDetail"
                      placeholder="Enter answer detail" 
                      value={answerDetail} 
                      onChange={e => setAnswerDetail(e.target.value)} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="answer-conclusion">Answer Conclusion</Label>
                    <Input 
                      id="answer-conclusion" 
                      name="answerConclusion"
                      placeholder="Enter answer conclusion" 
                      value={answerConclusion} 
                      onChange={e => setAnswerConclusion(e.target.value)} 
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                  <div className="space-y-2">
                    <Label htmlFor="answer-images">Answer Images</Label>
                    <Input 
                      id="answer-images" 
                      name="answerImages"
                      type="file" 
                      accept="image/*" 
                      multiple 
                      onChange={handleAnswerImageUpload} 
                    />
                    <p className="text-xs text-gray-500">
                      Max {MAX_TOTAL_FILES} images. Each image should be less than 10MB.
                      <br />
                      Allowed formats: JPG, PNG, GIF
                    </p>
                    {answerImages.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {answerImages.map((file, idx) => (
                          <div key={idx} className="flex items-center gap-2 bg-gray-100 px-2 py-1 rounded">
                            <span className="text-sm">{file.name}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveAnswerImage(idx)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <XIcon className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="answer-files">Answer Files (doc/pdf)</Label>
                    <Input 
                      id="answer-files" 
                      name="answerFiles"
                      type="file" 
                      accept=".pdf,.doc,.docx" 
                      multiple 
                      onChange={handleAnswerFileUpload} 
                    />
                    <p className="text-xs text-gray-500">
                      Max {MAX_TOTAL_FILES} files. Each file should be less than 10MB.
                      <br />
                      Allowed formats: PDF, DOC, DOCX
                    </p>
                    {answerFiles.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {answerFiles.map((file, idx) => (
                          <div key={idx} className="flex items-center gap-2 bg-gray-100 px-2 py-1 rounded">
                            <span className="text-sm">{file.name}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveAnswerFile(idx)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <XIcon className="h-4 w-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Additional Fields */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="branch">Branch</Label>
                  <Select
                    value={branch}
                    onValueChange={(value) => {
                      setBranch(value);
                      setSemester(''); // Reset semester when branch changes
                      setSubject(''); // Reset subject when branch changes
                      setAvailableSubjects([]); // Reset available subjects
                    }}
                  >
                    <SelectTrigger id="branch">
                      <SelectValue placeholder="Select Branch" />
                    </SelectTrigger>
                    <SelectContent>
                      {BRANCHES.map((b) => (
                        <SelectItem key={b} value={b}>
                          {b}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="semester">Semester</Label>
                  <Select
                    value={semester}
                    onValueChange={(value) => {
                      setSemester(value);
                      setSubject(''); // Reset subject when semester changes
                      // Update available subjects when semester changes
                      if (branch && value) {
                        setAvailableSubjects(SUBJECTS[branch]?.[value] || []);
                      }
                    }}
                    disabled={!branch} // Disable if branch not selected
                  >
                    <SelectTrigger id="semester">
                      <SelectValue placeholder={branch ? "Select Semester" : "Select Branch First"} />
                    </SelectTrigger>
                    <SelectContent>
                      {SEMESTERS.map((sem) => (
                        <SelectItem key={sem} value={sem}>
                          Semester {sem}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject">Subject</Label>
                  <Select
                    value={subject}
                    onValueChange={setSubject}
                    disabled={!semester || availableSubjects.length === 0} // Disable if semester not selected
                  >
                    <SelectTrigger id="subject">
                      <SelectValue placeholder={
                        !branch 
                          ? "Select Branch First" 
                          : !semester 
                            ? "Select Semester First" 
                            : "Select Subject"
                      } />
                    </SelectTrigger>
                    <SelectContent>
                      {availableSubjects.map((sub) => (
                        <SelectItem key={sub} value={sub}>
                          {sub}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end">
                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Submit Assignment
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {/* Preview Popups */}
        {previewFile && previewType === 'image' && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-lg p-4 max-w-2xl">
              <div className="flex justify-end mb-2">
                <button onClick={() => setPreviewFile(null)}><XIcon className="w-5 h-5" /></button>
              </div>
              <img src={URL.createObjectURL(previewFile)} alt="Preview" className="max-h-[70vh]" />
            </div>
          </div>
        )}
        {previewFile && previewType === 'file' && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
            <div className="bg-white rounded-lg p-4 w-full max-w-2xl">
              <div className="flex justify-end mb-2">
                <button onClick={() => setPreviewFile(null)}><XIcon className="w-5 h-5" /></button>
              </div>
              <iframe src={URL.createObjectURL(previewFile)} className="w-full h-[70vh]" />
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default StaffUploadAssignment;
