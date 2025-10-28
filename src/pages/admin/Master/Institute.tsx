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
import { Eye, Pencil, Plus, X, Search, Loader2 } from "lucide-react";
import { Dialog, DialogHeader, DialogTitle } from "@/components/ui/dialog";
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
        "fixed left-[50%] top-[50%] z-50 grid w-full max-w-3xl translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background px-10 py-8 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
        className
      )}
      {...props}
    >
      <div className="max-h-[95vh]">{children}</div>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
DialogContent.displayName = "DialogContent";

interface Institute {
  _id: string;
  fullName: string;
  shortName: string;
  printName: string;
  type: string;
  affiliatedUniversity: string;
  totalDepartment: number;
  totalBranch: number;
  description: string;
  displayOrder: number;
  status: "active" | "inactive";
}

type InstituteInput = Omit<Institute, '_id'>;

const emptyInstitute: InstituteInput = {
  fullName: "",
  shortName: "",
  printName: "",
  type: "College",
  affiliatedUniversity: "",
  totalDepartment: 0,
  totalBranch: 0,
  description: "",
  displayOrder: 0,
  status: "active"
};

const InstituteComponent: React.FC = () => {
  const [institutes, setInstitutes] = useState<Institute[]>([]);
  const [selectedInstitute, setSelectedInstitute] = useState<Institute | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const { register, handleSubmit, setValue, reset } = useForm<Institute>();
  
  const userType = localStorage.getItem('userType') || 'Admin';
  const token = localStorage.getItem('token') || '';

  // Fetch institutes from database
  useEffect(() => {
    const fetchInstitutes = async () => {
      try {
        setLoading(true);
        // Set auth header
        const config = {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };
        
        const response = await axios.get('http://localhost:5000/api/admin/master/institutes', config);
        
        console.log('Institutes fetch response:', response.data);
        
        if (response.data.success) {
          // Sort institutes by display order
          const sortedInstitutes = [...response.data.institutes].sort((a, b) => 
            (a.displayOrder || 0) - (b.displayOrder || 0)
          );
          
          setInstitutes(sortedInstitutes);
        } else {
          setError('Failed to fetch institute data');
        }
      } catch (err: any) {
        console.error('Error fetching institutes:', err);
        setError(err.response?.data?.message || 'Failed to load institute data');
        toast.error('Error loading institute data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchInstitutes();
  }, [token]);

  const getNextDisplayOrder = () => {
    return institutes.length > 0 ? Math.max(...institutes.map(inst => inst.displayOrder)) + 1 : 1;
  };

  // Filter institutes based on search query and status filter
  const filteredInstitutes = institutes.filter(institute => {
    const matchesSearch =
      institute.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      institute.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      institute.printName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      institute.affiliatedUniversity.toLowerCase().includes(searchQuery.toLowerCase()) ||
      institute.displayOrder.toString().includes(searchQuery) ||
      institute.type.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || institute.status.toLowerCase() === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  const handleViewClick = (institute: Institute) => {
    setSelectedInstitute(institute);
    setIsViewDialogOpen(true);
  };

  const handleEditClick = (institute: Institute) => {
    setSelectedInstitute(institute);
    setIsEditDialogOpen(true);
    // Pre-fill form with institute data
    reset(institute);
  };

  const handleAddClick = () => {
    // Reset form with default values and next display order
    reset({
      ...emptyInstitute,
      displayOrder: getNextDisplayOrder()
    } as unknown as Institute);
    setIsAddDialogOpen(true);
  };

  const onSubmit = async (data: any) => {
    if (!selectedInstitute) return;
    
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
        totalDepartment: Number(data.totalDepartment),
        totalBranch: Number(data.totalBranch),
        displayOrder: Number(data.displayOrder)
      };
      
      console.log('Selected institute ID:', selectedInstitute._id);
      console.log('Update data being sent:', updateData);
      
      const response = await axios.put(
        `http://localhost:5000/api/admin/master/institutes/${selectedInstitute._id}`,
        updateData,
        config
      );
      
      console.log('Server response:', response.data);
      
      if (response.data.success) {
        // Update institute in local state with the returned data
        const updatedInstitutes = institutes.map(i => 
          i._id === selectedInstitute._id ? response.data.institute : i
        );
        
        // Sort by display order
        const sortedInstitutes = [...updatedInstitutes].sort((a, b) => 
          (a.displayOrder || 0) - (b.displayOrder || 0)
        );
        
        setInstitutes(sortedInstitutes);
        setIsEditDialogOpen(false);
        toast.success('Institute updated successfully');
        
        // Update selected institute if view dialog is open
        if (isViewDialogOpen && selectedInstitute._id === response.data.institute._id) {
          setSelectedInstitute(response.data.institute);
        }
      } else {
        toast.error(response.data.message || 'Failed to update institute');
      }
    } catch (err: any) {
      console.error('Error updating institute:', err);
      const errorDetails = err.response?.data || {};
      console.error('Error details:', errorDetails);
      toast.error(errorDetails.message || 'Failed to update institute');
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
        totalDepartment: Number(data.totalDepartment),
        totalBranch: Number(data.totalBranch),
        displayOrder: Number(data.displayOrder),
        status: data.status || 'active'
      };
      
      const response = await axios.post(
        'http://localhost:5000/api/admin/master/institutes',
        submitData,
        config
      );
      
      if (response.data.success) {
        // Add the new institute to the list
        setInstitutes(prev => {
          const updated = [...prev, response.data.institute];
          // Sort by display order
          return updated.sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0));
        });
        
        setIsAddDialogOpen(false);
        toast.success('Institute added successfully');
      } else {
        toast.error(response.data.message || 'Failed to add institute');
      }
    } catch (err: any) {
      console.error('Error adding institute:', err);
      toast.error(err.response?.data?.message || 'Failed to add institute');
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
              <CardTitle className="text-[hsl(var(--theme-dark))]">Institute Master</CardTitle>
              <CardDescription>Manage institute information</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search institutes..."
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
                Add Institute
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
                    <TableHead className="w-[180px]">Print Name</TableHead>
                    <TableHead className="w-[80px]">Type</TableHead>
                    <TableHead className="w-[120px]">University</TableHead>
                    <TableHead className="w-[60px]">Dept</TableHead>
                    <TableHead className="w-[60px]">Branch</TableHead>
                    <TableHead className="w-[180px]">Description</TableHead>
                    <TableHead className="w-[60px]">Order</TableHead>
                    <TableHead className="w-[70px]">Status</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredInstitutes.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={11} className="text-center text-gray-500 py-8">
                        No institutes found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredInstitutes.map((institute) => (
                      <TableRow key={institute._id}>
                        <TableCell className="whitespace-normal text-sm">{institute.fullName}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{institute.shortName}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{institute.printName}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{institute.type}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{institute.affiliatedUniversity}</TableCell>
                        <TableCell className="text-center text-sm">{institute.totalDepartment}</TableCell>
                        <TableCell className="text-center text-sm">{institute.totalBranch}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{institute.description}</TableCell>
                        <TableCell className="text-center text-sm">{institute.displayOrder}</TableCell>
                        <TableCell>
                          <span
                            className={`px-1 py-0.5 rounded-full text-xs ${
                              institute.status === "active"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {institute.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleViewClick(institute)}
                              className="h-7 px-2 border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white"
                            >
                              <Eye className="h-3 w-3" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleEditClick(institute)}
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
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold text-[hsl(var(--theme-dark))]">Institute Details</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsViewDialogOpen(false)}
              className="h-8 w-8 rounded-full hover:bg-slate-100"
            >
              <X className="h-4 w-4 text-[hsl(var(--theme-dark))]" />
            </Button>
          </div>

          {selectedInstitute && (
            <div className="grid gap-6 pt-4">
              <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                <div>
                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Short Name</h4>
                      <p className="mt-1">{selectedInstitute.shortName}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Type</h4>
                      <p className="mt-1">{selectedInstitute.type}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Total Department</h4>
                      <p className="mt-1">{selectedInstitute.totalDepartment}</p>
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Status</h4>
                      <span
                        className={`mt-1 inline-block px-2 py-1 rounded-full text-xs ${selectedInstitute.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}
                      >
                        {selectedInstitute.status}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Full Name</h4>
                    <p className="mt-1">{selectedInstitute.fullName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Print Name</h4>
                    <p className="mt-1">{selectedInstitute.printName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Affiliated University</h4>
                    <p className="mt-1">{selectedInstitute.affiliatedUniversity}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Total Branch</h4>
                    <p className="mt-1">{selectedInstitute.totalBranch}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Display Order</h4>
                    <p className="mt-1">{selectedInstitute.displayOrder}</p>
                  </div>
                </div>
              </div>
              <div className="border-t pt-4">
                <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Description</h4>
                <p className="mt-1">{selectedInstitute.description}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Edit Institute</DialogTitle>
          </DialogHeader>
          {selectedInstitute && (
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
                  <Label htmlFor="type">Type</Label>
                  <Input id="type" {...register('type')} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="affiliatedUniversity">Affiliated University</Label>
                  <Input id="affiliatedUniversity" {...register('affiliatedUniversity')} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="totalDepartment">Total Department</Label>
                  <Input id="totalDepartment" type="number" {...register('totalDepartment')} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="totalBranch">Total Branch</Label>
                  <Input id="totalBranch" type="number" {...register('totalBranch')} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="displayOrder">Display Order</Label>
                  <Input id="displayOrder" type="number" {...register('displayOrder')} required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="status">Status</Label>
                  <Select 
                    onValueChange={(value) => setValue('status', value as "active" | "inactive")} 
                    defaultValue={selectedInstitute.status}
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
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Add Institute</DialogTitle>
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
                <Label htmlFor="type">Type</Label>
                <Input id="type" {...register('type')} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="affiliatedUniversity">Affiliated University</Label>
                <Input id="affiliatedUniversity" {...register('affiliatedUniversity')} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="totalDepartment">Total Department</Label>
                <Input id="totalDepartment" type="number" {...register('totalDepartment')} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="totalBranch">Total Branch</Label>
                <Input id="totalBranch" type="number" {...register('totalBranch')} required />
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
                Add Institute
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default function WrappedInstitute() {
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || 'admin@demo.com';

  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <InstituteComponent />
    </DashboardLayout>
  );
}