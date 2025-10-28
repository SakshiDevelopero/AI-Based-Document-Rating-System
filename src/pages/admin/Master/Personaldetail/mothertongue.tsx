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
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Eye, Pencil, Search, ArrowUpDown, Loader2 } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DashboardLayout from '@/components/layout/DashboardLayout';

interface MotherTongue {
  _id: string;
  fullName: string;
  shortName: string;
  printName: string;
  displayOrder: number;
  description: string;
  status: "active" | "inactive";
}

interface FormErrors {
  fullName?: string;
  shortName?: string;
  printName?: string;
  displayOrder?: string;
  description?: string;
}

const emptyMotherTongue: Omit<MotherTongue, "_id"> = {
  fullName: "",
  shortName: "",
  printName: "",
  displayOrder: 0,
  description: "",
  status: "active",
};

const ITEMS_PER_PAGE = 5;

const MotherTongueComponent: React.FC = () => {
  const { toast } = useToast();
  const [motherTongues, setMotherTongues] = useState<MotherTongue[]>([]);
  const [selectedMotherTongue, setSelectedMotherTongue] = useState<MotherTongue | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isStatusConfirmOpen, setIsStatusConfirmOpen] = useState(false);
  const [addForm, setAddForm] = useState<Omit<MotherTongue, "_id">>(emptyMotherTongue);
  const [editForm, setEditForm] = useState<Omit<MotherTongue, "_id">>(emptyMotherTongue);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<keyof MotherTongue>("fullName");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [addFormErrors, setAddFormErrors] = useState<FormErrors>({});
  const [editFormErrors, setEditFormErrors] = useState<FormErrors>({});
  const [statusFilter, setStatusFilter] = useState("all");
  const [apiLoading, setApiLoading] = useState<boolean>(true);
  const [apiError, setApiError] = useState<string | null>(null);
  
  const userType = localStorage.getItem('userType') || 'Admin';
  const token = localStorage.getItem('token') || '';

  // Fetch mother tongues from database on component mount
  useEffect(() => {
    const fetchMotherTongues = async () => {
      try {
        setApiLoading(true);
        // Set auth header
        const config = {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };
        
        const response = await axios.get('http://localhost:5000/api/admin/master/mothertongues', config);
        
        console.log('Mother tongues fetch response:', response.data);
        
        if (response.data.success) {
          // Sort mother tongues by display order
          const sortedMotherTongues = [...response.data.motherTongues].sort((a, b) => 
            (a.displayOrder || 0) - (b.displayOrder || 0)
          );
          
          setMotherTongues(sortedMotherTongues);
        } else {
          setApiError('Failed to fetch mother tongue data');
        }
      } catch (err: any) {
        console.error('Error fetching mother tongues:', err);
        setApiError(err.response?.data?.message || 'Failed to load mother tongue data');
        toast({
          title: "Error",
          description: "Failed to load mother tongue data",
          variant: "destructive"
        });
      } finally {
        setApiLoading(false);
      }
    };
    
    fetchMotherTongues();
  }, [token]);

  // Form validation
  const validateForm = (form: Omit<MotherTongue, "_id">): FormErrors => {
    const errors: FormErrors = {};
    if (!form.fullName.trim()) errors.fullName = "Full Name is required";
    if (!form.shortName.trim()) errors.shortName = "Short Name is required";
    if (!form.printName.trim()) errors.printName = "Print Name is required";
    if (form.displayOrder <= 0) errors.displayOrder = "Display Order must be greater than 0";
    if (!form.description.trim()) errors.description = "Description is required";
    return errors;
  };

  // Filtered and sorted data
  const filteredData = motherTongues.filter(mt => {
    const matchesSearch =
      mt.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mt.shortName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mt.printName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || mt.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const sortedData = [...filteredData].sort((a, b) => {
    const aValue = a[sortField];
    const bValue = b[sortField];
    if (sortDirection === "asc") {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Pagination
  const totalPages = Math.ceil(sortedData.length / ITEMS_PER_PAGE);
  const paginatedData = sortedData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Add dialog handlers
  const handleAddOpen = () => {
    const nextDisplayOrder = motherTongues.length > 0
      ? Math.max(...motherTongues.map(m => m.displayOrder)) + 1
      : 1;
    setAddForm(emptyMotherTongue);
    setAddForm(form => ({ ...form, displayOrder: nextDisplayOrder }));
    setAddFormErrors({});
    setIsAddOpen(true);
  };

  const handleAddChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setAddForm({ ...addForm, [e.target.id]: e.target.value });
    setAddFormErrors({ ...addFormErrors, [e.target.id]: "" });
  };

  const handleAddSave = async () => {
    const errors = validateForm(addForm);
    if (Object.keys(errors).length > 0) {
      setAddFormErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      // Set auth header
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };
      
      const response = await axios.post(
        'http://localhost:5000/api/admin/master/mothertongues', 
        addForm, 
        config
      );
      
      if (response.data.success) {
        // Add new mother tongue to local state
        setMotherTongues(prev => {
          const updated = [...prev, response.data.motherTongue];
          return updated.sort((a, b) => a.displayOrder - b.displayOrder);
        });
        setIsAddOpen(false);
        toast({
          title: "Success",
          description: "Mother tongue added successfully",
        });
      } else {
        toast({
          title: "Error",
          description: response.data.message || "Failed to add mother tongue",
          variant: "destructive"
        });
      }
    } catch (err: any) {
      console.error('Error adding mother tongue:', err);
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed to add mother tongue",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Edit dialog handlers
  const handleEdit = (motherTongue: MotherTongue) => {
    setSelectedMotherTongue(motherTongue);
    setEditForm({
      fullName: motherTongue.fullName,
      shortName: motherTongue.shortName,
      printName: motherTongue.printName,
      displayOrder: motherTongue.displayOrder,
      description: motherTongue.description,
      status: motherTongue.status
    });
    setEditFormErrors({});
    setIsEditOpen(true);
  };

  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setEditForm({ ...editForm, [e.target.id]: e.target.value });
    setEditFormErrors({ ...editFormErrors, [e.target.id]: "" });
  };

  const handleEditSave = async () => {
    if (!selectedMotherTongue) return;
    
    const errors = validateForm(editForm);
    if (Object.keys(errors).length > 0) {
      setEditFormErrors(errors);
      return;
    }

    setIsLoading(true);
    try {
      // Set auth header
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };
      
      // Ensure the displayOrder is a number
      const updateData = {
        ...editForm,
        displayOrder: Number(editForm.displayOrder)
      };
      
      console.log('Selected mother tongue ID:', selectedMotherTongue._id);
      console.log('Update data being sent:', updateData);
      
      const response = await axios.put(
        `http://localhost:5000/api/admin/master/mothertongues/${selectedMotherTongue._id}`, 
        updateData, 
        config
      ).catch(error => {
        console.log('Axios error details:', error.response?.data || error.message);
        console.log('Full error object:', error);
        throw error;
      });
      
      console.log('Server response:', response.data);
      
      if (response.data.success) {
        // Update mother tongue in local state with the returned data
        const updatedMotherTongues = motherTongues.map(m => 
          m._id === selectedMotherTongue._id ? response.data.motherTongue : m
        );
        
        // Sort by display order
        const sortedMotherTongues = [...updatedMotherTongues].sort((a, b) => 
          (a.displayOrder || 0) - (b.displayOrder || 0)
        );
        
        setMotherTongues(sortedMotherTongues);
        setIsEditOpen(false);
        toast({
          title: "Success",
          description: "Mother tongue updated successfully",
        });
      } else {
        toast({
          title: "Error",
          description: response.data.message || "Failed to update mother tongue",
          variant: "destructive"
        });
      }
    } catch (err: any) {
      console.error('Error updating mother tongue:', err);
      const errorDetails = err.response?.data || {};
      console.error('Error details:', errorDetails);
      toast({
        title: "Error",
        description: errorDetails.message || "Failed to update mother tongue",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Status toggle
  const handleStatusToggle = (motherTongue: MotherTongue) => {
    setSelectedMotherTongue(motherTongue);
    setIsStatusConfirmOpen(true);
  };

  const handleStatusConfirm = async () => {
    if (!selectedMotherTongue) return;

    setIsLoading(true);
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };
      
      const newStatus = selectedMotherTongue.status === "active" ? "inactive" : "active";
      
      const response = await axios.put(
        `http://localhost:5000/api/admin/master/mothertongues/${selectedMotherTongue._id}`,
        { ...selectedMotherTongue, status: newStatus },
        config
      );
      
      if (response.data.success) {
        setMotherTongues(motherTongues.map(m =>
          m._id === selectedMotherTongue._id
            ? { ...m, status: newStatus }
            : m
        ));
        toast({
          title: "Success",
          description: `Mother tongue ${selectedMotherTongue.status === "active" ? "deactivated" : "activated"} successfully`,
        });
      } else {
        toast({
          title: "Error",
          description: response.data.message || "Failed to update status",
          variant: "destructive"
        });
      }
      setIsStatusConfirmOpen(false);
    } catch (err: any) {
      console.error('Error updating status:', err);
      toast({
        title: "Error",
        description: err.response?.data?.message || "Failed to update status",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Sort handler
  const handleSort = (field: keyof MotherTongue) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  const handleView = (motherTongue: MotherTongue) => {
    setSelectedMotherTongue(motherTongue);
    setIsViewOpen(true);
  };

  return (
    <div >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-[hsl(var(--theme-dark))] text-2xl font-semibold">Mother Tongue Master</CardTitle>
              <CardDescription>Manage mother tongue information</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Input
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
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
              <Button onClick={handleAddOpen} className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white">
                <Plus className="mr-2 h-4 w-4" />
                Add Mother Tongue
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {apiLoading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[hsl(var(--theme-dark))]"></div>
            </div>
          ) : apiError ? (
            <div className="bg-red-50 p-4 rounded-md text-red-800 text-center">
              {apiError}
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead
                      className="cursor-pointer"
                      onClick={() => handleSort("fullName")}
                    >
                      <div className="flex items-center">
                        Full Name
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer"
                      onClick={() => handleSort("shortName")}
                    >
                      <div className="flex items-center">
                        Short Name
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer"
                      onClick={() => handleSort("printName")}
                    >
                      <div className="flex items-center">
                        Print Name
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer"
                      onClick={() => handleSort("displayOrder")}
                    >
                      <div className="flex items-center">
                        Display Order
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">
                        <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                      </TableCell>
                    </TableRow>
                  ) : paginatedData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center">
                        No mother tongues found
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginatedData.map((motherTongue) => (
                      <TableRow key={motherTongue._id}>
                        <TableCell>{motherTongue.fullName}</TableCell>
                        <TableCell>{motherTongue.shortName}</TableCell>
                        <TableCell>{motherTongue.printName}</TableCell>
                        <TableCell>{motherTongue.displayOrder}</TableCell>
                        <TableCell>{motherTongue.description}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              motherTongue.status === "active"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {motherTongue.status}
                          </span>
                        </TableCell>
                        <TableCell className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleView(motherTongue)}
                            className="h-7 px-2 border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white"
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(motherTongue)}
                            className="h-7 px-2 border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white"
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
              {totalPages > 1 && (
                <div className="mt-4 flex justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                  >
                    First
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </Button>
                  <span className="flex items-center px-4">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                  >
                    Last
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>

      {/* Add Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Add New Mother Tongue</DialogTitle>
            <DialogDescription>Enter details for the new mother tongue</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="fullName" className="text-right">Full Name</Label>
              <div className="col-span-3">
                <Input id="fullName" value={addForm.fullName} onChange={handleAddChange} className={addFormErrors.fullName ? "border-red-500" : ""} />
                {addFormErrors.fullName && <p className="text-sm text-red-500 mt-1">{addFormErrors.fullName}</p>}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="shortName" className="text-right">Short Name</Label>
              <div className="col-span-3">
                <Input id="shortName" value={addForm.shortName} onChange={handleAddChange} className={addFormErrors.shortName ? "border-red-500" : ""} />
                {addFormErrors.shortName && <p className="text-sm text-red-500 mt-1">{addFormErrors.shortName}</p>}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="printName" className="text-right">Print Name</Label>
              <div className="col-span-3">
                <Input id="printName" value={addForm.printName} onChange={handleAddChange} className={addFormErrors.printName ? "border-red-500" : ""} />
                {addFormErrors.printName && <p className="text-sm text-red-500 mt-1">{addFormErrors.printName}</p>}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="displayOrder" className="text-right">Display Order</Label>
              <div className="col-span-3">
                <Input id="displayOrder" type="number" value={addForm.displayOrder} onChange={handleAddChange} className={addFormErrors.displayOrder ? "border-red-500" : ""} readOnly />
                {addFormErrors.displayOrder && <p className="text-sm text-red-500 mt-1">{addFormErrors.displayOrder}</p>}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">Description</Label>
              <div className="col-span-3">
                <Input id="description" value={addForm.description} onChange={handleAddChange} className={addFormErrors.description ? "border-red-500" : ""} />
                {addFormErrors.description && <p className="text-sm text-red-500 mt-1">{addFormErrors.description}</p>}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">Status</Label>
              <Select
                value={addForm.status}
                onValueChange={(value: "active" | "inactive") => setAddForm({ ...addForm, status: value })}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setIsAddOpen(false)} className="border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]">Cancel</Button>
            <Button onClick={handleAddSave} disabled={isLoading} className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white">{isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Add</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">View Mother Tongue</DialogTitle>
            <DialogDescription>Mother tongue details</DialogDescription>
          </DialogHeader>
          {selectedMotherTongue && (
            <div className="grid gap-6 pt-4">
              <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Full Name</h4>
                    <p className="mt-1">{selectedMotherTongue.fullName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Short Name</h4>
                    <p className="mt-1">{selectedMotherTongue.shortName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Print Name</h4>
                    <p className="mt-1">{selectedMotherTongue.printName}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Display Order</h4>
                    <p className="mt-1">{selectedMotherTongue.displayOrder}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Description</h4>
                    <p className="mt-1">{selectedMotherTongue.description}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Status</h4>
                    <span className={`mt-1 inline-block px-2 py-1 rounded-full text-xs ${selectedMotherTongue.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{selectedMotherTongue.status}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Edit Mother Tongue</DialogTitle>
            <DialogDescription>Edit mother tongue details</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="fullName" className="text-right">Full Name</Label>
              <div className="col-span-3">
                <Input id="fullName" value={editForm.fullName} onChange={handleEditChange} className={editFormErrors.fullName ? "border-red-500" : ""} />
                {editFormErrors.fullName && <p className="text-sm text-red-500 mt-1">{editFormErrors.fullName}</p>}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="shortName" className="text-right">Short Name</Label>
              <div className="col-span-3">
                <Input id="shortName" value={editForm.shortName} onChange={handleEditChange} className={editFormErrors.shortName ? "border-red-500" : ""} />
                {editFormErrors.shortName && <p className="text-sm text-red-500 mt-1">{editFormErrors.shortName}</p>}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="printName" className="text-right">Print Name</Label>
              <div className="col-span-3">
                <Input id="printName" value={editForm.printName} onChange={handleEditChange} className={editFormErrors.printName ? "border-red-500" : ""} />
                {editFormErrors.printName && <p className="text-sm text-red-500 mt-1">{editFormErrors.printName}</p>}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="displayOrder" className="text-right">Display Order</Label>
              <div className="col-span-3">
                <Input id="displayOrder" type="number" value={editForm.displayOrder} onChange={handleEditChange} className={editFormErrors.displayOrder ? "border-red-500" : ""} />
                {editFormErrors.displayOrder && <p className="text-sm text-red-500 mt-1">{editFormErrors.displayOrder}</p>}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">Description</Label>
              <div className="col-span-3">
                <Input id="description" value={editForm.description} onChange={handleEditChange} className={editFormErrors.description ? "border-red-500" : ""} />
                {editFormErrors.description && <p className="text-sm text-red-500 mt-1">{editFormErrors.description}</p>}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">Status</Label>
              <Select
                value={editForm.status}
                onValueChange={(value: "active" | "inactive") => setEditForm({ ...editForm, status: value })}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setIsEditOpen(false)} className="border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]">Cancel</Button>
            <Button onClick={handleEditSave} disabled={isLoading} className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white">{isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}Save</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Status Change Confirmation Dialog */}
      <AlertDialog open={isStatusConfirmOpen} onOpenChange={setIsStatusConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Status Change</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to {selectedMotherTongue?.status === "active" ? "deactivate" : "activate"} this mother tongue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleStatusConfirm} disabled={isLoading}>
              {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default function WrappedMotherTongue() {
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || 'admin@demo.com';

  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <MotherTongueComponent />
    </DashboardLayout>
  );
}
