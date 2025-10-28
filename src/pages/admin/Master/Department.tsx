import React, { useState, useEffect } from "react";
import axios from "axios";
import { toast } from "sonner";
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useForm } from "react-hook-form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DashboardLayout from '@/components/layout/DashboardLayout';

interface Department {
  _id: string;
  fullName: string;
  shortName: string;
  code: string;
  printName: string;
  type: string;
  affiliatedUniversity: string;
  totalBranch: number;
  totalIntake: number;
  description: string;
  displayOrder: number;
  status: "active" | "inactive";
}

// Define an empty department for add/edit forms
const emptyDepartment: Omit<Department, "_id"> = {
  fullName: "",
  shortName: "",
  code: "",
  printName: "",
  type: "",
  affiliatedUniversity: "",
  totalBranch: 0,
  totalIntake: 0,
  description: "",
  displayOrder: 0,
  status: "active"
};

const DepartmentComponent: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [selectedDepartment, setSelectedDepartment] = useState<Department | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { register, handleSubmit, setValue, reset } = useForm<Department>();
  const [loading, setLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const userType = localStorage.getItem('userType') || 'Admin';
  const token = localStorage.getItem('token') || '';

  // Fetch departments from database
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        setLoading(true);
        // Set auth header
        const config = {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };
        
        const response = await axios.get('http://localhost:5000/api/admin/master/departments', config);
        
        console.log('Departments fetch response:', response.data);
        
        if (response.data.success) {
          // Sort departments by display order
          const sortedDepartments = [...response.data.departments].sort((a, b) => 
            (a.displayOrder || 0) - (b.displayOrder || 0)
          );
          
          setDepartments(sortedDepartments);
        } else {
          setError('Failed to fetch department data');
        }
      } catch (err: any) {
        console.error('Error fetching departments:', err);
        setError(err.response?.data?.message || 'Failed to load department data');
        toast.error('Error loading department data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchDepartments();
  }, [token]);

  const getNextDisplayOrder = () => {
    return departments.length > 0 ? Math.max(...departments.map(dept => dept.displayOrder)) + 1 : 1;
  };

  const filteredDepartments = departments.filter(department => {
    const matchesSearch =
      department.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      department.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      department.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      department.printName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      department.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
      department.affiliatedUniversity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      department.totalBranch.toString().includes(searchQuery) ||
      department.totalIntake.toString().includes(searchQuery) ||
      department.description.toLowerCase().includes(searchQuery) ||
      department.displayOrder.toString().includes(searchQuery) ||
      department.status.toLowerCase().includes(searchQuery);
    const matchesStatus =
      statusFilter === "all" || department.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  const handleViewClick = (department: Department) => {
    setSelectedDepartment(department);
    setIsViewDialogOpen(true);
  };

  const handleEditClick = (department: Department) => {
    setSelectedDepartment(department);
    // Pre-fill form with department data
    reset(department);
    setIsEditDialogOpen(true);
  };

  const handleAddClick = () => {
    // Reset form with default values
    reset({
      ...emptyDepartment,
      displayOrder: getNextDisplayOrder()
    } as unknown as Department);
    setIsAddDialogOpen(true);
  };

  const onSubmit = async (data: any) => {
    if (!selectedDepartment) return;
    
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
        ...data,
        totalBranch: Number(data.totalBranch),
        totalIntake: Number(data.totalIntake),
        displayOrder: Number(data.displayOrder)
      };
      
      console.log('Selected department ID:', selectedDepartment._id);
      console.log('Update data being sent:', updateData);
      
      const response = await axios.put(
        `http://localhost:5000/api/admin/master/departments/${selectedDepartment._id}`,
        updateData,
        config
      );
      
      console.log('Server response:', response.data);
      
      if (response.data.success) {
        // Update department in local state with the returned data
        const updatedDepartments = departments.map(d => 
          d._id === selectedDepartment._id ? response.data.department : d
        );
        
        // Sort by display order
        const sortedDepartments = [...updatedDepartments].sort((a, b) => 
          (a.displayOrder || 0) - (b.displayOrder || 0)
        );
        
        setDepartments(sortedDepartments);
        setIsEditDialogOpen(false);
        toast.success('Department updated successfully');
        
        // Update selected department if view dialog is open
        if (isViewDialogOpen && selectedDepartment._id === response.data.department._id) {
          setSelectedDepartment(response.data.department);
        }
      } else {
        toast.error(response.data.message || 'Failed to update department');
      }
    } catch (err: any) {
      console.error('Error updating department:', err);
      const errorDetails = err.response?.data || {};
      console.error('Error details:', errorDetails);
      toast.error(errorDetails.message || 'Failed to update department');
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmitAdd = async (data: any) => {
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
      const submitData = {
        ...data,
        totalBranch: Number(data.totalBranch),
        totalIntake: Number(data.totalIntake),
        displayOrder: Number(data.displayOrder),
        status: data.status || 'active'
      };
      
      const response = await axios.post(
        'http://localhost:5000/api/admin/master/departments',
        submitData,
        config
      );
      
      if (response.data.success) {
        // Add the new department to the list
        setDepartments(prev => {
          const updated = [...prev, response.data.department];
          // Sort by display order
          return updated.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
        });
        
        setIsAddDialogOpen(false);
        toast.success('Department added successfully');
      } else {
        toast.error(response.data.message || 'Failed to add department');
      }
    } catch (err: any) {
      console.error('Error adding department:', err);
      toast.error(err.response?.data?.message || 'Failed to add department');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-[hsl(var(--theme-dark))]">Department Master</CardTitle>
              <CardDescription>Manage department information</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search departments..."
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
              <Button onClick={handleAddClick} className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))]">
                <Plus className="mr-2 h-4 w-4" />
                Add Department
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
                  <TableRow className="bg-[] text-white">
                    <TableHead className="w-[180px]">Full Name</TableHead>
                    <TableHead className="w-[80px]">Short Name</TableHead>
                    <TableHead className="w-[80px]">Code</TableHead>
                    <TableHead className="w-[180px]">Print Name</TableHead>
                    <TableHead className="w-[80px]">Type</TableHead>
                    <TableHead className="w-[120px]">University</TableHead>
                    <TableHead className="w-[60px]">Branch</TableHead>
                    <TableHead className="w-[60px]">Intake</TableHead>
                    <TableHead className="w-[180px]">Description</TableHead>
                    <TableHead className="w-[60px]">Order</TableHead>
                    <TableHead className="w-[70px]">Status</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDepartments.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={12} className="text-center text-gray-500 py-8">
                        No departments found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredDepartments.map((department) => (
                      <TableRow key={department._id}>
                        <TableCell className="whitespace-normal text-sm">{department.fullName}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{department.shortName}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{department.code}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{department.printName}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{department.type}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{department.affiliatedUniversity}</TableCell>
                        <TableCell className="text-center text-sm">{department.totalBranch}</TableCell>
                        <TableCell className="text-center text-sm">{department.totalIntake}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{department.description}</TableCell>
                        <TableCell className="text-center text-sm">{department.displayOrder}</TableCell>
                        <TableCell>
                          <span
                            className={`px-1 py-0.5 rounded-full text-xs ${
                              department.status === "active"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {department.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleViewClick(department)}
                              className="h-7 px-2 border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white"
                            >
                              <Eye className="h-3 w-3" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleEditClick(department)}
                              className="h-7 px-2 border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white"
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

      <Dialog open={isViewDialogOpen} onOpenChange={setIsViewDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Department Details</DialogTitle>
          </DialogHeader>
          {selectedDepartment && (
            <>
              <div className="grid grid-cols-2 gap-x-12 gap-y-6 pt-4">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Full Name</h4>
                    <p className="mt-1">{selectedDepartment.fullName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Short Name</h4>
                    <p className="mt-1">{selectedDepartment.shortName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Print Name</h4>
                    <p className="mt-1">{selectedDepartment.printName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Code</h4>
                    <p className="mt-1">{selectedDepartment.code}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Type</h4>
                    <p className="mt-1">{selectedDepartment.type}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Affiliated University</h4>
                    <p className="mt-1">{selectedDepartment.affiliatedUniversity}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Total Branch</h4>
                    <p className="mt-1">{selectedDepartment.totalBranch}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Total Intake</h4>
                    <p className="mt-1">{selectedDepartment.totalIntake}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Display Order</h4>
                    <p className="mt-1">{selectedDepartment.displayOrder}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Status</h4>
                    <span className={`mt-1 inline-block px-2 py-1 rounded-full text-xs ${selectedDepartment.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {selectedDepartment.status}
                    </span>
                  </div>
                </div>
              </div>
              <div className="grid gap-2 col-span-2 mt-4">
                <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Description</h4>
                <p className="mt-1">{selectedDepartment?.description}</p>
              </div>
            </>
          )}
          <div className="flex justify-end gap-2 mt-4">
            <Button type="button" variant="outline" onClick={() => setIsViewDialogOpen(false)} className="border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]">Close</Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Edit Department</DialogTitle>
          </DialogHeader>
          {selectedDepartment && (
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="grid grid-cols-2 gap-x-4 gap-y-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="fullName">Full Name</Label>
                  <Input id="fullName" {...register('fullName')} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="shortName">Short Name</Label>
                  <Input id="shortName" {...register('shortName')} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="printName">Print Name</Label>
                  <Input id="printName" {...register('printName')} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="code">Code</Label>
                  <Input id="code" {...register('code')} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="type">Type</Label>
                  <Input id="type" {...register('type')} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="affiliatedUniversity">Affiliated University</Label>
                  <Input id="affiliatedUniversity" {...register('affiliatedUniversity')} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="totalBranch">Total Branch</Label>
                  <Input id="totalBranch" type="number" {...register('totalBranch')} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="totalIntake">Total Intake</Label>
                  <Input id="totalIntake" type="number" {...register('totalIntake')} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="displayOrder">Display Order</Label>
                  <Input id="displayOrder" type="number" {...register('displayOrder')} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="status">Status</Label>
                  <Select 
                    onValueChange={(value) => setValue('status', value as "active" | "inactive")} 
                    defaultValue={selectedDepartment.status}
                  >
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
              <div className="grid gap-2 col-span-2">
                <Label htmlFor="description">Description</Label>
                <Input id="description" {...register('description')} required />
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setIsEditDialogOpen(false)} 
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
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Add Department</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmitAdd)}>
            <div className="grid grid-cols-2 gap-x-4 gap-y-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" {...register('fullName')} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="shortName">Short Name</Label>
                <Input id="shortName" {...register('shortName')} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="printName">Print Name</Label>
                <Input id="printName" {...register('printName')} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="code">Code</Label>
                <Input id="code" {...register('code')} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="type">Type</Label>
                <Input id="type" {...register('type')} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="affiliatedUniversity">Affiliated University</Label>
                <Input id="affiliatedUniversity" {...register('affiliatedUniversity')} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="totalBranch">Total Branch</Label>
                <Input id="totalBranch" type="number" {...register('totalBranch')} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="totalIntake">Total Intake</Label>
                <Input id="totalIntake" type="number" {...register('totalIntake')} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="displayOrder">Display Order</Label>
                <Input id="displayOrder" type="number" {...register('displayOrder')} readOnly />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select onValueChange={(value) => setValue('status', value as "active" | "inactive")} defaultValue="active">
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
            <div className="grid gap-2 col-span-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" {...register('description')} required />
            </div>
            <div className="flex justify-end gap-2 mt-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsAddDialogOpen(false)} 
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
                Add Department
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default function WrappedDepartment() {
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || 'admin@demo.com';

  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <DepartmentComponent />
    </DashboardLayout>
  );
}