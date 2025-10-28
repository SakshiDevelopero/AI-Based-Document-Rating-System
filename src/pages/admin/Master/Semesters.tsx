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
import { Eye, Pencil, Plus, X, Search, Loader2, Calendar } from "lucide-react";
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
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

const DialogContent = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>
>(({ className, children, ...props }, ref) => (
  <DialogPrimitive.Portal>
    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/30 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-[50%] top-[50%] z-50 grid w-full max-w-3xl translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
        className
      )}
      {...props}
    >
      <div className="max-h-[80vh] overflow-y-auto">
        {children}
      </div>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
DialogContent.displayName = "DialogContent";

interface Semester {
  _id: string;
  code: string;
  fullName: string;
  shortName: string;
  printName: string;
  academicYear: string;
  branch: string;
  description: string;
  displayOrder: number;
  status: "active" | "inactive";
  // Add these if you need to track dates
  startDate?: string;  // Optional property
  endDate?: string;    // Optional property
  createdAt?: Date;
  updatedAt?: Date;
}

// Define empty semester for add/edit forms
const emptySemester: Omit<Semester, "_id"> = {
  code: "",
  fullName: "",
  shortName: "",
  printName: "",
  academicYear: "",
  branch: "",
  description: "",
  displayOrder: 0,
  status: "active"
};

const SemesterComponent: React.FC = () => {
  const [semesters, setSemesters] = useState<Semester[]>([]);
  const [selectedSemester, setSelectedSemester] = useState<Semester | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { register, handleSubmit, setValue, reset } = useForm<Semester>();
  const [loading, setLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const userType = localStorage.getItem('userType') || 'Admin';
  const token = localStorage.getItem('token') || '';

  // Fetch semesters from database
  useEffect(() => {
    const fetchSemesters = async () => {
      try {
        setLoading(true);
        const config = {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };
        
        const response = await axios.get('http://localhost:5000/api/admin/master/semesters', config);
        
        if (response.data.success) {
          const sortedSemesters = [...response.data.semesters].sort((a, b) => 
            (a.displayOrder || 0) - (b.displayOrder || 0)
          );
          setSemesters(sortedSemesters);
        } else {
          setError('No entries found');
        }
      } catch (err: any) {
        console.error('Error fetching semesters:', err);
        setError('No entries found');
      } finally {
        setLoading(false);
      }
    };
    
    fetchSemesters();
  }, [token]);

  const getNextDisplayOrder = () => {
    return semesters.length > 0 ? Math.max(...semesters.map(semester => semester.displayOrder)) + 1 : 1;
  };

  const filteredSemesters = semesters.filter((semester) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      semester.code.toLowerCase().includes(searchLower) ||
      semester.fullName.toLowerCase().includes(searchLower) ||
      semester.shortName.toLowerCase().includes(searchLower) ||
      semester.printName.toLowerCase().includes(searchLower) ||
      semester.academicYear.toLowerCase().includes(searchLower) ||
      semester.branch.toLowerCase().includes(searchLower) ||
      semester.description.toLowerCase().includes(searchLower) ||
      semester.displayOrder.toString().includes(searchLower) ||
      semester.status.toLowerCase().includes(searchLower);
    const matchesStatus =
      statusFilter === "all" || semester.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  const handleViewClick = (semester: Semester) => {
    setSelectedSemester(semester);
    setIsViewDialogOpen(true);
  };

  const handleEditClick = (semester: Semester) => {
    setSelectedSemester(semester);
    setIsEditDialogOpen(true);
    // Pre-fill form with semester data
    reset(semester);
  };

  const handleAddClick = () => {
    // Reset form with default values
    reset({
      ...emptySemester,
      displayOrder: getNextDisplayOrder()
    } as unknown as Semester);
    setIsAddDialogOpen(true);
  };

  // Update the onSubmit function for editing semesters
  const onSubmit = async (data: any) => {
    if (!selectedSemester) return;
    
    setIsSubmitting(true);
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };
      
      // Update the URL to match the backend route
      const response = await axios.put(
        // Change this line to match your backend route
        `http://localhost:5000/api/admin/master/semesters/${selectedSemester._id}`,
        data,
        config
      );
      
      if (response.data.success) {
        // Update semester in local state
        const updatedSemesters = semesters.map(s => 
          s._id === selectedSemester._id ? response.data.semester : s
        );
        
        // Sort by display order
        const sortedSemesters = [...updatedSemesters].sort((a, b) => 
          (a.displayOrder || 0) - (b.displayOrder || 0)
        );
        
        setSemesters(sortedSemesters);
        setIsEditDialogOpen(false);
        toast.success('Semester updated successfully');
      } else {
        toast.error(response.data.message || 'Failed to update semester');
      }
    } catch (err: any) {
      console.error('Error updating semester:', err);
      toast.error(err.response?.data?.message || 'Failed to update semester');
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
        displayOrder: Number(data.displayOrder),
        status: data.status.toLowerCase() || 'active'
      };
      
      const response = await axios.post(
        'http://localhost:5000/api/admin/master/semesters',
        submitData,
        config
      );
      
      if (response.data.success) {
        // Add the new semester to the list
        setSemesters(prev => {
          const updated = [...prev, response.data.semester];
          // Sort by display order
          return updated.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
        });
        
        setIsAddDialogOpen(false);
        toast.success('Semester added successfully');
      } else {
        toast.error(response.data.message || 'Failed to add semester');
      }
    } catch (err: any) {
      console.error('Error adding semester:', err);
      toast.error(err.response?.data?.message || 'Failed to add semester');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format date to display in readable format
  const formatDate = (dateString: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-[hsl(var(--theme-dark))]">Semester Master</CardTitle>
              <CardDescription>Manage semester information</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search semesters..."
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
              <Button 
                onClick={handleAddClick}
                className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white"
              >
                <Plus className="mr-2 h-4 w-4" />
                Add Semester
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
            <div className="bg-gray-50 p-8 rounded-md text-gray-500 text-center">
              <p className="text-lg font-medium">No entries found</p>
              <p className="text-sm mt-2">Please add a new semester to get started</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-[] text-white">
                    <TableHead>Code</TableHead>
                    <TableHead>Full Name</TableHead>
                    <TableHead>Short Name</TableHead>
                    <TableHead>Print Name</TableHead>   {/* Add this line */}
                    <TableHead>Academic Year</TableHead>
                    <TableHead>Branch</TableHead>
                    <TableHead>Order</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredSemesters.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center text-gray-500 py-8">
                        No semesters found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredSemesters.map((semester) => (
                      <TableRow key={semester._id}>
                        <TableCell>{semester.code}</TableCell>
                        <TableCell>{semester.fullName}</TableCell>
                        <TableCell>{semester.shortName}</TableCell>
                        <TableCell>{semester.printName}</TableCell>   {/* Add this line */}
                        <TableCell>{semester.academicYear}</TableCell>
                        <TableCell>{semester.branch}</TableCell>
                        <TableCell>{semester.displayOrder}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              semester.status === "active"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {semester.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleViewClick(semester)}
                              className="h-7 px-2 border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white"
                            >
                              <Eye className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditClick(semester)}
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
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Semester Details</DialogTitle>
          </DialogHeader>
          {selectedSemester && (
            <div className="grid gap-6 pt-4">
              <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Code</h4>
                    <p className="mt-1">{selectedSemester.code}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Short Name</h4>
                    <p className="mt-1">{selectedSemester.shortName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Branch</h4>
                    <p className="mt-1">{selectedSemester.branch}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Start Date</h4>
                    <p className="mt-1">{formatDate(selectedSemester.startDate)}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">End Date</h4>
                    <p className="mt-1">{formatDate(selectedSemester.endDate)}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Full Name</h4>
                    <p className="mt-1">{selectedSemester.fullName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Print Name</h4>
                    <p className="mt-1">{selectedSemester.printName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Academic Year</h4>
                    <p className="mt-1">{selectedSemester.academicYear}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Display Order</h4>
                    <p className="mt-1">{selectedSemester.displayOrder}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Status</h4>
                    <span className={`mt-1 inline-block px-2 py-1 rounded-full text-xs ${selectedSemester.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
                      {selectedSemester.status}
                    </span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Description</h4>
                <p className="mt-1">{selectedSemester.description}</p>
              </div>
              <div className="flex justify-end gap-2 mt-4">
                <Button type="button" variant="outline" onClick={() => setIsViewDialogOpen(false)} className="border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]">Close</Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Edit Semester</DialogTitle>
          </DialogHeader>
          {selectedSemester && (
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="code">Code</Label>
                    <Input id="code" {...register('code')} required />
                  </div>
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
                    <Label htmlFor="academicYear">Academic Year</Label>
                    <Input id="academicYear" {...register('academicYear')} required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="branch">Branch</Label>
                    <Input id="branch" {...register('branch')} required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="displayOrder">Display Order</Label>
                    <Input id="displayOrder" type="number" {...register('displayOrder')} required />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="status">Status</Label>
                    <Select 
                      onValueChange={(value) => setValue('status', value as "active" | "inactive")} 
                      defaultValue={selectedSemester.status}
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
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Input id="description" {...register('description')} required />
                </div>
              </div>
              <div className="flex justify-end gap-2">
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
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Add Semester</DialogTitle>
            <DialogDescription>Enter details for the new semester</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmitAdd)}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="code">Code</Label>
                  <Input id="code" {...register('code')} required />
                </div>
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
                  <Label htmlFor="academicYear">Academic Year</Label>
                  <Input id="academicYear" {...register('academicYear')} required placeholder="e.g., 2023-2024" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="branch">Branch</Label>
                  <Input id="branch" {...register('branch')} required />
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
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Input id="description" {...register('description')} />
              </div>
            </div>
            <div className="flex justify-end gap-2">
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
                Add Semester
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default function WrappedSemesters() {
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || 'admin@demo.com';

  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <SemesterComponent />
    </DashboardLayout>
  );
}