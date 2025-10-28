import React, { useState, useEffect } from "react";
import DashboardLayout from '@/components/layout/DashboardLayout';
import axios from 'axios';
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { Search, Plus, Eye, Pencil } from "lucide-react";
import {
  Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface Staff {
  id: number | string;
  employeeId: string;
  fullName: string;
  shortName: string;
  printName: string;
  department: string;
  designation: string;
  description: string;
  displayOrder: number;
  status: string;
  email: string;
  phone?: string;
}

const StaffProfile: React.FC = () => {
  const [selectedStaff, setSelectedStaff] = useState<Staff | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { register, handleSubmit, setValue } = useForm<Staff>();

  const [staffMembers, setStaffMembers] = useState<Staff[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || '';
  const token = localStorage.getItem('token') || '';

  // Load staff data from API when component mounts
  useEffect(() => {
    const fetchStaff = async () => {
      try {
        setLoading(true);
        const config = {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };
        
        const response = await axios.get('http://localhost:5000/api/admin/staff', config);
        // Data goes successfully to DB
        if (response.data.success) {
          const formattedStaff = response.data.staff.map((staff: any) => ({
            id: staff._id || staff.id,
            employeeId: staff.employeeId,
            fullName: staff.name || `${staff.firstName || ''} ${staff.lastName || ''}`.trim(),
            shortName: staff.shortName || `${staff.firstName?.charAt(0) || ''}${staff.lastName?.charAt(0) || ''}`,
            printName: staff.printName || staff.name?.toUpperCase() || '',
            department: staff.department || '-',
            designation: staff.designation || '-',
            description: staff.description || '-',
            displayOrder: staff.displayOrder || 999,
            status: staff.status || 'active',
            email: staff.email || '-',
            phone: staff.phone || '-',
          }));
          
          const sortedStaff = formattedStaff.sort((a: any, b: any) => {
            return a.displayOrder - b.displayOrder;
          });
          
          const staffWithDisplayOrder = sortedStaff.map((staff: any, index: number) => {
            if (staff.displayOrder === 999) {
              return { ...staff, displayOrder: index + 1 };
            }
            return staff;
          });
          
          setStaffMembers(staffWithDisplayOrder);
        } else {
          setError('Failed to fetch staff data');
        }
      } catch (err: any) {
        console.error('Error fetching staff:', err);
        setError(err.response?.data?.message || 'Failed to load staff data');
        toast.error('Error loading staff data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchStaff();
  }, [token]);

  // Filter staff based on search query and status
  const filteredStaff = staffMembers.filter(staff => {
    const matchesSearch =
      staff.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.printName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      staff.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || staff.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  // Sort filtered staff by display order before rendering
  const sortedFilteredStaff = [...filteredStaff].sort((a, b) => a.displayOrder - b.displayOrder);

  const handleViewClick = (staff: Staff) => {
    setSelectedStaff(staff);
    setIsViewDialogOpen(true);
  };

  const handleEditClick = (staff: Staff) => {
    setSelectedStaff(staff);
    setIsEditDialogOpen(true);
    // Pre-fill form with staff data
    Object.keys(staff).forEach((key) => {
      setValue(key as keyof Staff, staff[key as keyof Staff]);
    });
  };

  const handleAddClick = () => {
    // Redirect to the staff register page
    window.location.href = "/admin/registration/staffregister";
  };

  const onSubmit = async (data: Staff) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };
      
      const displayOrder = typeof data.displayOrder === 'string' 
        ? parseInt(data.displayOrder) 
        : data.displayOrder;
      
      const updatedData = { ...data, displayOrder };
      
      // Update staff in database
      const response = await axios.put(`http://localhost:5000/api/admin/staff/${data.id}`, updatedData, config);
      
      if (response.data.success) {
        const updatedStaff = staffMembers.map(staff => 
          staff.id === data.id ? updatedData : staff
        );
        
        const sortedStaff = [...updatedStaff].sort((a, b) => a.displayOrder - b.displayOrder);
        
        setStaffMembers(sortedStaff);
        setIsEditDialogOpen(false);
        
        if (selectedStaff && selectedStaff.id === data.id) {
          setSelectedStaff(updatedData);
        }
        
        toast.success('Staff updated successfully');
      } else {
        toast.error('Failed to update staff');
      }
    } catch (err: any) {
      console.error('Error updating staff:', err);
      toast.error(err.response?.data?.message || 'Failed to update staff');
    }
  };

  return (
    <div >
      {/* Header section with horizontal alignment */}
      <div className="flex justify-between items-center mb-6 border-b pb-4">
        <div className="flex items-center space-x-12">
          <div>
            <h1 className="text-2xl font-bold text-[hsl(var(--theme-dark))]">Staff Master</h1>
            <p className="text-sm text-gray-500">Manage staff information</p>
          </div>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="flex items-center border border-gray-300 rounded-md overflow-hidden">
              <Search className="ml-3 h-4 w-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search staff..."
                className="border-0 py-2 pl-2 pr-4 focus:outline-none focus:ring-0"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
          
          <div className="flex items-center">
            <select 
              className="appearance-none border border-gray-300 rounded-md px-4 py-2 pr-8 focus:outline-none focus:ring-0 bg-white"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%23666' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`, backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.5rem center', paddingRight: '2.5rem' }}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          
          <button 
            className="flex items-center gap-2 bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white px-4 py-2 rounded"
            onClick={handleAddClick}
          >
            <Plus className="h-4 w-4" /> Add Staff
          </button>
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
        <div className="bg-white rounded-lg shadow overflow-x-auto">
          <table className="w-full min-w-max">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Full Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Short Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Print Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Designation</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Display Order</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {sortedFilteredStaff.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-6 py-4 text-center text-gray-500">
                    No staff found
                  </td>
                </tr>
              ) : (
                sortedFilteredStaff.map((staff) => (
                  <tr key={staff.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">{staff.employeeId}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{staff.fullName}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{staff.shortName}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{staff.printName}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{staff.department}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{staff.designation}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{staff.description}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{staff.displayOrder}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${staff.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                        {staff.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-2">
                        <button 
                          className="border border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] rounded p-1 hover:bg-gray-50"
                          onClick={() => handleViewClick(staff)}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button 
                          className="border border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] rounded p-1 hover:bg-gray-50"
                          onClick={() => handleEditClick(staff)}
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
      
      {/* View Staff Modal */}
      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Staff Details</DialogTitle>
          </DialogHeader>
          {selectedStaff && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-4">
                <p><span className="font-semibold">Employee ID:</span> {selectedStaff.employeeId}</p>
                <p><span className="font-semibold">Full Name:</span> {selectedStaff.fullName}</p>
                <p><span className="font-semibold">Department:</span> {selectedStaff.department}</p>
                <p><span className="font-semibold">Status:</span> {selectedStaff.status}</p>
                <p><span className="font-semibold">Email:</span> {selectedStaff.email}</p>
              </div>
              <div className="space-y-2">
                <p><span className="font-semibold">Short Name:</span> {selectedStaff.shortName}</p>
                <p><span className="font-semibold">Print Name:</span> {selectedStaff.printName}</p>
                <p><span className="font-semibold">Designation:</span> {selectedStaff.designation}</p>
                <p><span className="font-semibold">Display Order:</span> {selectedStaff.displayOrder}</p>
                <p><span className="font-semibold">Description:</span> {selectedStaff.description}</p>
              </div>
            </div>
          )}
          
          <div className="flex justify-end mt-6">
            <Button 
              className="bg-[hsl(var(--theme-dark))] text-white"
              onClick={() => setIsViewDialogOpen(false)}
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
      
      {/* Edit Staff Modal */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Edit Staff</DialogTitle>
            <DialogDescription>Update staff member details</DialogDescription>
          </DialogHeader>
          {selectedStaff && (
            <form 
              onSubmit={handleSubmit(onSubmit)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(onSubmit)();
                }
              }}
            >
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="employeeId" className="text-right">Employee ID</Label>
                  <Input id="employeeId" {...register('employeeId')} className="col-span-3" readOnly />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="fullName" className="text-right">Full Name</Label>
                  <Input id="fullName" {...register('fullName')} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="shortName" className="text-right">Short Name</Label>
                  <Input id="shortName" {...register('shortName')} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="printName" className="text-right">Print Name</Label>
                  <Input id="printName" {...register('printName')} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="email" className="text-right">Email</Label>
                  <Input id="email" {...register('email')} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="department" className="text-right">Department</Label>
                  <Input id="department" {...register('department')} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="designation" className="text-right">Designation</Label>
                  <Input id="designation" {...register('designation')} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="description" className="text-right">Description</Label>
                  <Input id="description" {...register('description')} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="displayOrder" className="text-right">Display Order</Label>
                  <Input id="displayOrder" type="number" {...register('displayOrder', { valueAsNumber: true })} className="col-span-3" />
                </div>
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="status" className="text-right">Status</Label>
                  <select id="status" {...register('status')} className="col-span-3 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm">
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>
              </div>
              
              <div className="flex justify-end mt-6 gap-2">
                <Button 
                  type="button"
                  variant="outline"
                  onClick={() => setIsEditDialogOpen(false)}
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
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default function WrappedStaffProfile() {
  return (
    <DashboardLayout userType="admin" userEmail={localStorage.getItem('userEmail') || 'admin@demo.com'}>
      <StaffProfile />
    </DashboardLayout>
  );
}
