import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Eye, Download, X, FileText } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import axios from 'axios';

const StudentSubmissionsView: React.FC = () => {
  const [userEmail, setUserEmail] = useState('');
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [titleFilter, setTitleFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedSubmission, setSelectedSubmission] = useState<any>(null);
  const [staffMark, setStaffMark] = useState('');
  const [remark, setRemark] = useState('');
  const [previewFile, setPreviewFile] = useState<{url: string, name: string, type: string} | null>(null);
  const [showPreview, setShowPreview] = useState(false); // Add state for preview popup
  const [imageDimensions, setImageDimensions] = useState<{width: number, height: number} | null>(null); // State for image dimensions
  const [isImageLoading, setIsImageLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUserType = localStorage.getItem('userType');
    const storedUserEmail = localStorage.getItem('userEmail');

    if (!storedUserType || storedUserType !== 'staff') {
      navigate('/login');
      return;
    }

    setUserEmail(storedUserEmail || '');
    fetchSubmissions();
  }, [navigate]);

  // Update the fetchSubmissions function
  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      
      const config = {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      };

      const response = await axios.get('http://localhost:5000/api/submissions/all', config);

      if (response.data.success) {
        // Sort submissions by submittedAt date, newest first
        const sortedSubmissions = response.data.submissions
          .map((sub: any) => ({
            ...sub,
            // Ensure submittedAt is a valid date
            submittedAt: sub.submittedAt || sub.createdAt || new Date().toISOString()
          }))
          .sort((a: any, b: any) => {
            // Convert dates to timestamps for comparison
            const dateA = new Date(a.submittedAt).getTime();
            const dateB = new Date(b.submittedAt).getTime();
            // Sort in descending order (newest first)
            return dateB - dateA;
          });
        
        setSubmissions(sortedSubmissions);
      } else {
        toast.error('Failed to load submissions');
      }
    } catch (error: any) {
      console.error('Error fetching submissions:', error);
      toast.error(error.response?.data?.message || 'Failed to load submissions');
    } finally {
      setLoading(false);
    }
  };

  const handleGradeSubmission = async (submissionId: string, staffMark: number, remark: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `http://localhost:5000/api/submissions/${submissionId}/grade`,
        { 
          staffMark, 
          remark 
        },
        { 
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );
      
      await fetchSubmissions(); // Refresh data after grading
      toast.success('Submission graded successfully');
      setSelectedSubmission(null);
      setStaffMark('');
      setRemark('');
    } catch (error: any) {
      console.error('Error grading submission:', error);
      toast.error(error.response?.data?.message || 'Failed to grade submission');
    }
  };

  // Add this function to handle downloads
  const handleDownloadFile = (file: any) => {
    const fileUrl = `http://localhost:5000/uploads/submissions/${file.filename}`;
    const link = document.createElement('a');
    link.href = fileUrl;
    link.download = file.originalName || file.name || file.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Update the handleFilePreview function
  const handleFilePreview = (file: any) => {
    try {
      const fileUrl = `http://localhost:5000/uploads/submissions/${file.filename}`;
      const isImage = file.mimetype?.startsWith('image/');
      
      if (isImage) {
        setPreviewFile({
          url: fileUrl,
          name: file.originalName || file.name || 'Image',
          type: 'image'
        });
        setShowPreview(true);
        setIsImageLoading(true); // Reset loading state
        setImageDimensions(null); // Reset dimensions
      } else if (file.mimetype === 'application/pdf') {
        window.open(fileUrl, '_blank');
      } else {
        handleDownloadFile(file);
      }
    } catch (error) {
      console.error('Error previewing file:', error);
      toast.error('Failed to preview/download file');
    }
  };

  const filteredSubmissions = submissions.filter(submission => {
    const matchesSearch = submission.studentEmail.toLowerCase().includes(search.toLowerCase()) ||
                         submission.title.toLowerCase().includes(search.toLowerCase());
    const matchesTitle = titleFilter === 'all' || submission.title === titleFilter;
    return matchesSearch && matchesTitle;
  });

  const uniqueTitles = Array.from(new Set(submissions.map(s => s.title)));

  // Add this utility function at the top of your component
  const formatSubmissionDate = (dateString: string) => {
    if (!dateString) return '-';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '-';
      
      return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
        timeZone: 'Asia/Kolkata'
      }).format(date);
    } catch (error) {
      console.error('Error formatting date:', error);
      return '-';
    }
  };

  return (
    <DashboardLayout userType="Staff" userEmail={userEmail}>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Student Submissions</h1>
        
        <Card>
          <CardHeader>
            <CardTitle>All Submissions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6 flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search by student email or title..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <Select value={titleFilter} onValueChange={setTitleFilter}>
                <SelectTrigger className="w-[200px]">
                  <SelectValue placeholder="Filter by title" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Titles</SelectItem>
                  {uniqueTitles.map(title => (
                    <SelectItem key={title} value={title}>{title}</SelectItem>
                  ))}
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
                    <TableHead>Email</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Submitted</TableHead> {/* Add this column */}
                    <TableHead>AI Mark</TableHead>
                    <TableHead>Staff Mark</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSubmissions.map((submission) => (
                    <TableRow key={submission._id}>
                      <TableCell>{submission.studentEmail}</TableCell>
                      <TableCell>{submission.title}</TableCell>
                      <TableCell className="whitespace-nowrap">
                        {formatSubmissionDate(submission.submittedAt)}
                      </TableCell>
                      <TableCell>{submission.aiMark || '-'}</TableCell>
                      <TableCell>{submission.staffMark || '-'}</TableCell>
                      <TableCell>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          submission.status === 'completed' 
                            ? 'bg-green-100 text-green-700'
                            : submission.status === 'graded'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}>
                          {submission.status}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          onClick={() => setSelectedSubmission(submission)}
                        >
                          <Eye className="w-4 h-4 mr-1" /> View
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Grading Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Grade Submission</h3>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => {
                  setSelectedSubmission(null); // This will close the modal
                  setStaffMark('');
                  setRemark('');
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-4">
              {/* Submission Details */}
              <div className="grid gap-2 p-4 bg-gray-50 rounded-lg">
                <div><strong>Student Email:</strong> {selectedSubmission.studentEmail}</div>
                <div><strong>Assignment Title:</strong> {selectedSubmission.title}</div>
                <div><strong>AI Mark:</strong> {selectedSubmission.aiMark || '-'}</div>
                <div><strong>Submission Status:</strong> {selectedSubmission.status}</div>
              </div>

              {/* View Files */}
              {(selectedSubmission.files?.length > 0 || selectedSubmission.images?.length > 0) && (
                <div className="space-y-2">
                  <Label>Submitted Files</Label>
                  <div className="flex flex-wrap gap-2">
                    {selectedSubmission.files?.map((file: any, idx: number) => (
                      <Button
                        key={`file-${idx}`}
                        variant="outline"
                        size="sm"
                        onClick={() => handleFilePreview(file)}
                      >
                        {file.mimetype?.includes('pdf') ? (
                          <Eye className="w-4 h-4 mr-2" />
                        ) : (
                          <Download className="w-4 h-4 mr-2" />
                        )}
                        {file.originalName || file.name}
                      </Button>
                    ))}
                    {selectedSubmission.images?.map((image: any, idx: number) => (
                      <Button
                        key={`image-${idx}`}
                        variant="outline"
                        size="sm"
                        onClick={() => handleFilePreview(image)}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        {image.originalName || image.name}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Grading Form */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="staffMark">Staff Mark (0-10)</Label>
                  <Input
                    id="staffMark"
                    type="number"
                    min="0"
                    max="10"
                    value={staffMark}
                    onChange={(e) => setStaffMark(e.target.value)}
                    placeholder="Enter mark out of 10"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="remark">Remark</Label>
                  <Textarea
                    id="remark"
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    placeholder="Add your remarks here..."
                    className="min-h-[100px]"
                  />
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setSelectedSubmission(null);
                    setStaffMark('');
                    setRemark('');
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    if (!staffMark) {
                      toast.error('Please enter a mark');
                      return;
                    }
                    handleGradeSubmission(
                      selectedSubmission._id,
                      Number(staffMark),
                      remark
                    );
                  }}
                >
                  Submit Grade
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* File Preview Modal */}
      {showPreview && previewFile && (
        <div className="fixed inset-0 flex items-center justify-center z-[100]">
          <div 
            className="absolute inset-0 bg-black bg-opacity-50" 
            onClick={() => {
              setShowPreview(false);
              setImageDimensions(null);
            }} 
          />
          <div className="relative bg-white rounded-lg p-4 m-4 z-[101]">
            <div className="flex justify-between items-center mb-2">
              <span className="font-medium">{previewFile.name}</span>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => {
                  setShowPreview(false);
                  setImageDimensions(null);
                }}
              >
                <X className="w-5 h-5" />
              </Button>
            </div>
            <div className="relative">
              <img 
                src={previewFile.url} 
                alt="Preview" 
                className="rounded mx-auto max-h-[70vh] max-w-[90vw] object-contain"
                onLoad={(e) => {
                  const img = e.target as HTMLImageElement;
                  const maxWidth = Math.min(window.innerWidth - 64, img.naturalWidth);
                  const maxHeight = Math.min(window.innerHeight - 128, img.naturalHeight);
                  
                  const scaleRatio = Math.min(
                    maxWidth / img.naturalWidth,
                    maxHeight / img.naturalHeight,
                    1
                  );
                  
                  setImageDimensions({
                    width: Math.round(img.naturalWidth * scaleRatio),
                    height: Math.round(img.naturalHeight * scaleRatio)
                  });
                  setIsImageLoading(false);
                }}
                onError={() => {
                  toast.error('Failed to load image');
                  setShowPreview(false);
                  setImageDimensions(null);
                }}
                style={{
                  opacity: isImageLoading ? 0 : 1,
                  transition: 'opacity 0.2s ease-in-out'
                }}
              />
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default StudentSubmissionsView;