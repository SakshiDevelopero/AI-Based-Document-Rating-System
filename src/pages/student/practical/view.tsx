import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Home, FileText, Book, X, Eye, Upload as UploadIcon, File as FileIcon, Image as ImageIcon } from 'lucide-react';
import { SidebarItem } from '@/types';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ChartContainer } from '@/components/ui/chart';
import { BarChart, Bar, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const ViewPractical: React.FC = () => {
  const [userEmail, setUserEmail] = useState('');
  const [practicals, setPracticals] = useState<any[]>([]);
  const [drafts, setDrafts] = useState<any[]>([]);
  const [viewPractical, setViewPractical] = useState<any | null>(null);
  const [viewFile, setViewFile] = useState<File | null>(null);
  const [viewImage, setViewImage] = useState<File | null>(null);
  const [studentSubmissions, setStudentSubmissions] = useState<any[]>([]);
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
    // Load practicals from localStorage
    const staffPracticals = JSON.parse(localStorage.getItem('staffPracticals') || '[]');
    setPracticals(staffPracticals);
    // Load drafts for this student
    const studentDrafts = JSON.parse(localStorage.getItem('studentDrafts') || '[]');
    setDrafts(studentDrafts.filter((d: any) => d.userEmail === storedUserEmail));
    // Load submissions for this student
    const allSubmissions = JSON.parse(localStorage.getItem('studentSubmissions') || '[]');
    setStudentSubmissions(allSubmissions.filter((s: any) => s.userEmail === storedUserEmail));
  }, [navigate]);

  const hasDraft = (practicalId: number) => drafts.some(d => d.practicalId === practicalId);
  const getSubmission = (practicalId: number) => studentSubmissions.find(s => s.practicalId === practicalId);

  const handleDraftClick = (draft: any) => {
    // Save the draft data to be loaded in upload page
    localStorage.setItem('currentDraft', JSON.stringify(draft));
    navigate('/student/practical/upload');
  };

  return (
    <DashboardLayout 
      userType="Student"
      userEmail={userEmail}
    >
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">View Practicals</h1>
        <Tabs defaultValue="practicals" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 mb-4">
            <TabsTrigger value="practicals">View Practical</TabsTrigger>
            <TabsTrigger value="results">View Result</TabsTrigger>
          </TabsList>
          <TabsContent value="practicals">
            <Card>
              <CardHeader>
                <CardTitle>Your Practicals</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Deadline</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {practicals.map(practical => {
                      const submission = getSubmission(practical.id);
                      // If submission exists and is completed, do not show in practical table
                      if (submission && submission.status === 'Completed') return null;
                      return (
                        <TableRow key={practical.id}>
                          <TableCell>{practical.title}</TableCell>
                          <TableCell>{practical.date ? `${practical.date} ${practical.time || ''} ${practical.ampm || ''}` : '-'}</TableCell>
                          <TableCell>
                            {submission ? (
                              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">Submitted</span>
                            ) : (
                              practical.status || 'Pending'
                            )}
                          </TableCell>
                          <TableCell className="flex gap-2">
                            <Button size="sm" variant="outline" onClick={() => setViewPractical(practical)}><Eye className="w-4 h-4" /> View</Button>
                            {!submission && (
                              <Button size="sm" onClick={() => navigate('/student/practical/upload')}><UploadIcon className="w-4 h-4" /> Submit</Button>
                            )}
                            {!submission && hasDraft(practical.id) && (
                              <Button 
                                size="sm" 
                                variant="secondary"
                                onClick={() => handleDraftClick(drafts.find(d => d.practicalId === practical.id))}
                              >
                                <FileText className="w-4 h-4" /> Draft
                              </Button>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
            {/* View Practical Popup */}
            {viewPractical && (
              <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
                <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-lg relative">
                  <button className="absolute top-2 right-2" onClick={() => setViewPractical(null)}><X className="w-5 h-5" /></button>
                  <div className="space-y-2">
                    <h2 className="text-xl font-bold mb-2">{viewPractical.title}</h2>
                    <div className="grid grid-cols-1 gap-2">
                      <div><b>Job Description:</b> {viewPractical.jobdesc}</div>
                      <div><b>Detail:</b> {viewPractical.detail}</div>
                      <div><b>Conclusion:</b> {viewPractical.conclusion}</div>
                      <div><b>Deadline:</b> {viewPractical.date ? `${viewPractical.date} ${viewPractical.time || ''} ${viewPractical.ampm || ''}` : '-'}</div>
                      <div><b>Status:</b> {viewPractical.status || 'Pending'}</div>
                    </div>
                    <div className="mb-2">
                      <b>Images:</b>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {(viewPractical.images || []).map((file: File, idx: number) => (
                          <Button key={idx} size="icon" variant="ghost" onClick={() => setViewImage(file)}><ImageIcon className="w-5 h-5" /></Button>
                        ))}
                      </div>
                    </div>
                    <div className="mb-2">
                      <b>Files:</b>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {(viewPractical.files || []).map((file: File, idx: number) => (
                          <Button key={idx} size="icon" variant="ghost" onClick={() => setViewFile(file)}><FileIcon className="w-5 h-5" /></Button>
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
                  <img src={URL.createObjectURL(viewImage)} alt="Preview" className="max-w-md max-h-[60vh]" />
                </div>
              </div>
            )}
            {/* File Preview Popup */}
            {viewFile && (
              <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-60 z-50">
                <div className="bg-white rounded-lg shadow-lg p-4 relative">
                  <button className="absolute top-2 right-2" onClick={() => setViewFile(null)}><X className="w-5 h-5" /></button>
                  <div className="flex flex-col items-center">
                    <FileIcon className="w-12 h-12 mb-2 text-gray-500" />
                    <span className="mb-2">{viewFile.name}</span>
                    <a href={URL.createObjectURL(viewFile)} target="_blank" rel="noopener noreferrer" className="text-blue-600 underline">Open File</a>
                  </div>
                </div>
              </div>
            )}
          </TabsContent>
          <TabsContent value="results">
            <Card>
              <CardHeader>
                <CardTitle>Practical Results</CardTitle>
              </CardHeader>
              <CardContent>
                {/* Bar Graph for AI and Staff Marks */}
                <div className="mb-6">
                  <ResponsiveContainer width="100%" height={250}>
                    <BarChart data={studentSubmissions.filter(sub => sub.status === 'Completed').map(sub => ({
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
                    {studentSubmissions.filter(sub => sub.status === 'Completed').map(sub => (
                      <TableRow key={sub.practicalId}>
                        <TableCell>{sub.title}</TableCell>
                        <TableCell>{sub.aiMark !== undefined ? `${sub.aiMark}/10` : '-'}</TableCell>
                        <TableCell>{sub.staffMark !== undefined ? `${sub.staffMark}/10` : '-'}</TableCell>
                        <TableCell>{sub.remark || '-'}</TableCell>
                        <TableCell>{sub.rating !== undefined ? sub.rating : '-'}</TableCell>
                        <TableCell>
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">Completed</span>
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline" onClick={() => setViewPractical(sub)}><Eye className="w-4 h-4" /> View</Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default ViewPractical;
