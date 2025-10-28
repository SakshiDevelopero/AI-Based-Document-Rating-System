import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Home, FileText, Book, Settings, Download, CheckCircle, XCircle, Users, BookOpen } from 'lucide-react';
import { SidebarItem } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const StaffViewPractical: React.FC = () => {
  const [userEmail, setUserEmail] = useState('');
  const [selectedPractical, setSelectedPractical] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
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
  
  const handleApprove = (studentName: string) => {
    toast.success(`Practical submission for ${studentName} graded successfully!`);
  };
  
  const handleReject = (studentName: string) => {
    toast.error(`Practical submission for ${studentName} rejected!`);
  };

  const handleDownload = (fileName: string) => {
    toast.success(`Downloading ${fileName}...`);
  };
  
  return (
    <DashboardLayout 
      userType="Staff"
      userEmail={userEmail}
    >
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Practical Assessment Management</h1>
        
        <Tabs defaultValue="student-submissions" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="student-submissions" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Student Submissions
            </TabsTrigger>
            <TabsTrigger value="staff-practicals" className="flex items-center gap-2">
              <BookOpen className="h-4 w-4" />
              Staff Practicals
            </TabsTrigger>
          </TabsList>

          <TabsContent value="student-submissions">
            <div className="mb-6 flex flex-wrap gap-4 items-end">
              <div className="flex-1 min-w-[200px]">
                <Label htmlFor="search">Search Submissions</Label>
                <Input
                  id="search"
                  placeholder="Search by student name or practical title..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="w-[200px]">
                <Label htmlFor="practical-type">Filter by Type</Label>
                <Select value={selectedPractical} onValueChange={setSelectedPractical}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Practicals" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Practicals</SelectItem>
                    <SelectItem value="java">Java Programming</SelectItem>
                    <SelectItem value="database">Database</SelectItem>
                    <SelectItem value="web">Web Development</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Student Submissions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center text-gray-500 py-8">
                    No student submissions found
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="staff-practicals">
            <div className="mb-6 flex flex-wrap gap-4 items-end">
              <div className="flex-1 min-w-[200px]">
                <Label htmlFor="staff-search">Search Practicals</Label>
                <Input
                  id="staff-search"
                  placeholder="Search by practical title or description..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <div className="w-[200px]">
                <Label htmlFor="staff-practical-type">Filter by Type</Label>
                <Select value={selectedPractical} onValueChange={setSelectedPractical}>
                  <SelectTrigger>
                    <SelectValue placeholder="All Practicals" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Practicals</SelectItem>
                    <SelectItem value="java">Java Programming</SelectItem>
                    <SelectItem value="database">Database</SelectItem>
                    <SelectItem value="web">Web Development</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Published Practicals</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center text-gray-500 py-8">
                    No practicals published yet
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default StaffViewPractical;
