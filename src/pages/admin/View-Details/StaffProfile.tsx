import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import axios from 'axios';
import { Card } from "@/components/ui/card";

const StaffProfile = () => {
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || '';
  const token = localStorage.getItem('token') || '';

  const [staffMembers, setStaffMembers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('All Status');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch staff from database
  const fetchStaff = async () => {
    try {
      setLoading(true);
      // Set auth header
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };

      const response = await axios.get('http://localhost:5000/api/admin/staff', config);

      if (response.data.success) {
        // Sort staff by existing display order to maintain sequence
        const sortedStaff = [...response.data.staff].sort((a, b) =>
          (a.displayOrder || 0) - (b.displayOrder || 0)
        );

        // Map the database fields to the fields used in the UI
        const formattedStaff = sortedStaff.map((staff, index) => ({
          id: staff._id,
          fullName: staff.name,
          employeeId: staff.employeeId,
          shortName: staff.shortName || `${staff.firstName?.charAt(0) || ''}${staff.lastName?.charAt(0) || ''}`,
          printName: staff.printName || staff.name.toUpperCase(),
          department: staff.department,
          designation: staff.designation,
          displayOrder: staff.displayOrder || index + 1,
          description: staff.description || `${staff.designation || 'Staff'} - ${staff.department || ''}`,
          status: staff.status || 'inactive',
          email: staff.email,
          phone: staff.phone,
          originalData: staff
        }));

        setStaffMembers(formattedStaff);
      }
    } catch (err: any) {
      console.error('Error fetching staff:', err);
      setError(err.response?.data?.message || 'Failed to load staff');
      toast.error('Error loading staff');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, [token]);

  // Filter and sort staff based on search term and status
  const filteredStaff = staffMembers
    .filter(staff => {
      const matchesSearch = staff.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        staff.employeeId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        staff.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        staff.department?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = statusFilter === 'All Status' || staff.status === statusFilter.toLowerCase();
      return matchesSearch && matchesStatus;
    })
    .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)); // Maintain sort order

  // Staff status change handler
  const handleStatusChange = async (staffId, newStatus) => {
    try {
      // Use specific endpoints for approve/reject to handle ID generation logic
      const endpoint = newStatus === 'active' 
        ? `http://localhost:5000/api/admin/staff/${staffId}/approve` 
        : `http://localhost:5000/api/admin/staff/${staffId}/reject`;
      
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
        toast.success(`Staff ${newStatus === 'active' ? 'approved' : 'rejected'} successfully`, {
          duration: 3000,
          closeButton: true
        });
        
        // If approved and a new staff ID was generated, show it
        if (newStatus === 'active' && response.data.staff?.employeeId) {
          const isNewId = !response.data.staff.employeeId.startsWith('TEMP_');
          
          if (isNewId) {
            toast.success(`Staff ID assigned: ${response.data.staff.employeeId}`, {
              duration: 5000,
              closeButton: true
            });
            
            toast.success("Staff has been notified with their ID, email, and login credentials", {
              duration: Infinity,  // Stay until manually closed
              id: "staff-credentials-notification",
              closeButton: true,
              action: {
                label: "Close",
                onClick: () => toast.dismiss("staff-credentials-notification")
              }
            });
          }
        }
        
        // Refresh the staff list
        fetchStaff();
      } else {
        toast.error(`Failed to ${newStatus === 'active' ? 'approve' : 'reject'} staff`, {
          closeButton: true
        });
      }
    } catch (error) {
      console.error(`Error ${newStatus === 'active' ? 'approving' : 'rejecting'} staff:`, error);
      toast.error(error.response?.data?.message || `Failed to ${newStatus === 'active' ? 'approve' : 'reject'} staff`, {
        closeButton: true
      });
    }
  };

  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <div >
        <div className="flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold text-[hsl(var(--theme-dark))]">Registered Staff</h1>
              <p className="text-gray-500">View all registered staff members in the system</p>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search staff..."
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
                onClick={() => window.location.href = "/admin/registration/staffregister"}
              >
                <span className="text-lg">+</span> Add Staff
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
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee ID</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Designation</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Password</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredStaff.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-4 text-center text-gray-500">
                        No staff found
                      </td>
                    </tr>
                  ) : (
                    filteredStaff.map((staff) => (
                      <tr key={staff.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">{staff.fullName}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{staff.email}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{staff.employeeId}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{staff.department}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{staff.designation}</td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="font-mono bg-gray-100 px-2 py-1 rounded text-gray-700">password</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${staff.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                            {staff.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex space-x-2">
                            {staff.status !== 'active' ? (
                              <Button 
                                onClick={() => handleStatusChange(staff.id, 'active')}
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
                            
                            {staff.status !== 'inactive' ? (
                              <Button
                                onClick={() => handleStatusChange(staff.id, 'inactive')}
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

export default StaffProfile;
