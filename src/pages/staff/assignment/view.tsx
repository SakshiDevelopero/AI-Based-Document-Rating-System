import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Home, FileText, Book, Settings, Download, CheckCircle, XCircle, Users, BookOpen, Eye, Edit, X, Trash2, Plus } from 'lucide-react';
import { SidebarItem } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { time } from 'console';
import axios from 'axios';

const StaffViewAssignment: React.FC = () => {
  // Remove these states
  const [selectedPractical, setSelectedPractical] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [studentSubmissionsState, setStudentSubmissions] = useState<any[]>([]);
  const [viewSubmission, setViewSubmission] = useState<any | null>(null);
  const [staffMarkInput, setStaffMarkInput] = useState('');
  const [remarkInput, setRemarkInput] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  // Keep these states
  const [userEmail, setUserEmail] = useState('');
  const [staffAssignments, setStaffAssignments] = useState<any[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalAssignment, setModalAssignment] = useState<any>(null);
  const [editMode, setEditMode] = useState(false);
  const [previewFile, setPreviewFile] = useState<any>(null);
  const [previewType, setPreviewType] = useState<'image' | 'file' | null>(null);
  const [staffSearch, setStaffSearch] = useState('');
  const [staffStatusFilter, setStaffStatusFilter] = useState('All');
  const [ampm, setAmpm] = useState('AM'); // Add state for AM/PM
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in and is a staff
    const storedUserType = localStorage.getItem('userType');
    const storedUserEmail = localStorage.getItem('userEmail');

    if (!storedUserType || storedUserType !== 'staff') {
      navigate('/login');
      return;
    }

    setUserEmail(storedUserEmail || '');
  }, [navigate]);

  // First, add this useEffect to fetch assignments from the database
  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get('http://localhost:5000/api/assignments/staff', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.data.success) {
          const formattedAssignments = response.data.assignments.map((assignment: any) => ({
            ...assignment,
            id: assignment._id,
            uploadDate: assignment.createdAt ? formatDate(assignment.createdAt) : formatDate(new Date().toISOString()),
            dueDate: formatDate(assignment.dueDate)
          }));

          setStaffAssignments(formattedAssignments);
        }
      } catch (error) {
        console.error('Error fetching assignments:', error);
        toast.error('Failed to load assignments');
      }
    };

    fetchAssignments();
  }, []);

  const handleApprove = (studentName: string) => {
    toast.success(`Practical submission for ${studentName} graded successfully!`);
  };

  const handleReject = (studentName: string) => {
    toast.error(`Practical submission for ${studentName} rejected!`);
  };

  const handleDownload = (fileName: string) => {
    toast.success(`Downloading ${fileName}...`);
  };

  // Update the openModal function to properly format the date
  const openModal = (assignment: any, edit = false) => {
    // Format the date for the input field
    const dueDateObj = new Date(assignment.dueDate);
    const formattedDate = dueDateObj.toISOString().split('T')[0];
    const hours = dueDateObj.getHours();
    const minutes = dueDateObj.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const hours12 = hours % 12 || 12;
    const formattedTime = `${hours12.toString().padStart(2, '0')}:${minutes}`;

    // Format files and images with URLs
    const formattedFiles = assignment.files?.map((file: any) => ({
      ...file,
      url: `http://localhost:5000/uploads/assignments/${file.filename}`,
      name: file.originalName || file.filename,
      type: file.mimetype
    })) || [];

    const formattedImages = assignment.images?.map((image: any) => ({
      ...image,
      url: `http://localhost:5000/uploads/assignments/${image.filename}`,
      name: image.originalName || image.filename,
      type: image.mimetype
    })) || [];

    // Format answer sheet files and images
    const formattedAnswerFiles = assignment.answerFiles?.map((file: any) => ({
      ...file,
      url: `http://localhost:5000/uploads/assignments/${file.filename}`,
      name: file.originalName || file.filename,
      type: file.mimetype
    })) || [];

    const formattedAnswerImages = assignment.answerImages?.map((image: any) => ({
      ...image,
      url: `http://localhost:5000/uploads/assignments/${image.filename}`,
      name: image.originalName || image.filename,
      type: image.mimetype
    })) || [];

    setModalAssignment({
      ...assignment,
      date: formattedDate,
      time: formattedTime,
      ampm: ampm,
      files: formattedFiles,
      images: formattedImages,
      answerSheet: {
        title: assignment.answerKey?.title || '',
        desc: assignment.answerKey?.jobdesc || '',
        detail: assignment.answerKey?.detail || '',
        conclusion: assignment.answerKey?.conclusion || '',
        files: formattedAnswerFiles,
        images: formattedAnswerImages
      }
    });
    setModalOpen(true);
    setEditMode(edit);
  };

  const closeModal = () => {
    setModalOpen(false);
    setModalAssignment(null);
    setEditMode(false);
  };

  const saveEdit = async () => {
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();

      // Basic assignment fields
      formData.append('title', modalAssignment.title);
      formData.append('jobdesc', modalAssignment.jobdesc);
      formData.append('detail', modalAssignment.detail);
      formData.append('conclusion', modalAssignment.conclusion);
      formData.append('subject', modalAssignment.subject);
      formData.append('branch', modalAssignment.branch);
      formData.append('semester', modalAssignment.semester);
      formData.append('status', modalAssignment.status || 'active');

      // Format the due date
      const dueDate = new Date(modalAssignment.date);
      const hours = parseInt(modalAssignment.time?.split(':')[0] || '12');
      const minutes = modalAssignment.time?.split(':')[1] || '00';
      let hour24 = hours;

      if (modalAssignment.ampm === 'PM' && hours !== 12) {
        hour24 = hours + 12;
      } else if (modalAssignment.ampm === 'AM' && hours === 12) {
        hour24 = 0;
      }

      dueDate.setHours(hour24, parseInt(minutes));
      formData.append('dueDate', dueDate.toISOString());

      // Handle files and images
      if (modalAssignment.files) {
        modalAssignment.files.forEach((file: any) => {
          if (file instanceof File) {
            formData.append('files', file);
          }
        });
      }

      if (modalAssignment.images) {
        modalAssignment.images.forEach((image: any) => {
          if (image instanceof File) {
            formData.append('images', image);
          }
        });
      }

      // Handle answer sheet data
      if (modalAssignment.answerSheet) {
        formData.append('answerTitle', modalAssignment.answerSheet.title || '');
        formData.append('answerDesc', modalAssignment.answerSheet.desc || '');
        formData.append('answerDetail', modalAssignment.answerSheet.detail || '');
        formData.append('answerConclusion', modalAssignment.answerSheet.conclusion || '');

        // Handle answer sheet files
        if (modalAssignment.answerSheet.files) {
          modalAssignment.answerSheet.files.forEach((file: any) => {
            if (file instanceof File) {
              formData.append('answerFiles', file);
            }
          });
        }

        // Handle answer sheet images
        if (modalAssignment.answerSheet.images) {
          modalAssignment.answerSheet.images.forEach((image: any) => {
            if (image instanceof File) {
              formData.append('answerImages', image);
            }
          });
        }
      }

      const response = await axios.put(
        `http://localhost:5000/api/assignments/${modalAssignment.id}`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Authorization': `Bearer ${token}`
          }
        }
      );

      // In saveEdit function
      if (response.data.success) {
        setStaffAssignments(prev =>
          prev.map(a => a.id === modalAssignment.id ? {
            ...response.data.assignment,
            id: response.data.assignment._id,
            uploadDate: new Date(response.data.assignment.uploadDate).toLocaleString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            }),
            dueDate: new Date(response.data.assignment.dueDate).toLocaleString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })
          } : a)
        );
        toast.success('Assignment updated successfully');
        closeModal();
      } else {
        throw new Error(response.data.message || 'Failed to update assignment');
      }
    } catch (error: any) {
      console.error('Error updating assignment:', error);
      toast.error(error.response?.data?.message || 'Failed to update assignment');
    }
  };

  const handleModalChange = (e: any) => {
    setModalAssignment({ ...modalAssignment, [e.target.name]: e.target.value });
  };

  const handleModalFile = (e: any, type: 'images' | 'files', isAnswer = false) => {
    if (e.target.files) {
      if (isAnswer) {
        setModalAssignment({
          ...modalAssignment,
          answerSheet: {
            ...modalAssignment.answerSheet,
            [type]: [...(modalAssignment.answerSheet[type] || []), ...Array.from(e.target.files)]
          }
        });
      } else {
        setModalAssignment({
          ...modalAssignment,
          [type]: [...(modalAssignment[type] || []), ...Array.from(e.target.files)]
        });
      }
    }
  };

  const handleRemoveModalFile = (idx: number, type: 'images' | 'files', isAnswer = false) => {
    if (isAnswer) {
      setModalAssignment({
        ...modalAssignment,
        answerSheet: {
          ...modalAssignment.answerSheet,
          [type]: modalAssignment.answerSheet[type].filter((_: any, i: number) => i !== idx)
        }
      });
    } else {
      setModalAssignment({
        ...modalAssignment,
        [type]: modalAssignment[type].filter((_: any, i: number) => i !== idx)
      });
    }
  };

  // Update the handleDelete function to delete from database
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this assignment?')) {
      try {
        const token = localStorage.getItem('token');

        const response = await axios.delete(`http://localhost:5000/api/assignments/${id}`, {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.data.success) {
          setStaffAssignments(prev => prev.filter(a => a.id !== id));
          toast.success('Assignment deleted successfully');
        }
      } catch (error: any) {
        console.error('Error deleting assignment:', error);
        toast.error(error.response?.data?.message || 'Failed to delete assignment');
      }
    }
  };

  // Update the handleClearAssignments function
  const handleClearAssignments = async () => {
    if (window.confirm('Are you sure you want to clear all assignments?')) {
      try {
        const token = localStorage.getItem('token');

        const response = await axios.delete('http://localhost:5000/api/assignments/clear-all', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.data.success) {
          setStaffAssignments([]);
          toast.success('All assignments cleared successfully');
        }
      } catch (error: any) {
        console.error('Error clearing assignments:', error);
        toast.error(error.response?.data?.message || 'Failed to clear assignments');
      }
    }
  };

  // Helper function to safely retrieve data from localStorage
  const getLocalStorageData = (key: string) => {
    try {
      const data = localStorage.getItem(key);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error(`Error reading ${key} from localStorage:`, error);
      return [];
    }
  };

  // Safely retrieve student submissions from localStorage
  const studentSubmissions = getLocalStorageData('studentSubmissions'); // This remains unchanged

  // Filter submissions to show only those with a saved AI mark and "Submitted" status
  const filteredSubmissions = studentSubmissions.filter((s: any) => {
    const matchesTitle = s.title.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
    return matchesTitle && matchesStatus;
  });

  // Filter staff assignments by title and status
  const filteredStaffAssignments = staffAssignments.filter((a) => {
    const matchesTitle = a.title?.toLowerCase().includes(staffSearch.toLowerCase());
    const matchesStatus = staffStatusFilter === 'All' || (a.status && a.status.toLowerCase() === staffStatusFilter.toLowerCase());
    return matchesTitle && matchesStatus;
  });

  useEffect(() => {
    let url: string | undefined;
    if (previewFile) {
      url = URL.createObjectURL(previewFile);
    }
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [previewFile]);

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '-';
      
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return '-';
    }
  };

  // First, update or add these state variables at the top
  const [previewImage, setPreviewImage] = useState<{url: string, name: string} | null>(null);

  // Update the handleFilePreview function
  const handleFilePreview = (file: any) => {
    if (file.type?.startsWith('image/') || file.mimetype?.startsWith('image/')) {
      setPreviewImage({
        url: `http://localhost:5000/uploads/assignments/${file.filename}`,
        name: file.originalName || file.name || file.filename
      });
    } else if (file.type === 'application/pdf' || file.mimetype === 'application/pdf') {
      window.open(`http://localhost:5000/uploads/assignments/${file.filename}`, '_blank');
    } else {
      handleDownloadFile(file);
    }
  };

  // Add this cleanup effect
  useEffect(() => {
    return () => {
      if (previewImage) {
        URL.revokeObjectURL(previewImage.url);
      }
    };
  }, [previewImage]);

  // Update the handleDownloadFile function
  const handleDownloadFile = async (file: any) => {
    try {
      const fileUrl = `http://localhost:5000/uploads/assignments/${file.filename}`;
      
      // Create a temporary link element
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = file.originalName || file.name || file.filename;
      
      // Append to body, click, and remove
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success('File download started');
    } catch (error) {
      console.error('Error downloading file:', error);
      toast.error('Failed to download file');
    }
  };

  return (
    <DashboardLayout userType="Staff" userEmail={userEmail}>
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold">Assignment Management</h1>
          <Button 
            onClick={() => navigate('/staff/assignment/upload')}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add New Assignment
          </Button>
        </div>

        <div className="mb-6 flex flex-wrap gap-4 items-end">
          <div className="flex-1 min-w-[200px]">
            <Label htmlFor="staff-search">Search Assignments</Label>
            <Input
              id="staff-search"
              placeholder="Search by title..."
              value={staffSearch}
              onChange={e => setStaffSearch(e.target.value)}
            />
          </div>
          <div className="w-[200px] flex items-end gap-2">
            <div className="flex-1">
              <Label htmlFor="staff-status-filter">Filter by Status</Label>
              <Select value={staffStatusFilter} onValueChange={setStaffStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button
              className="action-btn clear-btn"
              onClick={handleClearAssignments}
            >
              <Trash2 className="w-4 h-4" /> Clear
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Staff Assignments</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr>
                    <th className="text-left p-2 border-b">Title</th>
                    <th className="text-left p-2 border-b">Upload Date</th>
                    <th className="text-left p-2 border-b">Due Date</th>
                    <th className="text-left p-2 border-b">Status</th>
                    <th className="text-left p-2 border-b">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStaffAssignments.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center p-4 text-gray-500">
                        No assignments found
                      </td>
                    </tr>
                  ) : (
                    filteredStaffAssignments.map((assignment) => (
                      <tr key={assignment.id} className="border-b">
                        <td className="p-2">{assignment.title}</td>
                        <td className="p-2">{formatDate(assignment.uploadDate)}</td>
                        <td className="p-2">{formatDate(assignment.dueDate)}</td>
                        <td className="p-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            assignment.status === 'active' 
                              ? 'bg-green-100 text-green-700'
                              : 'bg-red-100 text-red-700'
                          }`}>
                            {assignment.status}
                          </span>
                        </td>
                        <td className="p-2">
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={() => openModal(assignment, false)}
                            >
                              <Eye className="w-4 h-4 mr-1" /> View
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline" 
                              onClick={() => openModal(assignment, true)}
                            >
                              <Edit className="w-4 h-4 mr-1" /> Edit
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* View/Edit Modal */}
        {modalOpen && modalAssignment && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">
                  {editMode ? 'Edit Assignment' : 'View Assignment'}
                </h2>
                <Button variant="ghost" size="sm" onClick={closeModal}>
                  <X className="w-5 h-5" />
                </Button>
              </div>

              <div className="space-y-4">
                <div className="grid gap-4">
                  <div>
                    <Label>Title</Label>
                    <Input
                      name="title"
                      value={modalAssignment.title || ''}
                      onChange={handleModalChange}
                      disabled={!editMode}
                    />
                  </div>

                  <div>
                    <Label>Job Description</Label>
                    <Input
                      name="jobdesc"
                      value={modalAssignment.jobdesc || ''}
                      onChange={handleModalChange}
                      disabled={!editMode}
                    />
                  </div>

                  <div>
                    <Label>Detail</Label>
                    <Input
                      name="detail"
                      value={modalAssignment.detail || ''}
                      onChange={handleModalChange}
                      disabled={!editMode}
                    />
                  </div>

                  <div>
                    <Label>Conclusion</Label>
                    <Input
                      name="conclusion"
                      value={modalAssignment.conclusion || ''}
                      onChange={handleModalChange}
                      disabled={!editMode}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <Label>Due Date</Label>
                      <Input
                        type="date"
                        name="date"
                        value={modalAssignment.date || ''}
                        onChange={handleModalChange}
                        disabled={!editMode}
                      />
                    </div>
                    <div>
                      <Label>Time</Label>
                      <Input
                        type="time"
                        name="time"
                        value={modalAssignment.time || ''}
                        onChange={handleModalChange}
                        disabled={!editMode}
                      />
                    </div>
                    <div>
                      <Label>AM/PM</Label>
                      <Select
                        value={modalAssignment.ampm}
                        onValueChange={(value) => handleModalChange({ target: { name: 'ampm', value } })}
                        disabled={!editMode}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select AM/PM" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="AM">AM</SelectItem>
                          <SelectItem value="PM">PM</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>

                {/* Files and Images Section */}
                <div className="space-y-4">
                  <div>
                    <Label>Files</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {modalAssignment.files?.map((file: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 p-2 border rounded">
                          <span>{file.name}</span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleFilePreview(file)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {editMode && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemoveModalFile(idx, 'files')}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label>Images</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {modalAssignment.images?.map((image: any, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 p-2 border rounded">
                          <span>{image.name}</span>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleFilePreview(image)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {editMode && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleRemoveModalFile(idx, 'images')}
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Answer Sheet Section */}
                <div className="space-y-4 mt-6">
                  <h3 className="text-lg font-semibold">Answer Sheet</h3>
                  
                  <div className="grid gap-4">
                    <div>
                      <Label>Answer Title</Label>
                      <Input
                        name="answerSheet.title"
                        value={modalAssignment.answerSheet?.title || ''}
                        onChange={handleModalChange}
                        disabled={!editMode}
                      />
                    </div>

                    <div>
                      <Label>Answer Description</Label>
                      <Input
                        name="answerSheet.desc"
                        value={modalAssignment.answerSheet?.desc || ''}
                        onChange={handleModalChange}
                        disabled={!editMode}
                      />
                    </div>

                    {/* Answer Files Section */}
                    <div className="space-y-2">
                      <Label>Answer Files</Label>
                      <div className="flex flex-wrap gap-2">
                        {modalAssignment.answerSheet?.files?.map((file: any, idx: number) => (
                          <div key={idx} className="flex items-center gap-2 p-2 border rounded">
                            <span className="text-sm">{file.name || file.originalName}</span>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleFilePreview(file)}
                                title="Preview/Download"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDownloadFile(file)}
                                title="Download"
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                              {editMode && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleRemoveModalFile(idx, 'files', true)}
                                  title="Remove"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Answer Images Section */}
                    <div className="space-y-2">
                      <Label>Answer Images</Label>
                      <div className="flex flex-wrap gap-2">
                        {modalAssignment.answerSheet?.images?.map((image: any, idx: number) => (
                          <div key={idx} className="flex items-center gap-2 p-2 border rounded">
                            <span className="text-sm">{image.name || image.originalName}</span>
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleFilePreview(image)}
                                title="Preview"
                              >
                                <Eye className="w-4 h-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleDownloadFile(image)}
                                title="Download"
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                              {editMode && (
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => handleRemoveModalFile(idx, 'images', true)}
                                  title="Remove"
                                >
                                  <X className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {editMode && (
                  <div className="flex justify-end gap-2 mt-4">
                    <Button variant="outline" onClick={closeModal}>Cancel</Button>
                    <Button onClick={saveEdit}>Save Changes</Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Image Preview Modal */}
        {previewImage && (
          <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50">
            <div className="bg-white rounded-lg shadow-lg p-4 relative max-w-4xl">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">{previewImage.name}</span>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => setPreviewImage(null)}
                >
                  <X className="w-5 h-5" />
                </Button>
              </div>
              <div className="relative">
                <img 
                  src={previewImage.url} 
                  alt="Preview" 
                  className="max-w-full max-h-[70vh] object-contain rounded"
                  onError={() => {
                    toast.error('Failed to load image preview');
                    setPreviewImage(null);
                  }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default StaffViewAssignment;
