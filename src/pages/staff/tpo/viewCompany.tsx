import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Home, FileText, Book, Settings, Edit, Trash2 } from 'lucide-react';
import { SidebarItem } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const ViewCompany: React.FC = () => {
  const [userEmail, setUserEmail] = useState('');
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
  
  const handleEdit = () => {
    toast.info('Edit mode enabled');
  };
  
  const handleDelete = () => {
    toast.success('Company removed successfully');
  };
  
  return (
    <DashboardLayout 
      userType="Staff"
      userEmail={userEmail}
    >
      <div className="p-6">
        <h1 className="text-3xl font-bold mb-6">Company History</h1>
        
        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Company Visits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="border p-4 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold">Acrylic Tech Solutions</h3>
                      <p className="text-sm text-gray-500">Visit Date: May 15, 2025</p>
                      <p className="mt-2">Looking for Java developers and full-stack engineers.</p>
                      <p className="mt-1"><strong>Positions:</strong> Software Engineer, Web Developer</p>
                      <p><strong>Package:</strong> $80,000 - $100,000</p>
                      <p className="mt-2 text-sm"><strong>Applications:</strong> 25 students have applied</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button onClick={handleEdit} variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button onClick={handleDelete} variant="outline" size="sm" className="text-red-600 hover:bg-red-50">
                        <Trash2 className="h-4 w-4 mr-1" />
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="border p-4 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold">Global Systems Inc.</h3>
                      <p className="text-sm text-gray-500">Visit Date: May 20, 2025</p>
                      <p className="mt-2">Recruiting for database administrators and system analysts.</p>
                      <p className="mt-1"><strong>Positions:</strong> Database Admin, System Analyst</p>
                      <p><strong>Package:</strong> $75,000 - $95,000</p>
                      <p className="mt-2 text-sm"><strong>Applications:</strong> 18 students have applied</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button onClick={handleEdit} variant="outline" size="sm">
                        <Edit className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button onClick={handleDelete} variant="outline" size="sm" className="text-red-600 hover:bg-red-50">
                        <Trash2 className="h-4 w-4 mr-1" />
                        Remove
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Past Company Visits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="border p-4 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold">TechNova Solutions</h3>
                      <p className="text-sm text-gray-500">Visit Date: April 10, 2025</p>
                      <p className="mt-2">Recruited for AI and ML positions.</p>
                      <p className="mt-1"><strong>Positions:</strong> ML Engineer, AI Developer</p>
                      <p><strong>Package:</strong> $90,000 - $110,000</p>
                      <p className="mt-2 text-sm"><strong>Outcome:</strong> 5 students selected out of 30 applications</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </div>
                  </div>
                </div>
                
                <div className="border p-4 rounded-lg">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-lg font-bold">DataSphere Analytics</h3>
                      <p className="text-sm text-gray-500">Visit Date: March 25, 2025</p>
                      <p className="mt-2">Recruited for data analyst and visualization roles.</p>
                      <p className="mt-1"><strong>Positions:</strong> Data Analyst, Visualization Specialist</p>
                      <p><strong>Package:</strong> $70,000 - $85,000</p>
                      <p className="mt-2 text-sm"><strong>Outcome:</strong> 8 students selected out of 22 applications</p>
                    </div>
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ViewCompany;
