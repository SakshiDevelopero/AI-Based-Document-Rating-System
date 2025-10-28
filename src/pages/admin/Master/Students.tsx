import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Eye, Edit, Trash2, X, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
  
  // Add state for modals
  const [viewModalOpen, setViewModalOpen] = useState<boolean>(false);
  const [editModalOpen, setEditModalOpen] = useState<boolean>(false);
  const [selectedStudent, setSelectedStudent] = useState<any>(null);

  // Fetch students from database
  useEffect(() => {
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
            displayOrder: student.displayOrder || index + 1, // Auto-assign display order if not present
            description: student.description || `Student - ${student.branch || ''}`,
            status: student.status || 'active',
            // Additional fields for view/edit
            email: student.email,
            phone: student.phone,
            gender: student.gender,
            semester: student.semester,
            year: student.year,
            cgpa: student.cgpa,
            attendance: student.attendance,
            dateOfBirth: student.dateOfBirth,
            // Store the original object for reference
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
    
    fetchStudents();
  }, [token]);

  // Filter and sort students based on search term and status
  const filteredStudents = students
    .filter(student => {
      const matchesSearch = student.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        student.grNumber?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All Status' || student.status === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)); // Maintain sort order
  
  // Handler functions for buttons
  const handleView = (student: any) => {
    setSelectedStudent(student);
    setViewModalOpen(true);
  };
  
  const handleEdit = (student: any) => {
    setSelectedStudent({...student});
    setEditModalOpen(true);
  };
  
  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this student?')) {
      try {
        const config = {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        };
        
        await axios.delete(`http://localhost:5000/api/students/${id}`, config);
        
        // Remove from local state after successful deletion
        setStudents(students.filter(student => student.id !== id));
        toast.success('Student deleted successfully');
      } catch (err: any) {
        console.error('Error deleting student:', err);
        toast.error(err.response?.data?.message || 'Failed to delete student');
      }
    }
  };
  
  const handleSaveEdit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    
    if (!selectedStudent) return;
    
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };
      
      // Prepare the update data - only include fields that should be updated
      const updateData = {
        name: selectedStudent.fullName,
        shortName: selectedStudent.shortName,
        printName: selectedStudent.printName,
        branch: selectedStudent.branch,
        description: selectedStudent.description,
        displayOrder: parseInt(selectedStudent.displayOrder) || 1,
        status: selectedStudent.status
      };
      
      const response = await axios.put(
        `http://localhost:5000/api/students/${selectedStudent.id}`, 
        updateData, 
        config
      );
      
      if (response.data.success) {
        // Update local state with updated student
        const updatedStudents = students.map(student => 
          student.id === selectedStudent.id ? {
            ...student,
            ...updateData
          } : student
        );
        
        // Sort the students by displayOrder after updating
        const sortedStudents = [...updatedStudents].sort((a, b) => 
          (a.displayOrder || 0) - (b.displayOrder || 0)
        );
        
        setStudents(sortedStudents);
        setEditModalOpen(false);
        toast.success('Student information updated successfully');
      }
    } catch (err: any) {
      console.error('Error updating student:', err);
      toast.error(err.response?.data?.message || 'Failed to update student');
    }
  };
  
  // Handle changes in student object
  const handleStudentChange = (key: string, value: any) => {
    if (selectedStudent) {
      setSelectedStudent({
        ...selectedStudent,
        [key]: value
      });
    }
  };

  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <div >
        <div className="flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-[hsl(var(--theme-dark))]">Student Master</h1>
              <p className="text-gray-500">Manage student information</p>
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Short Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Print Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">GR Number</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Branch</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      <div className="flex items-center">
                        <span>Display Order</span>
                      </div>
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredStudents.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-6 py-4 text-center text-gray-500">
                        No students found
                      </td>
                    </tr>
                  ) : (
                    filteredStudents.map((student) => (
                      <tr key={student.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">{student.fullName}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{student.shortName}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{student.printName}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{student.grNumber}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{student.branch}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{student.displayOrder}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{student.description}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${student.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                            {student.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex gap-2">
                            <button 
                              className="border border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] rounded p-1 hover:bg-[hsl(var(--theme-lightest))]"
                              onClick={() => handleView(student)}
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button 
                              className="border border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] rounded p-1 hover:bg-[hsl(var(--theme-lightest))]"
                              onClick={() => handleEdit(student)}
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            {/* Delete button removed as requested */}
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
      
      {/* View Student Modal */}
      {viewModalOpen && selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Student Details</h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setViewModalOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <p><span className="font-semibold">Full Name:</span> {selectedStudent.fullName}</p>
                <p><span className="font-semibold">GR Number:</span> {selectedStudent.grNumber}</p>
                <p><span className="font-semibold">Branch:</span> {selectedStudent.branch}</p>
                <p><span className="font-semibold">Status:</span> {selectedStudent.status}</p>
                <p><span className="font-semibold">Email:</span> {selectedStudent.email}</p>
                <p><span className="font-semibold">Phone:</span> {selectedStudent.phone}</p>
              </div>
              <div className="space-y-2">
                <p><span className="font-semibold">Short Name:</span> {selectedStudent.shortName}</p>
                <p><span className="font-semibold">Print Name:</span> {selectedStudent.printName}</p>
                <p><span className="font-semibold">Display Order:</span> {selectedStudent.displayOrder}</p>
                <p><span className="font-semibold">Description:</span> {selectedStudent.description}</p>
                <p><span className="font-semibold">Semester:</span> {selectedStudent.semester}</p>
                <p><span className="font-semibold">CGPA:</span> {selectedStudent.cgpa}</p>
              </div>
            </div>
            
            <div className="flex justify-end mt-6">
              <Button 
                className="bg-[hsl(var(--theme-dark))] text-white"
                onClick={() => setViewModalOpen(false)}
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
      
      {/* Edit Student Modal */}
      {editModalOpen && selectedStudent && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Edit Student</h2>
              <button 
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setEditModalOpen(false)}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input 
                    id="fullName" 
                    value={selectedStudent.fullName || ''} 
                    onChange={(e) => handleStudentChange('fullName', e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="shortName">Short Name</Label>
                  <Input 
                    id="shortName" 
                    value={selectedStudent.shortName || ''} 
                    onChange={(e) => handleStudentChange('shortName', e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="printName">Print Name</Label>
                  <Input 
                    id="printName" 
                    value={selectedStudent.printName || ''} 
                    onChange={(e) => handleStudentChange('printName', e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="branch">Branch</Label>
                  <Input 
                    id="branch" 
                    value={selectedStudent.branch || ''} 
                    onChange={(e) => handleStudentChange('branch', e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input 
                    id="description" 
                    value={selectedStudent.description || ''} 
                    onChange={(e) => handleStudentChange('description', e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="displayOrder">Display Order (for sorting)</Label>
                  <Input 
                    id="displayOrder" 
                    type="number" 
                    value={selectedStudent.displayOrder || '1'} 
                    onChange={(e) => handleStudentChange('displayOrder', parseInt(e.target.value) || 1)}
                    required
                  />
                  <p className="text-xs text-gray-500">Lower numbers appear first in the list</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="grNumber">GR Number</Label>
                  <Input 
                    id="grNumber" 
                    value={selectedStudent.grNumber || ''} 
                    onChange={(e) => handleStudentChange('grNumber', e.target.value)}
                    disabled
                    className="bg-gray-100"
                  />
                  <p className="text-xs text-gray-500">GR Number cannot be changed</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="status">Status</Label>
                  <Select 
                    value={selectedStudent.status || 'active'} 
                    onValueChange={(value) => handleStudentChange('status', value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="flex justify-end mt-6 gap-2">
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setEditModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white"
                >
                  Save Changes
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default StudentProfile;