import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Home, FileText, Book, X, Eye, Upload as UploadIcon, File as FileIcon, Image as ImageIcon } from 'lucide-react';
import { SidebarItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ChartContainer } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import axios from 'axios';
import { toast } from 'react-toastify';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const ViewAssignment: React.FC = () => {
  const [userEmail, setUserEmail] = useState('');
  const [assignments, setAssignments] = useState<any[]>([]);
  const [drafts, setDrafts] = useState<any[]>([]);
  const [viewAssignment, setViewAssignment] = useState<any | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedAssignment, setSelectedAssignment] = useState<any>(null);
  interface FileWithUrl {
    url: string;
    originalName?: string;
    path?: string;
    filename?: string;
  }
  
  const [viewFile, setViewFile] = useState<FileWithUrl | null>(null);
  const [viewImage, setViewImage] = useState<FileWithUrl | null>(null);
  const [studentSubmissions, setStudentSubmissions] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  
  useEffect(() => {
    // Check if user is logged in and is a student
    const storedUserType = localStorage.getItem('userType');
    const storedUserEmail = localStorage.getItem('userEmail');
    const token = localStorage.getItem('token');

    if (!storedUserType || storedUserType !== 'student') {
      navigate('/login');
      return;
    }

    setUserEmail(storedUserEmail || '');

    // Function to fetch assignments and submissions
    const fetchData = async () => {
      setLoading(true);
      try {
        const token = localStorage.getItem('token');
        
        // 1. Fetch all assignments
        const assignmentResponse = await axios.get('http://localhost:5000/api/assignments/student', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (assignmentResponse.data.success) {
          const formattedAssignments = assignmentResponse.data.assignments.map((assignment: any) => ({
            ...assignment,
            id: assignment._id,
            files: assignment.files?.map((file: any) => ({
              ...file,
              url: `http://localhost:5000/uploads/assignments/${file.filename}`,
              name: file.originalName || file.filename
            })) || [],
            images: assignment.images?.map((image: any) => ({
              ...image,
              url: `http://localhost:5000/uploads/assignments/${image.filename}`,
              name: image.originalName || image.filename
            })) || []
          }));
          
          // Sort assignments by due date
          const sortedAssignments = formattedAssignments.sort((a, b) => 
            new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
          );
          
          console.log('Fetched assignments:', sortedAssignments); // Debug log
          setAssignments(sortedAssignments);
        }

        // 2. Fetch user's submissions
        const submissionResponse = await axios.get('http://localhost:5000/api/submissions/student', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (submissionResponse.data.success) {
          const submissions = submissionResponse.data.submissions.map((sub: any) => ({
            ...sub,
            assignmentId: sub.assignmentId._id || sub.assignmentId,
            title: sub.title || sub.assignmentId?.title
          }));
          setStudentSubmissions(submissions);
        }

      } catch (error: any) {
        console.error('Error fetching data:', error);
        toast.error(error.response?.data?.message || 'Failed to load assignments');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  // Add a refresh function to update the assignments and submissions
  const refreshData = async () => {
    try {
      const token = localStorage.getItem('token');
      
      // Fetch assignments
      const assignmentResponse = await axios.get('http://localhost:5000/api/assignments/student', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (assignmentResponse.data.success) {
        const formattedAssignments = assignmentResponse.data.assignments.map((assignment: any) => ({
          ...assignment,
          id: assignment._id,
          files: assignment.files?.map((file: any) => ({
            ...file,
            url: `http://localhost:5000/uploads/assignments/${file.filename}`,
            name: file.originalName || file.filename
          })) || [],
          images: assignment.images?.map((image: any) => ({
            ...image,
            url: `http://localhost:5000/uploads/assignments/${image.filename}`,
            name: image.originalName || image.filename
          })) || []
        }));
        
        setAssignments(formattedAssignments.sort((a, b) => 
          new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        ));
      }

      // Fetch submissions
      const submissionResponse = await axios.get('http://localhost:5000/api/submissions/student', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (submissionResponse.data.success) {
        const submissions = submissionResponse.data.submissions.map((sub: any) => ({
          ...sub,
          assignmentId: sub.assignmentId._id || sub.assignmentId,
          title: sub.title || sub.assignmentId?.title
        }));
        setStudentSubmissions(submissions);
      }
    } catch (error: any) {
      console.error('Error refreshing data:', error);
      toast.error(error.response?.data?.message || 'Failed to refresh data');
    }
  };

  // Update useEffect to use the refreshData function
  useEffect(() => {
    const storedUserType = localStorage.getItem('userType');
    const storedUserEmail = localStorage.getItem('userEmail');

    if (!storedUserType || storedUserType !== 'student') {
      navigate('/login');
      return;
    }

    setUserEmail(storedUserEmail || '');
    refreshData();
  }, [navigate, refreshTrigger]);

  // Update getSubmission helper to work with MongoDB IDs
  const getSubmission = (assignmentId: string) => 
    studentSubmissions.find(s => s.assignmentId === assignmentId);

  // Update hasDraft helper to work with MongoDB IDs
  const hasDraft = (assignmentId: string) => 
    drafts.some(d => d.assignmentId === assignmentId);

  // Add file preview handling
  const handleFilePreview = (file: any) => {
    const fileUrl = `http://localhost:5000/${file.path.replace(/\\/g, '/')}`;
    window.open(fileUrl, '_blank');
  };

  // Fix 1: Fix the image and file mapping in viewAssignment popup
  const openAssignmentView = (assignment: any) => {
    setViewAssignment({
      ...assignment,
      files: assignment.files?.map((file: any) => ({
        ...file,
        url: `http://localhost:5000/uploads/assignments/${file.filename}`,
        originalName: file.originalName || file.filename
      })) || [],
      images: assignment.images?.map((image: any) => ({
        ...image,
        url: `http://localhost:5000/uploads/assignments/${image.filename}`,
        originalName: image.originalName || image.filename
      })) || []
    });
  };

  // Filter assignments based on search term and status
  const filteredAssignments = assignments.filter(assignment => {
    const matchesSearch = assignment.title.toLowerCase().includes(searchTerm.toLowerCase());
    const submission = studentSubmissions.find(s => s.assignmentId === assignment._id);
    const now = new Date();
    const dueDate = new Date(assignment.dueDate);
    const isOverdue = !submission && now > dueDate;
    const isLate = submission && new Date(submission.submittedAt) > dueDate;

    switch (statusFilter) {
      case 'all':
        return matchesSearch;
      case 'submitted':
        return matchesSearch && submission && submission.status === 'submitted';
      case 'graded':
        return matchesSearch && submission && submission.status === 'graded';
      // case 'completed':
      //   return matchesSearch && submission && submission.status === 'completed';
      case 'overdue':
        return matchesSearch && isOverdue;
      case 'pending':
        return matchesSearch && !submission && !isOverdue;
      case 'late':
        return matchesSearch && isLate;
      default:
        return matchesSearch;
    }
  });

  // Update handleViewClick function
  const handleViewClick = (assignment: any) => {
    const formattedAssignment = {
      ...assignment,
      files: assignment.files?.map((file: any) => ({
        ...file,
        url: `http://localhost:5000/uploads/assignments/${file.filename}`,
        originalName: file.originalName || file.filename
      })) || [],
      images: assignment.images?.map((image: any) => ({
        ...image,
        url: `http://localhost:5000/uploads/assignments/${image.filename}`,
        originalName: image.originalName || image.filename
      })) || []
    };
    
    setSelectedAssignment(formattedAssignment);
    setViewDialogOpen(true);
    
    // Update URL without reloading the page
    const url = new URL(window.location.href);
    url.searchParams.set('id', assignment._id);
    window.history.pushState({}, '', url.toString());
  };

  // Add useEffect to handle direct URL access
  useEffect(() => {
    const assignmentId = searchParams.get('id');
    if (assignmentId) {
      const assignment = assignments.find(a => a._id === assignmentId);
      if (assignment) {
        handleViewClick(assignment);
      }
    }
  }, [assignments, searchParams]);

  return (
    <DashboardLayout 
      userType="Student"
      userEmail={userEmail}
    >
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">View Assignments</h1>
        <Tabs defaultValue="assignments" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="assignments">View Assignment</TabsTrigger>
            <TabsTrigger value="results">View Result</TabsTrigger>
          </TabsList>
          <TabsContent value="assignments">
            <Card>
              <CardHeader>
                <CardTitle>Your Assignments</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Search and Filter Section */}
                <div className="mb-6 flex gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Search assignments..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                    />
                  </div>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[180px]">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Assignments</SelectItem>
                      <SelectItem value="submitted">Submitted</SelectItem>
                      <SelectItem value="graded">Graded</SelectItem>
                      {/* <SelectItem value="completed">Completed</SelectItem> */}
                      <SelectItem value="overdue">Overdue</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="late">Late</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {loading ? (
                  <div className="flex justify-center items-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Due Date</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredAssignments.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={4} className="text-center text-gray-500 py-4">
                            No assignments found
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredAssignments.map(assignment => {
                          const submission = studentSubmissions.find(s => s.assignmentId === assignment._id);
                          const dueDate = new Date(assignment.dueDate);
                          const isOverdue = new Date() > dueDate;
                          
                          return (
                            <TableRow key={assignment._id}>
                              <TableCell>{assignment.title}</TableCell>
                              <TableCell>
                                {new Date(assignment.dueDate).toLocaleString('en-US', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: 'numeric',
                                  minute: '2-digit',
                                  hour12: true
                                })}
                              </TableCell>
                              <TableCell>
                                {submission ? (
                                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                    submission.status === 'Completed' 
                                      ? 'bg-green-100 text-green-700'
                                      : submission.status === 'Submitted'
                                      ? 'bg-blue-100 text-blue-700'
                                      : 'bg-yellow-100 text-yellow-700'
                                  }`}>
                                    {submission.status}
                                  </span>
                                ) : (
                                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                    isOverdue 
                                      ? 'bg-red-100 text-red-700'
                                      : 'bg-yellow-100 text-yellow-700'
                                  }`}>
                                    {isOverdue ? 'Overdue' : 'Pending'}
                                  </span>
                                )}
                              </TableCell>
                              <TableCell className="flex gap-2">
                                <Button 
                                  size="sm" 
                                  variant="outline" 
                                  onClick={() => handleViewClick(assignment)}
                                  className="flex items-center gap-2"
                                >
                                  <Eye className="w-4 h-4" /> View
                                </Button>
                                {!submission && (
                                  <Button 
                                    size="sm"
                                    onClick={() => navigate(`/student/assignment/upload?id=${assignment._id}`)}
                                  >
                                    <UploadIcon className="w-4 h-4 mr-1" /> Submit
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })
                      )}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
            {/* View Assignment Popup (improved) */}
            {viewAssignment && (
              <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
                <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-lg relative">
                  <button className="absolute top-2 right-2" onClick={() => setViewAssignment(null)}><X className="w-5 h-5" /></button>
                  <div className="space-y-2">
                    <h2 className="text-xl font-bold mb-2">{viewAssignment.title || viewAssignment.subject}</h2>
                    <div className="grid grid-cols-1 gap-2">
                      <div><b>Job Description:</b> {viewAssignment.jobdesc}</div>
                      <div><b>Detail:</b> {viewAssignment.detail}</div>
                      <div><b>Conclusion:</b> {viewAssignment.conclusion}</div>
                      <div><b>Deadline:</b> {
                        new Date(viewAssignment.dueDate).toLocaleString('en-US', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                          hour: 'numeric',
                          minute: '2-digit',
                          hour12: true
                        })
                      }</div>
                      <div><b>Status:</b> {viewAssignment.status || 'Pending'}</div>
                      {viewAssignment.aiMark !== undefined && (
                        <div><b>AI Mark:</b> {viewAssignment.aiMark}</div>
                      )}
                      {viewAssignment.remark && (
                        <div><b>Remark:</b> {viewAssignment.remark}</div>
                      )}
                      {viewAssignment.rating && (
                        <div><b>Rating:</b> {viewAssignment.rating}</div>
                      )}
                    </div>
                    <div className="mb-2">
                      <b>Images:</b>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {viewAssignment.images?.map((image: FileWithUrl, idx: number) => (
                          <Button 
                            key={idx} 
                            size="icon" 
                            variant="ghost" 
                            onClick={() => setViewImage(image)}
                          >
                            <ImageIcon className="w-5 h-5" />
                          </Button>
                        ))}
                      </div>
                    </div>
                    <div className="mb-2">
                      <b>Files:</b>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {viewAssignment.files?.map((file: FileWithUrl, idx: number) => (
                          <Button 
                            key={idx} 
                            size="icon" 
                            variant="ghost" 
                            onClick={() => setViewFile(file)}
                          >
                            <FileIcon className="w-5 h-5" />
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {/* Image Preview Popup */}
            {viewImage && (
              <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50">
                <div className="bg-white rounded-lg shadow-lg p-4 relative">
                  <button className="absolute top-2 right-2" onClick={() => setViewImage(null)}><X className="w-5 h-5" /></button>
                  <img src={viewImage.url} alt="Preview" className="max-w-md max-h-[60vh]" />
                </div>
              </div>
            )}
            {/* File Preview Popup */}
            {viewFile && (
              <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50">
                <div className="bg-white rounded-lg shadow-lg p-4 relative">
                  <button className="absolute top-2 right-2" onClick={() => setViewFile(null)}>
                    <X className="w-5 h-5" />
                  </button>
                  <div className="flex flex-col items-center">
                    <FileIcon className="w-12 h-12 mb-2 text-gray-500" />
                    <span className="mb-2">{viewFile.originalName}</span>
                    <a 
                      href={viewFile.url} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-blue-600 underline"
                    >
                      Open File
                    </a>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>
          <TabsContent value="results">
            <Card>
              <CardHeader>
                <CardTitle>Assignment Results</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Bar Graph for AI and Staff Marks */}
                <div className="mb-6">
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={studentSubmissions
                      .filter(sub => sub.status === 'graded' || sub.status === 'completed')
                      .map(sub => ({
                        title: sub.title,
                        'AI Mark': sub.aiMark || 0,
                        'Staff Mark': sub.staffMark || 0
                      }))}>
                      <XAxis dataKey="title" stroke="hsl(var(--theme-dark))" />
                      <YAxis domain={[0, 10]} stroke="hsl(var(--theme-dark))" />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="AI Mark" fill="hsl(var(--theme-accent))" />
                      <Bar dataKey="Staff Mark" fill="hsl(var(--theme-primary))" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>AI Mark</TableHead>
                      <TableHead>Staff Mark</TableHead>
                      <TableHead>Remark</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {studentSubmissions
                      .filter(sub => sub.status === 'graded' || sub.status === 'completed')
                      .length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-gray-500 py-4">
                          No graded assignments found
                        </TableCell>
                      </TableRow>
                    ) : (
                      studentSubmissions
                        .filter(sub => sub.status === 'graded' || sub.status === 'completed')
                        .map(sub => (
                          <TableRow key={sub.assignmentId}>
                            <TableCell>{sub.title}</TableCell>
                            <TableCell>{sub.aiMark !== undefined ? sub.aiMark : '-'}</TableCell>
                            <TableCell>{sub.staffMark !== undefined ? sub.staffMark : '-'}</TableCell>
                            <TableCell>{sub.remark || '-'}</TableCell>
                            <TableCell>{sub.rating !== undefined ? sub.rating : '-'}</TableCell>
                            <TableCell>
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                sub.status === 'completed' 
                                  ? 'bg-green-100 text-green-700'
                                  : 'bg-blue-100 text-blue-700'
                              }`}>
                                {sub.status === 'completed' ? 'Graded' : 'Submitted'}
                              </span>
                            </TableCell>
                            <TableCell className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline" 
                                onClick={() => {
                                  setViewAssignment(null);
                                  navigate(`/student/assignment/view?id=${sub.assignmentId}`);
                                }}
                              >
                                <Eye className="w-4 h-4 mr-1" /> View
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>
              {selectedAssignment?.title || 'Assignment Details'}
            </DialogTitle>
          </DialogHeader>
          {selectedAssignment ? (
            <div className="mt-4 space-y-4">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <h3 className="font-medium">Description</h3>
                  <div className="text-sm text-gray-500">{selectedAssignment.jobdesc}</div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-medium">Details</h3>
                  <div className="text-sm text-gray-500">{selectedAssignment.detail}</div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-medium">Conclusion</h3>
                  <div className="text-sm text-gray-500">{selectedAssignment.conclusion}</div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-medium">Due Date</h3>
                  <div className="text-sm text-gray-500">
                    {new Date(selectedAssignment.dueDate).toLocaleString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true
                    })}
                  </div>
                </div>

                {selectedAssignment.files?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="font-medium">Attached Files</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedAssignment.files.map((file: any, idx: number) => (
                        <Button
                          key={idx}
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(`http://localhost:5000/uploads/assignments/${file.filename}`, '_blank')}
                        >
                          <FileIcon className="w-4 h-4 mr-2" />
                          {file.originalName || file.filename}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}

                {selectedAssignment.images?.length > 0 && (
                  <div className="space-y-2">
                    <h3 className="font-medium">Attached Images</h3>
                    <div className="flex flex-wrap gap-2">
                      {selectedAssignment.images.map((image: any, idx: number) => (
                        <Button
                          key={idx}
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(`http://localhost:5000/uploads/assignments/${image.filename}`, '_blank')}
                        >
                          <ImageIcon className="w-4 h-4 mr-2" />
                          {image.originalName || image.filename}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="py-4 text-center text-gray-500">
              No assignment details available
            </div>
          )}
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
};

export default ViewAssignment;
