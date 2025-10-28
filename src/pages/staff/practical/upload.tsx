import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Home, FileText, Book, Settings, Upload, Calendar, Clock, X as XIcon, Eye } from 'lucide-react';
import { SidebarItem } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import dayjs from 'dayjs';

const StaffUploadPractical: React.FC = () => {
  const [userEmail, setUserEmail] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [ampm, setAmpm] = useState('AM');
  const [images, setImages] = useState<File[]>([]);
  const [files, setFiles] = useState<File[]>([]);
  const [answerTitle, setAnswerTitle] = useState('');
  const [answerDesc, setAnswerDesc] = useState('');
  const [answerDetail, setAnswerDetail] = useState('');
  const [answerConclusion, setAnswerConclusion] = useState('');
  const [answerImages, setAnswerImages] = useState<File[]>([]);
  const [answerFiles, setAnswerFiles] = useState<File[]>([]);
  const [previewFile, setPreviewFile] = useState<File | null>(null);
  const [previewType, setPreviewType] = useState<'image' | 'file' | null>(null);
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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setImages(prev => [...prev, ...Array.from(e.target.files)]);
    }
  };
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files)]);
    }
  };
  const handleAnswerImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAnswerImages(prev => [...prev, ...Array.from(e.target.files)]);
    }
  };
  const handleAnswerFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setAnswerFiles(prev => [...prev, ...Array.from(e.target.files)]);
    }
  };

  const handleRemoveFile = (idx: number) => {
    setFiles(prev => prev.filter((_, i) => i !== idx));
  };
  const handleRemoveImage = (idx: number) => {
    setImages(prev => prev.filter((_, i) => i !== idx));
  };
  const handleRemoveAnswerFile = (idx: number) => {
    setAnswerFiles(prev => prev.filter((_, i) => i !== idx));
  };
  const handleRemoveAnswerImage = (idx: number) => {
    setAnswerImages(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Gather practical data
    const practical = {
      id: Date.now(),
      title: (document.getElementById('title') as HTMLInputElement)?.value || '',
      jobdesc: (document.getElementById('jobdesc') as HTMLInputElement)?.value || '',
      detail: (document.getElementById('detail') as HTMLInputElement)?.value || '',
      conclusion: (document.getElementById('conclusion') as HTMLInputElement)?.value || '',
      date,
      time,
      ampm,
      images,
      files,
      answerSheet: answerTitle || answerDesc || answerDetail || answerConclusion || answerImages.length || answerFiles.length ? {
        title: answerTitle,
        jobdesc: answerDesc,
        detail: answerDetail,
        conclusion: answerConclusion,
        images: answerImages,
        files: answerFiles
      } : null,
      status: 'Pending',
      uploadDate: new Date().toISOString()
    };
    // Save to localStorage
    const prev = JSON.parse(localStorage.getItem('staffPracticals') || '[]');
    localStorage.setItem('staffPracticals', JSON.stringify([...prev, practical]));
    toast.success('Practical created and published successfully!');
    // Clear form
    setDate('');
    setTime('');
    setAmpm('AM');
    setImages([]);
    setFiles([]);
    setAnswerTitle('');
    setAnswerDesc('');
    setAnswerDetail('');
    setAnswerConclusion('');
    setAnswerImages([]);
    setAnswerFiles([]);
    (document.getElementById('title') as HTMLInputElement).value = '';
    (document.getElementById('jobdesc') as HTMLInputElement).value = '';
    (document.getElementById('detail') as HTMLInputElement).value = '';
    (document.getElementById('conclusion') as HTMLInputElement).value = '';
  };
  const handleAnswerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Answer sheet saved!');
  };

  // Only allow upcoming dates
  const today = dayjs().format('YYYY-MM-DD');

  return (
    <DashboardLayout 
      userType="Staff"
      userEmail={userEmail}
    >
      <div className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold">Create Practical</h1>
          <Button variant="destructive" onClick={() => {
            localStorage.removeItem('staffPracticals');
            localStorage.removeItem('studentSubmissions');
            toast.success('Practicals and submissions cleared!');
          }}>Clear Practicals</Button>
        </div>
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Upload New Practical</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" placeholder="Enter practical title" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="jobdesc">Job Description</Label>
                  <Input id="jobdesc" placeholder="Enter job description" required />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="detail">Detail</Label>
                  <Input id="detail" placeholder="Enter detail" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="conclusion">Conclusion</Label>
                  <Input id="conclusion" placeholder="Enter conclusion" required />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" type="date" min={today} value={date} onChange={e => setDate(e.target.value)} required className="w-36" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="time">Time</Label>
                  <Input id="time" type="time" value={time} onChange={e => setTime(e.target.value)} required className="w-28" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="ampm">AM/PM</Label>
                  <select value={ampm} onChange={e => setAmpm(e.target.value)} className="border rounded px-2 py-1">
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border rounded-md p-4 bg-gray-50">
                  <Label>Upload Images</Label>
                  <Input type="file" accept="image/*" multiple onChange={handleImageUpload} />
                  <div className="text-xs text-gray-500 mt-1">You can upload multiple images.</div>
                  {images.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {images.map((file, idx) => (
                        <span key={idx} className="inline-flex items-center bg-blue-100 text-blue-800 rounded px-2 py-1 text-xs">
                          {file.name}
                          <button type="button" className="ml-1 text-blue-800 hover:text-red-600" onClick={() => handleRemoveImage(idx)}>
                            <XIcon className="w-3 h-3" />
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
                  <Input type="file" accept=".pdf,.doc,.docx,.txt" multiple onChange={handleFileUpload} />
                  <div className="text-xs text-gray-500 mt-1">You can upload multiple files (doc/pdf).</div>
                  {files.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {files.map((file, idx) => (
                        <span key={idx} className="inline-flex items-center bg-green-100 text-green-800 rounded px-2 py-1 text-xs">
                          {file.name}
                          <button type="button" className="ml-1 text-green-800 hover:text-red-600" onClick={() => handleRemoveFile(idx)}>
                            <XIcon className="w-3 h-3" />
                          </button>
                          {file.type === 'application/pdf' && (
                            <button type="button" className="ml-1 text-green-800 hover:text-green-600" onClick={() => { setPreviewFile(file); setPreviewType('file'); }}>
                              <Eye className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit">
                  <Upload className="mr-2 h-4 w-4" />
                  Send
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        {/* Optional Answer Sheet Form */}
        <Card>
          <CardHeader>
            <CardTitle>Upload Answer Sheet (Optional)</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleAnswerSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="answer-title">Title</Label>
                  <Input id="answer-title" placeholder="Enter answer sheet title" value={answerTitle} onChange={e => setAnswerTitle(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="answer-desc">Job Description</Label>
                  <Input id="answer-desc" placeholder="Enter job description" value={answerDesc} onChange={e => setAnswerDesc(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="answer-detail">Detail</Label>
                  <Input id="answer-detail" placeholder="Enter detail" value={answerDetail} onChange={e => setAnswerDetail(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="answer-conclusion">Conclusion</Label>
                  <Input id="answer-conclusion" placeholder="Enter conclusion" value={answerConclusion} onChange={e => setAnswerConclusion(e.target.value)} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="border rounded-md p-4 bg-gray-50">
                  <Label>Upload Images</Label>
                  <Input type="file" accept="image/*" multiple onChange={handleAnswerImageUpload} />
                  <div className="text-xs text-gray-500 mt-1">You can upload multiple images.</div>
                  {answerImages.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {answerImages.map((file, idx) => (
                        <span key={idx} className="inline-flex items-center bg-blue-100 text-blue-800 rounded px-2 py-1 text-xs">
                          {file.name}
                          <button type="button" className="ml-1 text-blue-800 hover:text-red-600" onClick={() => handleRemoveAnswerImage(idx)}>
                            <XIcon className="w-3 h-3" />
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
                  <Input type="file" accept=".pdf,.doc,.docx,.txt" multiple onChange={handleAnswerFileUpload} />
                  <div className="text-xs text-gray-500 mt-1">You can upload multiple files (doc/pdf).</div>
                  {answerFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2 mt-2">
                      {answerFiles.map((file, idx) => (
                        <span key={idx} className="inline-flex items-center bg-green-100 text-green-800 rounded px-2 py-1 text-xs">
                          {file.name}
                          <button type="button" className="ml-1 text-green-800 hover:text-red-600" onClick={() => handleRemoveAnswerFile(idx)}>
                            <XIcon className="w-3 h-3" />
                          </button>
                          {file.type === 'application/pdf' && (
                            <button type="button" className="ml-1 text-green-800 hover:text-green-600" onClick={() => { setPreviewFile(file); setPreviewType('file'); }}>
                              <Eye className="w-3 h-3" />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="flex justify-end">
                <Button type="submit" variant="outline">
                  Save
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
        {/* Preview Popups */}
        {previewFile && previewType === 'image' && (
          <div className="mt-4 p-4 rounded-lg border bg-[hsl(var(--theme-lightest))] flex flex-col items-center">
            <button className="self-end mb-2 text-red-500" onClick={() => setPreviewFile(null)}><XIcon className="w-5 h-5" /></button>
            <img src={URL.createObjectURL(previewFile)} alt="Preview" className="max-w-md max-h-[60vh] rounded shadow" />
          </div>
        )}
        {previewFile && previewType === 'file' && (
          <div className="mt-4 p-4 rounded-lg border bg-[hsl(var(--theme-lightest))] flex flex-col items-center">
            <button className="self-end mb-2 text-red-500" onClick={() => setPreviewFile(null)}><XIcon className="w-5 h-5" /></button>
            <iframe src={URL.createObjectURL(previewFile)} title={previewFile.name} className="w-full max-w-2xl h-[60vh] rounded shadow" />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
};

export default StaffUploadPractical;
