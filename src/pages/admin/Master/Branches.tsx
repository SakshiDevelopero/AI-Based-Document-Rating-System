import React, { useState, useEffect } from "react";
import axios from 'axios';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Eye, Pencil, Plus, Search, Loader2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import DashboardLayout from '@/components/layout/DashboardLayout';

interface Branch {
  _id: string;
  fullName: string;
  shortName: string;
  code: string;
  printName: string;
  type: string;
  affiliatedUniversity: string;
  department: string;
  totalSubjects: number;
  totalIntake: number;
  description: string;
  status: "active" | "inactive";
  displayOrder: number;
}

const emptyBranch: Omit<Branch, "_id"> = {
  fullName: "",
  shortName: "",
  code: "",
  printName: "",
  type: "",
  affiliatedUniversity: "",
  department: "",
  totalSubjects: 0,
  totalIntake: 0,
  description: "",
  status: "active",
  displayOrder: 0,
};

const BranchComponent: React.FC = () => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [addForm, setAddForm] = useState<Omit<Branch, "_id">>(emptyBranch);
  const [editForm, setEditForm] = useState<Omit<Branch, "_id">>(emptyBranch);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const userType = localStorage.getItem('userType') || 'Admin';
  const token = localStorage.getItem('token') || '';

  // Fetch branches from database
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        setLoading(true);
        // Set auth header
        const config = {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };
        
        const response = await axios.get('http://localhost:5000/api/admin/master/branches', config);
        
        console.log('Branches fetch response:', response.data);
        
        if (response.data.success) {
          // Sort branches by display order
          const sortedBranches = [...response.data.branches].sort((a, b) => 
            (a.displayOrder || 0) - (b.displayOrder || 0)
          );
          
          setBranches(sortedBranches);
        } else {
          setError('Failed to fetch branch data');
        }
      } catch (err: any) {
        console.error('Error fetching branches:', err);
        setError(err.response?.data?.message || 'Failed to load branch data');
        toast.error('Error loading branch data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchBranches();
  }, [token]);

  const getNextDisplayOrder = () => {
    return Math.max(...branches.map(branch => branch.displayOrder), 0) + 1;
  };

  const filteredBranches = branches.filter(branch => {
    const matchesSearch =
      branch.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      branch.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      branch.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      branch.printName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      branch.affiliatedUniversity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      branch.department.toLowerCase().includes(searchQuery.toLowerCase()) ||
      branch.totalIntake.toString().includes(searchQuery) ||
      branch.displayOrder.toString().includes(searchQuery);
    const matchesStatus =
      statusFilter === "all" || branch.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleAddChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setAddForm(prev => ({
      ...prev,
      [id]: id === "totalSubjects" || id === "totalIntake" || id === "displayOrder" ? Number(value) : value,
    }));
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [id]: id === "totalSubjects" || id === "totalIntake" || id === "displayOrder" ? Number(value) : value,
    }));
  };

  const handleAddStatusChange = (value: string) => {
    setAddForm(prev => ({
      ...prev,
      status: value as "active" | "inactive",
    }));
  };

  const handleEditStatusChange = (value: string) => {
    setEditForm(prev => ({
      ...prev,
      status: value as "active" | "inactive",
    }));
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      // Set auth header
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };
      
      const response = await axios.post(
        'http://localhost:5000/api/admin/master/branches',
        addForm,
        config
      );
      
      if (response.data.success) {
        // Add the new branch to the list
        setBranches(prev => {
          const updated = [...prev, response.data.branch];
          return updated.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
        });
        
        setIsAddOpen(false);
        setAddForm(emptyBranch);
        toast.success('Branch added successfully');
      } else {
        toast.error(response.data.message || 'Failed to add branch');
      }
    } catch (err: any) {
      console.error('Error adding branch:', err);
      toast.error(err.response?.data?.message || 'Failed to add branch');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBranch) return;
    
    setIsSubmitting(true);
    
    try {
      // Set auth header
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };
      
      // Ensure numeric fields are numbers
      const updateData = {
        ...editForm,
        totalSubjects: Number(editForm.totalSubjects),
        totalIntake: Number(editForm.totalIntake),
        displayOrder: Number(editForm.displayOrder)
      };
      
      console.log('Selected branch ID:', selectedBranch._id);
      console.log('Update data being sent:', updateData);
      
      const response = await axios.put(
        `http://localhost:5000/api/admin/master/branches/${selectedBranch._id}`,
        updateData,
        config
      ).catch(error => {
        console.log('Axios error details:', error.response?.data || error.message);
        console.log('Full error object:', error);
        throw error;
      });
      
      console.log('Server response:', response.data);
      
      if (response.data.success) {
        // Update branch in local state with the returned data
        const updatedBranches = branches.map(b => 
          b._id === selectedBranch._id ? response.data.branch : b
        );
        
        // Sort by display order
        const sortedBranches = [...updatedBranches].sort((a, b) => 
          (a.displayOrder || 0) - (b.displayOrder || 0)
        );
        
        setBranches(sortedBranches);
        setIsEditOpen(false);
        toast.success('Branch updated successfully');
      } else {
        toast.error(response.data.message || 'Failed to update branch');
      }
    } catch (err: any) {
      console.error('Error updating branch:', err);
      const errorDetails = err.response?.data || {};
      console.error('Error details:', errorDetails);
      toast.error(errorDetails.message || 'Failed to update branch');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleView = (branch: Branch) => {
    setSelectedBranch(branch);
    setIsViewOpen(true);
  };

  const handleEdit = (branch: Branch) => {
    setSelectedBranch(branch);
    setEditForm({
      fullName: branch.fullName,
      shortName: branch.shortName,
      code: branch.code,
      printName: branch.printName,
      type: branch.type,
      affiliatedUniversity: branch.affiliatedUniversity,
      department: branch.department,
      totalSubjects: branch.totalSubjects,
      totalIntake: branch.totalIntake,
      description: branch.description,
      status: branch.status,
      displayOrder: branch.displayOrder,
    });
    setIsEditOpen(true);
  };

  return (
    <div >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-[hsl(var(--theme-dark))]">Branch Master</CardTitle>
              <CardDescription>Manage branch information</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search branches..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-64 pl-10"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-[hsl(var(--theme-dark))]" />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={() => setIsAddOpen(true)} className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))]">
                <Plus className="mr-2 h-4 w-4" />
                Add Branch
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[hsl(var(--theme-dark))]"></div>
            </div>
          ) : error ? (
            <div className="bg-red-50 p-4 rounded-md text-red-800 text-center">
              {error}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Short Name</TableHead>
                    <TableHead>Print Name</TableHead>
                    <TableHead>Code</TableHead>
                    <TableHead>Affiliated University</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Total Intake</TableHead>
                    <TableHead>Display Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBranches.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center text-gray-500 py-8">
                        No branches found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredBranches.map((branch) => (
                      <TableRow key={branch._id}>
                        <TableCell>{branch.fullName}</TableCell>
                        <TableCell>{branch.shortName}</TableCell>
                        <TableCell>{branch.printName}</TableCell>
                        <TableCell>{branch.code}</TableCell>
                        <TableCell>{branch.affiliatedUniversity}</TableCell>
                        <TableCell>{branch.department}</TableCell>
                        <TableCell>{branch.totalIntake}</TableCell>
                        <TableCell>{branch.displayOrder}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs ${branch.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                            {branch.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-7 px-2 border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white" 
                              onClick={() => handleView(branch)}
                            >
                              <Eye className="h-3 w-3" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="h-7 px-2 border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white" 
                              onClick={() => handleEdit(branch)}
                            >
                              <Pencil className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Add Branch</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleAddSubmit}>
            <div className="grid grid-cols-2 gap-x-4 gap-y-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" value={addForm.fullName} onChange={handleAddChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="shortName">Short Name</Label>
                <Input id="shortName" value={addForm.shortName} onChange={handleAddChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="printName">Print Name</Label>
                <Input id="printName" value={addForm.printName} onChange={handleAddChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="code">Code</Label>
                <Input id="code" value={addForm.code} onChange={handleAddChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="type">Type</Label>
                <Input id="type" value={addForm.type} onChange={handleAddChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="affiliatedUniversity">Affiliated University</Label>
                <Input id="affiliatedUniversity" value={addForm.affiliatedUniversity} onChange={handleAddChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="department">Department</Label>
                <Input id="department" value={addForm.department} onChange={handleAddChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="totalSubjects">Total Subjects</Label>
                <Input id="totalSubjects" type="number" value={addForm.totalSubjects} onChange={handleAddChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="totalIntake">Total Intake</Label>
                <Input id="totalIntake" type="number" value={addForm.totalIntake} onChange={handleAddChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Input id="description" value={addForm.description} onChange={handleAddChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="displayOrder">Display Order</Label>
                <Input id="displayOrder" type="number" value={getNextDisplayOrder()} readOnly />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select value={addForm.status} onValueChange={handleAddStatusChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsAddOpen(false)} 
                disabled={isSubmitting}
                className="border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white"
              >
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Add Branch
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Edit Branch</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit}>
            <div className="grid grid-cols-2 gap-x-4 gap-y-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" value={editForm.fullName} onChange={handleEditChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="shortName">Short Name</Label>
                <Input id="shortName" value={editForm.shortName} onChange={handleEditChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="printName">Print Name</Label>
                <Input id="printName" value={editForm.printName} onChange={handleEditChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="code">Code</Label>
                <Input id="code" value={editForm.code} onChange={handleEditChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="type">Type</Label>
                <Input id="type" value={editForm.type} onChange={handleEditChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="affiliatedUniversity">Affiliated University</Label>
                <Input id="affiliatedUniversity" value={editForm.affiliatedUniversity} onChange={handleEditChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="department">Department</Label>
                <Input id="department" value={editForm.department} onChange={handleEditChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="totalSubjects">Total Subjects</Label>
                <Input id="totalSubjects" type="number" value={editForm.totalSubjects} onChange={handleEditChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="totalIntake">Total Intake</Label>
                <Input id="totalIntake" type="number" value={editForm.totalIntake} onChange={handleEditChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Input id="description" value={editForm.description} onChange={handleEditChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="displayOrder">Display Order</Label>
                <Input id="displayOrder" type="number" value={editForm.displayOrder} onChange={handleEditChange} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select value={editForm.status} onValueChange={handleEditStatusChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="inactive">Inactive</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsEditOpen(false)} 
                disabled={isSubmitting}
                className="border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={isSubmitting}
                className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white"
              >
                {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Save Changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Branch Details</DialogTitle>
          </DialogHeader>
          {selectedBranch && (
            <div className="grid grid-cols-2 gap-x-12 gap-y-6 pt-4">
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Full Name</h4>
                  <p className="mt-1">{selectedBranch.fullName}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Short Name</h4>
                  <p className="mt-1">{selectedBranch.shortName}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Print Name</h4>
                  <p className="mt-1">{selectedBranch.printName}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Code</h4>
                  <p className="mt-1">{selectedBranch.code}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Type</h4>
                  <p className="mt-1">{selectedBranch.type}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Affiliated University</h4>
                  <p className="mt-1">{selectedBranch.affiliatedUniversity}</p>
                </div>
              </div>
              <div className="space-y-4">
                <div>
                  <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Department</h4>
                  <p className="mt-1">{selectedBranch.department}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Total Subjects</h4>
                  <p className="mt-1">{selectedBranch.totalSubjects}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Total Intake</h4>
                  <p className="mt-1">{selectedBranch.totalIntake}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Description</h4>
                  <p className="mt-1">{selectedBranch.description}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Display Order</h4>
                  <p className="mt-1">{selectedBranch.displayOrder}</p>
                </div>
                <div>
                  <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Status</h4>
                  <span className={`mt-1 inline-block px-2 py-1 rounded-full text-xs ${selectedBranch.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                    {selectedBranch.status}
                  </span>
                </div>
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2 mt-4">
            <Button type="button" variant="outline" onClick={() => setIsViewOpen(false)} className="border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]">Close</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default function WrappedBranches() {
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || 'admin@demo.com';

  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <BranchComponent />
    </DashboardLayout>
  );
}
