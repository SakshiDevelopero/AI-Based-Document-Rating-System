import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import axios from 'axios';
import { toast } from 'sonner';
import { Upload, Eye, X as XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_TOTAL_FILES = 5;
const ALLOWED_FILE_TYPES = {
  files: ['.pdf', '.doc', '.docx'],
  images: ['image/jpeg', 'image/png', 'image/gif']
};

const AI_MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB for AI checking
const AI_ALLOWED_FILE_TYPES = {
  files: ['.pdf', '.doc', '.docx', '.txt'],
  images: ['image/jpeg', 'image/png']
};

const UploadAssignment: React.FC = () => {
  const [searchParams] = useSearchParams();
  const assignmentId = searchParams.get('id');
  const [userEmail, setUserEmail] = useState('');
  const [title, setTitle] = useState('');
  const [jobdesc, setJobdesc] = useState('');
  const [detail, setDetail] = useState('');
  const [conclusion, setConclusion] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [images, setImages] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [previewType, setPreviewType] = useState<'image' | 'file' | null>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [showAIPopup, setShowAIPopup] = useState(false);
  const [aiFile, setAIFile] = useState<File | null>(null);
  const [aiChecking, setAIChecking] = useState(false);
  const [aiScore, setAIScore] = useState<number | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const init = async () => {
      const storedUserType = localStorage.getItem('userType');
      const storedUserEmail = localStorage.getItem('userEmail');
      const token = localStorage.getItem('token');

      if (!storedUserType || storedUserType !== 'student') {
        navigate('/login');
        return;
      }

      setUserEmail(storedUserEmail || '');

      try {
        // Fetch available assignments for the student
        const response = await axios.get('http://localhost:5000/api/assignments/student', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });

        if (response.data.success) {
          setAssignments(response.data.assignments);
        }

        // If assignmentId is provided, fetch its details
        if (assignmentId) {
          const assignmentResponse = await axios.get(`http://localhost:5000/api/assignments/${assignmentId}`, {
            headers: {
              'Authorization': `Bearer ${token}`
            }
          });

          if (assignmentResponse.data.success) {
            const assignment = assignmentResponse.data.assignment;
            setTitle(assignment.title || ''); // This will now be read-only
            setJobdesc(assignment.jobdesc || '');
            setDetail(assignment.detail || '');
            setConclusion(assignment.conclusion || '');
          }
        }
      } catch (error) {
        console.error('Error initializing:', error);
        toast.error('Failed to load assignment details');
      }
    };

    init();
  }, [navigate, assignmentId]);

  // Update the handleSubmit function
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Add AI Score validation
    if (aiScore === null) {
      toast.error('Please check your assignment with AI before submitting');
      setShowAIPopup(true);
      return;
    }

    if (!title) {
      toast.error('Please select an assignment title');
      return;
    }

    try {
      setLoading(true);
      const formData = new FormData();
      
      formData.append('title', title);
      formData.append('jobdesc', jobdesc);
      formData.append('detail', detail);
      formData.append('conclusion', conclusion);
      formData.append('aiMark', aiScore.toString()); // AI Score is now guaranteed to exist
      
      files.forEach(file => formData.append('files', file));
      images.forEach(image => formData.append('images', image));

      const token = localStorage.getItem('token');
      const response = await axios.post(
        `http://localhost:5000/api/submissions/${assignmentId}`,
        formData,
        {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        }
      );

      if (response.data.success) {
        toast.success('Assignment submitted successfully');
        navigate('/student/assignment/view');
      }
    } catch (error: any) {
      console.error('Submission error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit assignment');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'files' | 'images') => {
    const selectedFiles = Array.from(e.target.files || []);
    
    // Check total number of files
    if (type === 'files' && selectedFiles.length + files.length > MAX_TOTAL_FILES) {
      toast.error(`Maximum ${MAX_TOTAL_FILES} files allowed`);
      e.target.value = '';
      return;
    }
    
    if (type === 'images' && selectedFiles.length + images.length > MAX_TOTAL_FILES) {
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
      if (type === 'files') {
        const ext = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
        if (!ALLOWED_FILE_TYPES.files.includes(ext)) {
          toast.error(`${file.name} - Invalid file type. Allowed: PDF, DOC, DOCX`);
          return true;
        }
      } else {
        if (!ALLOWED_FILE_TYPES.images.includes(file.type)) {
          toast.error(`${file.name} - Invalid image type. Allowed: JPG, PNG, GIF`);
          return true;
        }
      }
      return false;
    });

    if (invalidFiles.length > 0) {
      e.target.value = '';
      return;
    }

    // Update state with valid files
    if (type === 'files') {
      setFiles(prev => [...prev, ...selectedFiles]);
    } else {
      setImages(prev => [...prev, ...selectedFiles]);
    }
  };

  const handleAIFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // Check file size
      if (file.size > AI_MAX_FILE_SIZE) {
        toast.error(`File size exceeds 5MB limit for AI checking`);
        e.target.value = '';
        return;
      }

      // Check file type
      const isImage = file.type.startsWith('image/');
      const ext = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
      
      if (isImage && !AI_ALLOWED_FILE_TYPES.images.includes(file.type)) {
        toast.error('Invalid image type. Allowed: JPG, PNG');
        e.target.value = '';
        return;
      }
      
      if (!isImage && !AI_ALLOWED_FILE_TYPES.files.includes(ext)) {
        toast.error('Invalid file type. Allowed: PDF, DOC, DOCX, TXT');
        e.target.value = '';
        return;
      }

      setAIFile(file);
    }
  };

  // Update the AI checking section in the popup
  const handleAICheck = () => {
    setAIChecking(true);
    // Simulate AI checking with minimum score of 1
    setTimeout(() => {
      // Generate random score between 1 and 10 (inclusive)
      const score = Math.max(1, Math.floor(Math.random() * 10) + 1);
      setAIScore(score);
      setAIChecking(false);
    }, 2000);
  };

  return (
    <DashboardLayout userType="Student" userEmail={userEmail}>
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Upload Assignment</h1>
        
        <Card>
          <CardHeader>
            <CardTitle>Submit Assignment</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Assignment Title</Label>
                  <Input 
                    id="title"
                    value={title}
                    readOnly
                    className="bg-gray-50 cursor-not-allowed"
                    placeholder="Assignment title will be displayed here"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="jobdesc">Job Description</Label>
                  <Input 
                    id="jobdesc"
                    value={jobdesc}
                    readOnly
                    className="bg-gray-50 cursor-not-allowed"
                    placeholder="Job description will be displayed here"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="detail">Detail</Label>
                  <Input 
                    id="detail"
                    value={detail}
                    readOnly
                    className="bg-gray-50 cursor-not-allowed"
                    placeholder="Detail will be displayed here"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="conclusion">Conclusion</Label>
                  <Input 
                    id="conclusion"
                    value={conclusion}
                    readOnly
                    className="bg-gray-50 cursor-not-allowed"
                    placeholder="Conclusion will be displayed here"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Upload Files</Label>
                  <Input 
                    type="file"
                    onChange={(e) => handleFileChange(e, 'files')}
                    multiple
                    accept=".pdf,.doc,.docx"
                  />
                  <p className="text-xs text-gray-500">
                    Max 5 files. Each file should be less than 10MB. Allowed: PDF, DOC, DOCX
                  </p>
                  {files.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {files.map((file, idx) => (
                        <div key={idx} className="flex items-center gap-2 bg-gray-100 px-2 py-1 rounded">
                          <span className="text-sm">{file.name}</span>
                          <button
                            type="button"
                            onClick={() => setFiles(prev => prev.filter((_, i) => i !== idx))}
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
                  <Label>Upload Images</Label>
                  <Input 
                    type="file"
                    onChange={(e) => handleFileChange(e, 'images')}
                    multiple
                    accept="image/*"
                  />
                  <p className="text-xs text-gray-500">
                    Max 5 images. Each image should be less than 10MB. Allowed: JPG, PNG, GIF
                  </p>
                  {images.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {images.map((image, idx) => (
                        <div key={idx} className="flex items-center gap-2 bg-gray-100 px-2 py-1 rounded">
                          <span className="text-sm">{image.name}</span>
                          <button
                            type="button"
                            onClick={() => setImages(prev => prev.filter((_, i) => i !== idx))}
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

              <div className="border-t pt-4 mt-4">
                <div className="flex flex-col items-center gap-2">
                  <span className="text-sm text-gray-600">
                    {aiScore === null ? (
                      <span className="text-red-500 font-medium">* AI check is required before submission</span>
                    ) : (
                      "Assignment checked with AI"
                    )}
                  </span>
                  <Button 
                    type="button" 
                    variant={aiScore === null ? "default" : "outline"}
                    onClick={() => setShowAIPopup(true)}
                  >
                    {aiScore === null ? 'Check with AI (Required)' : 'Check Again with AI'}
                  </Button>
                  {aiScore !== null && (
                    <div className="text-sm font-medium text-green-600">
                      AI Score: {aiScore}/10
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-4 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/student/assignment/view')}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={loading || aiScore === null}
                  className={aiScore === null ? "opacity-50" : ""}
                >
                  {loading ? 'Submitting...' : aiScore === null ? 'AI Check Required' : 'Submit Assignment'}
                </Button>
              </div>
            </form>

            {/* AI Check Popup */}
            {showAIPopup && (
              <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
                <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md relative">
                  <button 
                    className="absolute top-2 right-2" 
                    onClick={() => {
                      setShowAIPopup(false);
                      setAIFile(null);
                      setAIScore(null);
                      setAIChecking(false);
                    }}
                  >
                    <XIcon className="h-5 w-5" />
                  </button>

                  {!aiFile && (
                    <div className="space-y-4">
                      <h2 className="text-lg font-semibold">Upload file/image for AI check</h2>
                      <Input 
                        type="file" 
                        accept=".pdf,.doc,.docx,.txt,image/jpeg,image/png" 
                        onChange={handleAIFileChange}
                      />
                      <p className="text-xs text-gray-500">
                        Maximum file size: 5MB
                        <br />
                        Allowed files: PDF, DOC, DOCX, TXT
                        <br />
                        Allowed images: JPG, PNG
                      </p>
                    </div>
                  )}

                  {aiFile && !aiChecking && aiScore === null && (
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 p-2 bg-gray-50 rounded">
                        <span className="font-medium">Selected File:</span>
                        <span className="text-sm">{aiFile.name}</span>
                        <span className="text-xs text-gray-500">
                          ({(aiFile.size / (1024 * 1024)).toFixed(2)} MB)
                        </span>
                      </div>
                      <Button 
                        onClick={handleAICheck} 
                        className="w-full"
                      >
                        Start AI Check
                      </Button>
                    </div>
                  )}

                  {aiChecking && (
                    <div className="flex flex-col items-center gap-4">
                      <div className="loader border-4 border-blue-200 border-t-blue-600 rounded-full w-12 h-12 animate-spin"></div>
                      <span>AI is checking...</span>
                    </div>
                  )}

                  {aiScore !== null && !aiChecking && (
                    <div className="space-y-4 text-center">
                      <div className="text-2xl font-bold">Result: {aiScore} / 10</div>
                      <div className="flex justify-center gap-4">
                        <Button 
                          onClick={() => {
                            if (aiFile) {
                              if (aiFile.type.startsWith('image/')) {
                                setImages(prev => [...prev, aiFile]);
                              } else {
                                setFiles(prev => [...prev, aiFile]);
                              }
                            }
                            setShowAIPopup(false);
                            setAIFile(null);
                            toast.success('File added to submission');
                          }}
                        >
                          Use This File
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setShowAIPopup(false);
                            setAIFile(null);
                            setAIScore(null);
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default UploadAssignment;
