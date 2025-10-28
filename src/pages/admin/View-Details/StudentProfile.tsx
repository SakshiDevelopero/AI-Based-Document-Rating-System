import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import axios from 'axios';

const StudentProfile = () => {
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || '';
  const token = localStorage.getItem('token') || '';

  const [students, setStudents] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch students from database
  const fetchStudents = async () => {
    try {
      setLoading(true);
      // Set auth header
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };

      const response = await axios.get('http://localhost:5000/api/students', config);

      if (response.data.success) {
        // Sort students by existing display order to maintain sequence
        const sortedStudents = [...response.data.students].sort((a, b) =>
          (a.displayOrder || 0) - (b.displayOrder || 0)
        );

        // Map the database fields to the fields used in the UI and auto-assign display order where needed
        const formattedStudents = sortedStudents.map((student, index) => ({
          id: student._id,
          fullName: student.name,
          shortName: student.shortName || `${student.firstName?.charAt(0) || ''}${student.lastName?.charAt(0) || ''}`,
          printName: student.printName || student.name.toUpperCase(),
          grNumber: student.studentId,
          branch: student.branch,
          department: student.department,
          displayOrder: student.displayOrder || index + 1,
          description: student.description || `Student - ${student.branch || ''}`,
          status: student.status || 'inactive',
          email: student.email,
          phone: student.phone,
          gender: student.gender,
          semester: student.semester,
          year: student.year,
          cgpa: student.cgpa,
          password: 'password', // Default password
          originalData: student
        }));

        setStudents(formattedStudents);
      }
    } catch (err: any) {
      console.error('Error fetching students:', err);
      setError(err.response?.data?.message || 'Failed to load students');
      toast.error('Error loading students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, [token]);

  // Filter and sort students based on search term and status
  const filteredStudents = students
    .filter(student => {
      const matchesSearch = student.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.grNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All Status' || student.status === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)); // Maintain sort order

  // Add this function to handle student status change
  const handleStatusChange = async (studentId, newStatus) => {
    try {
      // Use specific endpoints for approve/reject to handle GR number logic
      const endpoint = newStatus === 'active' 
        ? `http://localhost:5000/api/admin/students/${studentId}/approve` 
        : `http://localhost:5000/api/admin/students/${studentId}/reject`;
      
      const response = await axios.put(
        endpoint,
        {},  // Empty payload since all logic is handled on the server
        {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        toast.success(`Student ${newStatus === 'active' ? 'approved' : 'rejected'} successfully`, {
          dismissible: true, // This adds a close button
        });
        
        // If approved, show the new GR number and inform about email notification
        if (newStatus === 'active' && response.data.student?.studentId) {
          toast.success(`GR Number assigned: ${response.data.student.studentId}`, {
            dismissible: true, // This adds a close button
          });
          
          toast.success("Student has been notified with their GR number, college email, and login credentials", {
            dismissible: true, // This adds a close button
            duration: Infinity, // This makes the toast stay until manually closed
          });
        }
        
        // Refresh the student list
        fetchStudents();
      } else {
        toast.error(`Failed to ${newStatus === 'active' ? 'approve' : 'reject'} student`, {
          dismissible: true, // This adds a close button
        });
      }
    } catch (error) {
      console.error(`Error ${newStatus === 'active' ? 'approving' : 'rejecting'} student:`, error);
      toast.error(error.response?.data?.message || `Failed to ${newStatus === 'active' ? 'approve' : 'reject'} student`);
    }
  };

  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <div >
        <div className="flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-[hsl(var(--theme-dark))]">Registered Students</h1>
              <p className="text-gray-500">View all registered students in the system</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search students..."
                  className="pl-10 pr-4 py-2 border rounded-md w-64"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              </div>
              <select
                className="border border-gray-300 rounded-md px-3 py-2"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option>All Status</option>
                <option>Active</option>
                <option>Inactive</option>
              </select>
              <Button
                className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white px-4 py-2 rounded flex items-center gap-2"
                onClick={() => window.location.href = "/admin/registration/studentregister"}
              >
                <span className="text-lg">+</span> Add Student
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[hsl(var(--theme-dark))]"></div>
            </div>
          ) : error ? (
            <div className="bg-red-50 p-4 rounded-md text-red-800 text-center">
              {error}
            </div>
          ) : (
            <div className="overflow-x-auto bg-white rounded-lg shadow">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Full Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Branch</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Semester</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Password</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                        No students found
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">{student.fullName}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{student.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{student.grNumber}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{student.branch}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{student.semester}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="font-mono bg-gray-100 px-2 py-1 rounded text-gray-700">password</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${student.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                            {student.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex space-x-2">
                            {student.status !== 'active' ? (
                              <Button 
                                onClick={() => handleStatusChange(student.id, 'active')}
                                className="bg-green-600 hover:bg-green-700 text-white text-xs px-3 py-1 rounded-md flex items-center gap-1 transition-all"
                                size="sm"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M20 6L9 17l-5-5"></path>
                                </svg>
                                Approve
                              </Button>
                            ) : (
                              <Button 
                                className="bg-gray-200 text-gray-400 text-xs px-3 py-1 rounded-md flex items-center gap-1 cursor-not-allowed"
                                disabled
                                size="sm"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <path d="M20 6L9 17l-5-5"></path>
                                </svg>
                                Approved
                              </Button>
                            )}
                            
                            {student.status !== 'inactive' ? (
                              <Button
                                onClick={() => handleStatusChange(student.id, 'inactive')}
                                className="bg-red-600 hover:bg-red-700 text-white text-xs px-3 py-1 rounded-md flex items-center gap-1 transition-all"
                                size="sm"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <line x1="18" y1="6" x2="6" y2="18"></line>
                                  <line x1="6" y1="6" x2="18" y2="18"></line>
                                </svg>
                                Reject
                              </Button>
                            ) : (
                              <Button
                                className="bg-gray-200 text-gray-400 text-xs px-3 py-1 rounded-md flex items-center gap-1 cursor-not-allowed"
                                disabled
                                size="sm"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                  <line x1="18" y1="6" x2="6" y2="18"></line>
                                  <line x1="6" y1="6" x2="18" y2="18"></line>
                                </svg>
                                Rejected
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default StudentProfile;