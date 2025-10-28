import React, { useState, useEffect } from "react";
import axios from 'axios';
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
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Eye, Pencil, X, Search } from "lucide-react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { cn } from "@/lib/utils";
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
    <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/30" />
    <DialogPrimitive.Content
      ref={ref}
      className={cn(
        "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background px-6 py-6 shadow-lg sm:rounded-lg",
        className
      )}
      {...props}
    >
      <div className="max-h-[90vh]">{children}</div>
    </DialogPrimitive.Content>
  </DialogPrimitive.Portal>
));
DialogContent.displayName = "DialogContent";

interface Taluka {
  _id: string;
  fullName: string;
  shortName: string;
  code: string;
  printName: string;
  type: string;
  district: string;
  state: string;
  description: string;
  displayOrder: number;
  status: "active" | "inactive";
}

// Define a type without the _id for creating new talukas
type TalukaInput = Omit<Taluka, '_id'>;

const emptyTaluka: TalukaInput = {
  fullName: "",
  shortName: "",
  code: "",
  printName: "",
  type: "",
  district: "",
  state: "",
  description: "",
  displayOrder: 0,
  status: "active"
};

const TalukaComponent: React.FC = () => {
  const [talukas, setTalukas] = useState<Taluka[]>([]);
  const [selectedTaluka, setSelectedTaluka] = useState<Taluka | null>(null);
  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const { register, handleSubmit, setValue, reset } = useForm<Taluka>();
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const userType = localStorage.getItem('userType') || 'Admin';
  const token = localStorage.getItem('token') || '';

  // Fetch talukas from database
  useEffect(() => {
    const fetchTalukas = async () => {
      try {
        setLoading(true);
        // Set auth header
        const config = {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };
        
        const response = await axios.get('http://localhost:5000/api/admin/master/talukas', config);
        
        console.log('Talukas fetch response:', response.data);
        
        if (response.data.success) {
          // Sort talukas by display order
          const sortedTalukas = [...response.data.talukas].sort((a, b) => 
            (a.displayOrder || 0) - (b.displayOrder || 0)
          );
          
          setTalukas(sortedTalukas);
        } else {
          setError('Failed to fetch taluka data');
        }
      } catch (err: any) {
        console.error('Error fetching talukas:', err);
        setError(err.response?.data?.message || 'Failed to load taluka data');
        toast.error('Error loading taluka data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchTalukas();
  }, [token]);

  const filteredTalukas = talukas.filter(taluka => {
    const matchesSearch =
      taluka.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      taluka.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      taluka.printName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      taluka.district.toLowerCase().includes(searchQuery.toLowerCase()) ||
      taluka.state.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || taluka.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleViewClick = (taluka: Taluka) => {
    setSelectedTaluka(taluka);
    setIsViewDialogOpen(true);
  };

  const handleEditClick = (taluka: Taluka) => {
    setSelectedTaluka(taluka);
    setIsEditDialogOpen(true);
    // Reset form with current taluka values
    Object.keys(taluka).forEach((key) => {
      setValue(key as keyof Taluka, taluka[key as keyof Taluka]);
    });
  };

  const handleAddClick = () => {
    // Find the next available display order number
    const nextDisplayOrder = talukas.length > 0
      ? Math.max(...talukas.map(t => t.displayOrder)) + 1
      : 1;
    
    // Reset form with empty values and new display order
    reset({
      ...emptyTaluka,
      displayOrder: nextDisplayOrder
    } as unknown as Taluka);
    
    setIsAddDialogOpen(true);
  };

  const onSubmit = async (data: Taluka) => {
    if (!selectedTaluka) return;
    
    try {
      setLoading(true);
      // Set auth header
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };
      
      // Ensure displayOrder is a number
      const updateData = {
        ...data,
        displayOrder: Number(data.displayOrder)
      };
      
      console.log('Selected taluka ID:', selectedTaluka._id);
      console.log('Update data being sent:', updateData);
      
      const response = await axios.put(
        `http://localhost:5000/api/admin/master/talukas/${selectedTaluka._id}`, 
        updateData, 
        config
      ).catch(error => {
        console.log('Axios error details:', error.response?.data || error.message);
        console.log('Full error object:', error);
        throw error;
      });
      
      console.log('Server response:', response.data);
      
      if (response.data.success) {
        // Update taluka in local state with the returned data
        const updatedTalukas = talukas.map(t => 
          t._id === selectedTaluka._id ? response.data.taluka : t
        );
        
        // Sort by display order
        const sortedTalukas = [...updatedTalukas].sort((a, b) => 
          (a.displayOrder || 0) - (b.displayOrder || 0)
        );
        
        setTalukas(sortedTalukas);
        setIsEditDialogOpen(false);
        toast.success('Taluka updated successfully');
        
        // Update selected taluka if view dialog is open
        if (isViewDialogOpen) {
          setSelectedTaluka(response.data.taluka);
        }
      } else {
        toast.error(response.data.message || 'Failed to update taluka');
      }
    } catch (err: any) {
      console.error('Error updating taluka:', err);
      const errorDetails = err.response?.data || {};
      console.error('Error details:', errorDetails);
      toast.error(errorDetails.message || 'Failed to update taluka');
    } finally {
      setLoading(false);
    }
  };

  const onSubmitAdd = async (data: any) => {
    try {
      setLoading(true);
      // Set auth header
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };
      
      // Ensure displayOrder is a number
      const submitData = {
        ...data,
        displayOrder: Number(data.displayOrder)
      };
      
      const response = await axios.post(
        'http://localhost:5000/api/admin/master/talukas',
        submitData,
        config
      );
      
      if (response.data.success) {
        // Add the new taluka to the list
        setTalukas(prev => {
          const updated = [...prev, response.data.taluka];
          // Sort by display order
          return updated.sort((a, b) => a.displayOrder - b.displayOrder);
        });
        
        setIsAddDialogOpen(false);
        toast.success('Taluka added successfully');
      } else {
        toast.error(response.data.message || 'Failed to add taluka');
      }
    } catch (err: any) {
      console.error('Error adding taluka:', err);
      toast.error(err.response?.data?.message || 'Failed to add taluka');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-[hsl(var(--theme-dark))] text-2xl font-semibold">Taluka Master</CardTitle>
              <CardDescription>Manage taluka information</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search talukas..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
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
                Add Taluka
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading && talukas.length === 0 ? (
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
                    <TableHead className="w-[120px]">Short Name</TableHead>
                    <TableHead className="w-[180px]">Print Name</TableHead>
                    <TableHead className="w-[80px]">Type</TableHead>
                    <TableHead className="w-[120px]">District</TableHead>
                    <TableHead className="w-[120px]">State</TableHead>
                    <TableHead className="w-[180px]">Description</TableHead>
                    <TableHead className="w-[60px]">Order</TableHead>
                    <TableHead className="w-[70px]">Status</TableHead>
                    <TableHead className="w-[100px]">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTalukas.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center text-gray-500 py-8">
                        No talukas found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredTalukas.map((taluka) => (
                      <TableRow key={taluka._id}>
                        <TableCell className="whitespace-normal text-sm">{taluka.fullName}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{taluka.shortName}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{taluka.printName}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{taluka.type}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{taluka.district}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{taluka.state}</TableCell>
                        <TableCell className="whitespace-normal text-sm">{taluka.description}</TableCell>
                        <TableCell className="text-center text-sm">{taluka.displayOrder}</TableCell>
                        <TableCell>
                          <span
                            className={`px-1 py-0.5 rounded-full text-xs ${
                              taluka.status === "active"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {taluka.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleViewClick(taluka)}
                              className="h-7 px-2 border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white"
                            >
                              <Eye className="h-3 w-3" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm" 
                              onClick={() => handleEditClick(taluka)}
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
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Taluka Details</DialogTitle>
          </DialogHeader>
          {selectedTaluka && (
            <div className="grid gap-6 pt-4">
              <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Full Name</h4>
                    <p className="mt-1">{selectedTaluka.fullName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Short Name</h4>
                    <p className="mt-1">{selectedTaluka.shortName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Print Name</h4>
                    <p className="mt-1">{selectedTaluka.printName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Type</h4>
                    <p className="mt-1">{selectedTaluka.type}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">District</h4>
                    <p className="mt-1">{selectedTaluka.district}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">State</h4>
                    <p className="mt-1">{selectedTaluka.state}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Code</h4>
                    <p className="mt-1">{selectedTaluka.code}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Display Order</h4>
                    <p className="mt-1">{selectedTaluka.displayOrder}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Description</h4>
                    <p className="mt-1">{selectedTaluka.description}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Status</h4>
                    <span className={`mt-1 inline-block px-2 py-1 rounded-full text-xs ${selectedTaluka.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{selectedTaluka.status}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Edit Taluka</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" {...register('fullName')} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="shortName">Short Name</Label>
                <Input id="shortName" {...register('shortName')} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="printName">Print Name</Label>
                <Input id="printName" {...register('printName')} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="code">Code</Label>
                <Input id="code" {...register('code')} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="type">Type</Label>
                <Input id="type" {...register('type')} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="district">District</Label>
                <Input id="district" {...register('district')} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="state">State</Label>
                <Input id="state" {...register('state')} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="displayOrder">Display Order</Label>
                <Input id="displayOrder" type="number" {...register('displayOrder')} />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="status">Status</Label>
                <Select 
                  onValueChange={(value) => setValue('status', value as "active" | "inactive")} 
                  defaultValue={selectedTaluka?.status}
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
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Input id="description" {...register('description')} />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" type="button" onClick={() => setIsEditDialogOpen(false)} className="border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]">Cancel</Button>
              <Button type="submit" disabled={loading} className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white">
                {loading && <span className="mr-2 h-4 w-4 animate-spin">⏳</span>}
                Save Changes
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Add Taluka</DialogTitle>
            <DialogDescription>Enter details for the new taluka</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmitAdd)}>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="fullName" className="text-right">Full Name</Label>
                <Input id="fullName" {...register('fullName')} required className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="shortName" className="text-right">Short Name</Label>
                <Input id="shortName" {...register('shortName')} required className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="printName" className="text-right">Print Name</Label>
                <Input id="printName" {...register('printName')} required className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="code" className="text-right">Code</Label>
                <Input id="code" {...register('code')} className="col-span-3" />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="type" className="text-right">Type</Label>
                <Input id="type" {...register('type')} className="col-span-3" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="district" className="text-right">District</Label>
                  <Input id="district" {...register('district')} className="w-full" />
                </div>
                <div>
                  <Label htmlFor="state" className="text-right">State</Label>
                  <Input id="state" {...register('state')} className="w-full" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="displayOrder" className="text-right">Display Order</Label>
                  <Input id="displayOrder" type="number" {...register('displayOrder')} className="w-full" readOnly />
                </div>
                <div>
                  <Label htmlFor="status" className="text-right">Status</Label>
                  <Select onValueChange={(value) => setValue('status', value as "active" | "inactive")} defaultValue="active">
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="description" className="text-right">Description</Label>
                <Input id="description" {...register('description')} className="col-span-3" />
              </div>
            </div>
            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => setIsAddDialogOpen(false)} className="border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]">Cancel</Button>
              <Button type="submit" disabled={loading} className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white">
                {loading && <span className="mr-2 h-4 w-4 animate-spin">⏳</span>}
                Add
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default function WrappedTaluka() {
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || 'admin@demo.com';

  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <TalukaComponent />
    </DashboardLayout>
  );
}