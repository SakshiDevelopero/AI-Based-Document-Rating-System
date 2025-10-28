import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Home, FileText, Book, Upload, Eye, X as XIcon } from 'lucide-react';
import { SidebarItem } from '@/types';

// Mock subjects
const subjects = [
  'pending',
 
];

const UploadPractical: React.FC = () => {
  const [userEmail, setUserEmail] = useState('');
  const [title, setTitle] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [images, setImages] = useState<File[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [showAIPopup, setShowAIPopup] = useState(false);
  const [aiFile, setAIFile] = useState<File | null>(null);
  const [aiChecking, setAIChecking] = useState(false);
  const [aiScore, setAIScore] = useState<number | null>(null);
  const [jobdesc, setJobdesc] = useState('');
  const [detail, setDetail] = useState('');
  const [conclusion, setConclusion] = useState('');
  const [assignmentTitles, setAssignmentTitles] = useState<string[]>([]);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [previewType, setPreviewType] = useState<'image' | 'file' | null>(null);
  const [previewText, setPreviewText] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is logged in and is a student
    const storedUserType = localStorage.getItem('userType');
    const storedUserEmail = localStorage.getItem('userEmail');

    if (!storedUserType || storedUserType !== 'student') {
      navigate('/login');
      return;
    }

    setUserEmail(storedUserEmail || '');
    // Load assignment titles from staffAssignments
    const staffAssignments = JSON.parse(localStorage.getItem('staffPractical') || '[]');
    setAssignmentTitles(staffAssignments.map((a: any) => a.title));
  }, [navigate]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // No required fields for submit
    // Save submission to localStorage for staff to see
    const staffAssignments = JSON.parse(localStorage.getItem('staffPractical') || '[]');
    const assignment = staffAssignments.find((a: any) => a.title === title);
    const assignmentId = assignment ? assignment.id : Date.now();
    // Check for draft aiMark
    const studentDrafts = JSON.parse(localStorage.getItem('studentDrafts') || '[]');
    const draft = studentDrafts.find((d: any) => d.assignmentId === assignmentId && d.userEmail === userEmail);
    const aiMark = draft && draft.aiMark !== undefined ? draft.aiMark : (aiScore !== null ? aiScore : undefined);
    const studentSubmissions = JSON.parse(localStorage.getItem('studentSubmissions') || '[]');
    // Remove any previous submission for this assignment and user
    const updatedSubmissions = studentSubmissions.filter((s: any) => !(s.assignmentId === assignmentId && s.userEmail === userEmail));
    updatedSubmissions.push({
      assignmentId,
      title,
      userEmail,
      aiMark,
      status: 'Submitted',
      submittedAt: new Date().toISOString(),
      staffMark: undefined,
      remark: undefined,
      rating: undefined,
      images,
      files,
      jobdesc,
      detail,
      conclusion,
    });
    localStorage.setItem('studentSubmissions', JSON.stringify(updatedSubmissions));
    toast.success('Practical uploaded successfully');
    setTitle('');
    setFile(null);
  };

  const handleSaveDraft = (e: React.FormEvent) => {
    e.preventDefault();
    // No required fields for draft
    // Find assignmentId from staffAssignments
    const staffAssignments = JSON.parse(localStorage.getItem('staffPractical') || '[]');
    const assignment = staffAssignments.find((a: any) => a.title === title);
    const assignmentId = assignment ? assignment.id : Date.now();
    // Save draft, including aiScore if present
    const studentDrafts = JSON.parse(localStorage.getItem('studentDrafts') || '[]');
    const newDraft = {
      assignmentId,
      title,
      file,
      userEmail,
      savedAt: new Date().toISOString(),
      jobdesc,
      detail,
      conclusion,
      aiMark: aiScore !== null ? aiScore : undefined,
      images,
      files,
    };
    // Remove any previous draft for this assignment and user
    const updatedDrafts = studentDrafts.filter((d: any) => !(d.assignmentId === assignmentId && d.userEmail === userEmail));
    updatedDrafts.push(newDraft);
    localStorage.setItem('studentDrafts', JSON.stringify(updatedDrafts));
    toast.success('Draft saved successfully');
  };

  return (
    <DashboardLayout
      userType="Student"
      userEmail={userEmail}
    >
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Upload Practical</h1>

        <Card>
          <CardHeader>
            <CardTitle>Submit New Practical</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Select value={title} onValueChange={setTitle} required>
                    <SelectTrigger id="title">
                      <SelectValue placeholder="Select assignment title" />
                    </SelectTrigger>
                    <SelectContent>
                      {assignmentTitles.map((t) => (
                        <SelectItem key={t} value={t}>{t}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="jobdesc">Job Description</Label>
                  <Input id="jobdesc" value={jobdesc} onChange={e => setJobdesc(e.target.value)} placeholder="Enter Practical description" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="detail">Detail</Label>
                  <Input id="detail" value={detail} onChange={e => setDetail(e.target.value)} placeholder="Enter detail" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="conclusion">Conclusion</Label>
                  <Input id="conclusion" value={conclusion} onChange={e => setConclusion(e.target.value)} placeholder="Enter conclusion" />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border rounded-md p-4 bg-gray-50">
                  <Label>Upload Images</Label>
                  <Input type="file" accept="image/*" multiple onChange={e => {
                    if (e.target.files) setImages(prev => [...prev, ...Array.from(e.target.files)]);
                  }} />
                  <div className="text-xs text-gray-500 mt-1">You can upload multiple images.</div>
                  {images.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {images.map((file, idx) => (
                        <span key={idx} className="inline-flex items-center bg-blue-100 text-blue-800 rounded px-2 py-1 text-xs">
                          {file.name}
                          <button type="button" className="ml-1 text-blue-800 hover:text-red-600" onClick={() => setImages(prev => prev.filter((_, i) => i !== idx))}>
                            X
                          </button>
                          <button type="button" className="ml-1 text-blue-800 hover:text-blue-600" onClick={() => { setPreviewFile(file); setPreviewType('image'); }}>
                            <Eye className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="border rounded-md p-4 bg-gray-50">
                  <Label>Upload Files (doc/pdf)</Label>
                  <Input type="file" accept=".pdf,.doc,.docx,.txt" multiple onChange={e => {
                    if (e.target.files) setFiles(prev => [...prev, ...Array.from(e.target.files)]);
                  }} />
                  <div className="text-xs text-gray-500 mt-1">You can upload multiple files (doc/pdf).</div>
                  {files.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {files.map((file, idx) => (
                        <span key={idx} className="inline-flex items-center bg-green-100 text-green-800 rounded px-2 py-1 text-xs">
                          {file.name}
                          <button type="button" className="ml-1 text-green-800 hover:text-red-600" onClick={() => setFiles(prev => prev.filter((_, i) => i !== idx))}>
                            X
                          </button>
                          <button type="button" className="ml-1 text-green-800 hover:text-green-600" onClick={async () => {
                            setPreviewFile(file);
                            if (file.type === 'application/pdf') {
                              setPreviewType('file');
                              setPreviewText(null);
                            } else if (file.type === 'text/plain') {
                              setPreviewType('file');
                              const text = await file.text();
                              setPreviewText(text);
                            } else {
                              setPreviewType('file');
                              setPreviewText(null);
                            }
                          }}>
                            <Eye className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* AI Check Option */}
              <div className="flex flex-col items-center gap-2 mt-4">
                <span className="text-sm text-gray-600">Check your file or image with AI before submitting:</span>
                <Button type="button" variant="outline" className="theme-button" onClick={() => setShowAIPopup(true)}>
                  Check result with AI
                </Button>
              </div>

              <Button type="submit" className="w-full save-btn">
                <Upload className="h-4 w-4 mr-2" />
                Upload Practical
              </Button>
              <Button type="button" className="w-full mt-2 close-btn" onClick={handleSaveDraft}>
                Save as Draft
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      {/* AI Check Popup */}
      {showAIPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-md relative">
            <button className="absolute top-2 right-2" onClick={() => { setShowAIPopup(false); setAIFile(null); setAIScore(null); setAIChecking(false); }}>
              X
            </button>
            {!aiFile && (
              <div className="space-y-4">
                <h2 className="text-lg font-semibold">Upload file/image for AI check</h2>
                <Input type="file" accept=".pdf,.doc,.docx,.txt,image/*" onChange={e => {
                  if (e.target.files && e.target.files[0]) setAIFile(e.target.files[0]);
                }} />
              </div>
            )}
            {aiFile && !aiChecking && aiScore === null && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <span className="font-medium">File:</span> {aiFile.name}
                </div>
                <Button onClick={() => {
                  setAIChecking(true);
                  setTimeout(() => {
                    setAIScore(Math.floor(Math.random() * 11));
                    setAIChecking(false);
                  }, 2000);
                }} className="theme-button">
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
                  <Button onClick={() => {
                    if (aiFile) {
                      if (aiFile.type.startsWith('image/')) setImages(prev => [...prev, aiFile]);
                      else setFiles(prev => [...prev, aiFile]);
                    }
                    setShowAIPopup(false);
                    setAIFile(null);
                    //  AI check section
                    setAIScore(Math.floor(Math.random() * 5) + 5); // Generates 5-9
                    setAIChecking(false);
                  }} className="save-btn">
                    Save
                  </Button>
                  <Button variant="outline" onClick={() => { setShowAIPopup(false); setAIFile(null); setAIScore(null); setAIChecking(false); }} className="close-btn">
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Inline image preview */}
      {previewFile && previewType === 'image' && (
        <div className="mt-4 p-4 rounded-lg border bg-[hsl(var(--theme-lightest))] flex flex-col items-center">
          <button className="self-end mb-2 text-red-500" onClick={() => setPreviewFile(null)}><XIcon className="w-5 h-5" /></button>
          <img src={URL.createObjectURL(previewFile)} alt="Preview" className="max-w-md max-h-[60vh] rounded shadow" />
        </div>
      )}

      {/* Inline file preview */}
      {previewFile && previewType === 'file' && (
        <div className="mt-4 p-4 rounded-lg border bg-[hsl(var(--theme-lightest))] flex flex-col items-center">
          <button className="self-end mb-2 text-red-500" onClick={() => { setPreviewFile(null); setPreviewText(null); }}><XIcon className="w-5 h-5" /></button>
          {previewFile.type === 'application/pdf' ? (
            <iframe src={URL.createObjectURL(previewFile)} title={previewFile.name} className="w-full max-w-2xl h-[60vh] rounded shadow" />
          ) : previewFile.type === 'text/plain' && previewText ? (
            <pre className="w-full max-w-2xl h-[60vh] rounded shadow bg-white p-4 overflow-auto">{previewText}</pre>
          ) : (
            <a href={URL.createObjectURL(previewFile)} download={previewFile.name} className="text-blue-600 underline mt-2">Download &amp; View {previewFile.name}</a>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default UploadPractical;
