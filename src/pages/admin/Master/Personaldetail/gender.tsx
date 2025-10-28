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
import { Plus, Eye, Pencil, Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DashboardLayout from '@/components/layout/DashboardLayout';

interface Gender {
  _id: string;
  fullName: string;
  shortName: string;
  printName: string;
  displayOrder: number;
  description: string;
  status: "active" | "inactive";
}

const emptyGender: Omit<Gender, "_id"> = {
  fullName: "",
  shortName: "",
  printName: "",
  displayOrder: 0,
  description: "",
  status: "active",
};

const GenderComponent: React.FC = () => {
  const [genders, setGenders] = useState<Gender[]>([]);
  const [selectedGender, setSelectedGender] = useState<Gender | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addForm, setAddForm] = useState<Omit<Gender, "_id">>(emptyGender);
  const [editForm, setEditForm] = useState<Omit<Gender, "_id">>(emptyGender);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const userType = localStorage.getItem('userType') || 'Admin';
  const token = localStorage.getItem('token') || '';

  // Fetch genders from database
  useEffect(() => {
    const fetchGenders = async () => {
      try {
        setLoading(true);
        // Set auth header
        const config = {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };
        
        const response = await axios.get('http://localhost:5000/api/admin/master/genders', config);
        
        console.log('Genders fetch response:', response.data);
        
        if (response.data.success) {
          // Sort genders by display order
          const sortedGenders = [...response.data.genders].sort((a, b) => 
            (a.displayOrder || 0) - (b.displayOrder || 0)
          );
          
          setGenders(sortedGenders);
        } else {
          setError('Failed to fetch gender data');
        }
      } catch (err: any) {
        console.error('Error fetching genders:', err);
        setError(err.response?.data?.message || 'Failed to load gender data');
        toast.error('Error loading gender data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchGenders();
  }, [token]);

  // Filter genders based on search query and status
  const filteredGenders = genders.filter(gender => {
    const matchesSearch =
      gender.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      gender.shortName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      gender.printName.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || gender.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Add dialog handlers
  const handleAddOpen = () => {
    const nextDisplayOrder = genders.length > 0 
      ? Math.max(...genders.map(g => g.displayOrder)) + 1 
      : 1;
    setAddForm({ ...emptyGender, displayOrder: nextDisplayOrder });
    setIsAddOpen(true);
  };

  const handleAddChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setAddForm({ ...addForm, [e.target.id]: e.target.value });
  };

  const handleAddStatusChange = (value: "active" | "inactive") => {
    setAddForm({ ...addForm, status: value });
  };

  const handleAddSave = async () => {
    try {
      // Set auth header
      const config = {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      };
      
      const response = await axios.post(
        'http://localhost:5000/api/admin/master/genders', 
        addForm, 
        config
      );
      
      if (response.data.success) {
        // Add new gender to local state
        setGenders([...genders, response.data.gender]);
        setIsAddOpen(false);
        toast.success('Gender added successfully');
      }
    } catch (err: any) {
      console.error('Error adding gender:', err);
      toast.error(err.response?.data?.message || 'Failed to add gender');
    }
  };

  // Edit dialog handlers
  const handleEdit = (gender: Gender) => {
    setSelectedGender(gender);
    setEditForm({ 
      fullName: gender.fullName,
      shortName: gender.shortName,
      printName: gender.printName,
      displayOrder: gender.displayOrder,
      description: gender.description,
      status: gender.status
    });
    setIsEditOpen(true);
  };
  
  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setEditForm({ ...editForm, [e.target.id]: e.target.value });
  };
  
  const handleEditStatusChange = (value: "active" | "inactive") => {
    setEditForm({ ...editForm, status: value });
  };
  
  const handleEditSave = async () => {
    if (!selectedGender) return;
    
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
      
      console.log('Selected gender ID:', selectedGender._id);
      console.log('Update data being sent:', updateData);
      
      const response = await axios.put(
        `http://localhost:5000/api/admin/master/genders/${selectedGender._id}`, 
        updateData, 
        config
      ).catch(error => {
        console.log('Axios error details:', error.response?.data || error.message);
        console.log('Full error object:', error);
        throw error;
      });
      
      console.log('Server response:', response.data);
      
      if (response.data.success) {
        // Update gender in local state with the returned data
        const updatedGenders = genders.map(g => 
          g._id === selectedGender._id ? response.data.gender : g
        );
        
        // Sort by display order
        const sortedGenders = [...updatedGenders].sort((a, b) => 
          (a.displayOrder || 0) - (b.displayOrder || 0)
        );
        
        setGenders(sortedGenders);
        setIsEditOpen(false);
        toast.success('Gender updated successfully');
      } else {
        toast.error(response.data.message || 'Failed to update gender');
      }
    } catch (err: any) {
      console.error('Error updating gender:', err);
      const errorDetails = err.response?.data || {};
      console.error('Error details:', errorDetails);
      toast.error(errorDetails.message || 'Failed to update gender');
    }
  };

  // View dialog handler
  const handleView = (gender: Gender) => {
    setSelectedGender(gender);
    setIsViewOpen(true);
  };

  return (
    <div >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-[hsl(var(--theme-dark))] text-2xl font-semibold">Gender Master</CardTitle>
              <CardDescription>Manage gender types</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search genders..."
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
              <Button onClick={handleAddOpen} className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white">
                <Plus className="mr-2 h-4 w-4" />
                Add Gender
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
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Full Name</TableHead>
                  <TableHead>Short Name</TableHead>
                  <TableHead>Print Name</TableHead>
                  <TableHead>Display Order</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGenders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                      No genders found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredGenders.map((gender) => (
                    <TableRow key={gender._id}>
                      <TableCell>{gender.fullName}</TableCell>
                      <TableCell>{gender.shortName}</TableCell>
                      <TableCell>{gender.printName}</TableCell>
                      <TableCell>{gender.displayOrder}</TableCell>
                      <TableCell>{gender.description}</TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            gender.status === "active"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {gender.status}
                        </span>
                      </TableCell>
                      <TableCell className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleView(gender)}
                          className="h-7 px-2 border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white"
                        >
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(gender)}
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
          )}
        </CardContent>
      </Card>

      {/* Add Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Add New Gender</DialogTitle>
            <DialogDescription>Enter details for the new gender</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="fullName" className="text-right">Full Name</Label>
              <Input id="fullName" value={addForm.fullName} onChange={handleAddChange} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="shortName" className="text-right">Short Name</Label>
              <Input id="shortName" value={addForm.shortName} onChange={handleAddChange} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="printName" className="text-right">Print Name</Label>
              <Input id="printName" value={addForm.printName} onChange={handleAddChange} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="displayOrder" className="text-right">Display Order</Label>
              <Input id="displayOrder" type="number" value={addForm.displayOrder} onChange={handleAddChange} className="col-span-3" readOnly />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">Description</Label>
              <Input id="description" value={addForm.description} onChange={handleAddChange} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">Status</Label>
              <Select 
                value={addForm.status} 
                onValueChange={(value: "active" | "inactive") => handleAddStatusChange(value)}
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
            <Button onClick={handleAddSave} className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white">Add Gender</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">View Gender</DialogTitle>
          </DialogHeader>
          {selectedGender && (
            <div className="grid gap-6 pt-4">
              <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Gender Name</h4>
                    <p className="mt-1">{selectedGender.fullName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Short Name</h4>
                    <p className="mt-1">{selectedGender.shortName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Print Name</h4>
                    <p className="mt-1">{selectedGender.printName}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Display Order</h4>
                    <p className="mt-1">{selectedGender.displayOrder}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Description</h4>
                    <p className="mt-1">{selectedGender.description}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Status</h4>
                    <span className={`mt-1 inline-block px-2 py-1 rounded-full text-xs ${selectedGender.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{selectedGender.status}</span>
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
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Edit Gender</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="fullName">Full Name</Label>
              <Input id="fullName" value={editForm.fullName} onChange={handleEditChange} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="shortName">Short Name</Label>
              <Input id="shortName" value={editForm.shortName} onChange={handleEditChange} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="printName">Print Name</Label>
              <Input id="printName" value={editForm.printName} onChange={handleEditChange} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="displayOrder">Display Order</Label>
              <Input id="displayOrder" type="number" value={editForm.displayOrder} onChange={handleEditChange} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="description">Description</Label>
              <Input id="description" value={editForm.description} onChange={handleEditChange} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="status">Status</Label>
              <Select 
                value={editForm.status} 
                onValueChange={(value: "active" | "inactive") => handleEditStatusChange(value)}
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
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsEditOpen(false)} className="border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]">Cancel</Button>
            <Button onClick={handleEditSave} className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white">Save Changes</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default function WrappedGender() {
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || 'admin@demo.com';

  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <GenderComponent />
    </DashboardLayout>
  );
}
