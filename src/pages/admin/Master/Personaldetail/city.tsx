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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { DialogContent } from "@/components/ui/dialog";
import DashboardLayout from '@/components/layout/DashboardLayout';

interface City {
  _id: string;
  fullName: string;
  shortName: string;
  printName: string;
  code: string;
  state: string;
  displayOrder: number;
  description: string;
  status: "active" | "inactive";
}

const emptyCity: Omit<City, "_id"> = {
  fullName: "",
  shortName: "",
  printName: "",
  code: "",
  state: "",
  displayOrder: 0,
  description: "",
  status: "active",
};

const CityComponent: React.FC = () => {
  const [cities, setCities] = useState<City[]>([]);
  const [selectedCity, setSelectedCity] = useState<City | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [addForm, setAddForm] = useState<Omit<City, "_id">>(emptyCity);
  const [editForm, setEditForm] = useState<Omit<City, "_id">>(emptyCity);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const userType = localStorage.getItem('userType') || 'Admin';
  const token = localStorage.getItem('token') || '';

  // Fetch cities from database
  useEffect(() => {
    const fetchCities = async () => {
      try {
        setLoading(true);
        // Set auth header
        const config = {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };
        
        const response = await axios.get('http://localhost:5000/api/admin/master/cities', config);
        
        console.log('Cities fetch response:', response.data);
        
        if (response.data.success) {
          // Sort cities by display order
          const sortedCities = [...response.data.cities].sort((a, b) => 
            (a.displayOrder || 0) - (b.displayOrder || 0)
          );
          
          setCities(sortedCities);
        } else {
          setError('Failed to fetch city data');
        }
      } catch (err: any) {
        console.error('Error fetching cities:', err);
        setError(err.response?.data?.message || 'Failed to load city data');
        toast.error('Error loading city data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchCities();
  }, [token]);

  // Filter cities based on search query and status
  const filteredCities = cities.filter(city => {
    const matchesSearch =
      city.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      city.shortName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      city.printName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      city.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      city.state?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || city.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Add dialog handlers
  const handleAddOpen = () => {
    const nextDisplayOrder = cities.length > 0 
      ? Math.max(...cities.map(city => city.displayOrder)) + 1 
      : 1;
    setAddForm({ ...emptyCity, displayOrder: nextDisplayOrder });
    setIsAddOpen(true);
  };
  
  const handleAddChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setAddForm({ ...addForm, [e.target.id]: e.target.value });
  };
  
  const handleAddStatusChange = (value: string) => {
    setAddForm({ ...addForm, status: value as "active" | "inactive" });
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
        'http://localhost:5000/api/admin/master/cities', 
        addForm, 
        config
      );
      
      if (response.data.success) {
        // Add new city to local state
        setCities([...cities, response.data.city]);
        setIsAddOpen(false);
        toast.success('City added successfully');
      }
    } catch (err: any) {
      console.error('Error adding city:', err);
      toast.error(err.response?.data?.message || 'Failed to add city');
    }
  };

  // Edit dialog handlers
  const handleEdit = (city: City) => {
    setSelectedCity(city);
    setEditForm({ 
      fullName: city.fullName,
      shortName: city.shortName,
      printName: city.printName,
      code: city.code,
      state: city.state,
      displayOrder: city.displayOrder,
      description: city.description,
      status: city.status
    });
    setIsEditOpen(true);
  };
  
  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setEditForm({ ...editForm, [e.target.id]: e.target.value });
  };
  
  const handleEditStatusChange = (value: string) => {
    setEditForm({ ...editForm, status: value as "active" | "inactive" });
  };
  
  const handleEditSave = async () => {
    if (!selectedCity) return;
    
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
      
      console.log('Selected city ID:', selectedCity._id);
      console.log('Update data being sent:', updateData);
      
      const response = await axios.put(
        `http://localhost:5000/api/admin/master/cities/${selectedCity._id}`, 
        updateData, 
        config
      ).catch(error => {
        console.log('Axios error details:', error.response?.data || error.message);
        console.log('Full error object:', error);
        throw error;
      });
      
      console.log('Server response:', response.data);
      
      if (response.data.success) {
        // Update city in local state with the returned data
        const updatedCities = cities.map(c => 
          c._id === selectedCity._id ? response.data.city : c
        );
        
        // Sort by display order
        const sortedCities = [...updatedCities].sort((a, b) => 
          (a.displayOrder || 0) - (b.displayOrder || 0)
        );
        
        setCities(sortedCities);
        setIsEditOpen(false);
        toast.success('City updated successfully');
      } else {
        toast.error(response.data.message || 'Failed to update city');
      }
    } catch (err: any) {
      console.error('Error updating city:', err);
      const errorDetails = err.response?.data || {};
      console.error('Error details:', errorDetails);
      toast.error(errorDetails.message || 'Failed to update city');
    }
  };

  // View dialog handler
  const handleView = (city: City) => {
    setSelectedCity(city);
    setIsViewOpen(true);
  };

  return (
    <div >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-[hsl(var(--theme-dark))] text-2xl font-semibold">City Master</CardTitle>
              <CardDescription>Manage city information</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search cities..."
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
              <Button onClick={handleAddOpen} className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white">
                <Plus className="mr-2 h-4 w-4" />
                Add City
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
                    <TableHead>State</TableHead>
                    <TableHead>Display Order</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCities.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center text-gray-500 py-8">
                        No cities found
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredCities.map((city) => (
                      <TableRow key={city._id}>
                        <TableCell>{city.fullName}</TableCell>
                        <TableCell>{city.shortName}</TableCell>
                        <TableCell>{city.printName}</TableCell>
                        <TableCell>{city.code}</TableCell>
                        <TableCell>{city.state}</TableCell>
                        <TableCell>{city.displayOrder}</TableCell>
                        <TableCell>{city.description}</TableCell>
                        <TableCell>
                          <span
                            className={`px-2 py-1 rounded-full text-xs ${
                              city.status === "active"
                                ? "bg-green-100 text-green-800"
                                : "bg-red-100 text-red-800"
                            }`}
                          >
                            {city.status}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            <Button variant="outline" size="sm" className="h-7 px-2 border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white" onClick={() => handleView(city)}>
                              <Eye className="h-3 w-3" />
                            </Button>
                            <Button variant="outline" size="sm" className="h-7 px-2 border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white" onClick={() => handleEdit(city)}>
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
        <DialogContent className="max-w-lg px-6 py-6">
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Add City</DialogTitle>
            <DialogDescription>Enter details for the new city</DialogDescription>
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
              <Label htmlFor="code" className="text-right">Code</Label>
              <Input id="code" value={addForm.code} onChange={handleAddChange} className="col-span-3" />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="state" className="text-right">State</Label>
              <Input id="state" value={addForm.state} onChange={handleAddChange} className="col-span-3" />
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
              <Select onValueChange={handleAddStatusChange} defaultValue={addForm.status}>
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
            <Button type="button" variant="outline" onClick={() => setIsAddOpen(false)} className="border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))]">Cancel</Button>
            <Button onClick={handleAddSave} className="bg-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-medium))] text-white">Add</Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">Edit City</DialogTitle>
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
              <Label htmlFor="code">Code</Label>
              <Input id="code" value={editForm.code} onChange={handleEditChange} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="state">State</Label>
              <Input id="state" value={editForm.state} onChange={handleEditChange} />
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
                onValueChange={(value: "active" | "inactive") => setEditForm({ ...editForm, status: value })}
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

      {/* View Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-[hsl(var(--theme-dark))]">City Details</DialogTitle>
          </DialogHeader>
          {selectedCity && (
            <div className="grid gap-6 pt-4">
              <div className="grid grid-cols-2 gap-x-12 gap-y-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Full Name</h4>
                    <p className="mt-1">{selectedCity.fullName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Short Name</h4>
                    <p className="mt-1">{selectedCity.shortName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Print Name</h4>
                    <p className="mt-1">{selectedCity.printName}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Code</h4>
                    <p className="mt-1">{selectedCity.code}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">State</h4>
                    <p className="mt-1">{selectedCity.state}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Display Order</h4>
                    <p className="mt-1">{selectedCity.displayOrder}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Description</h4>
                    <p className="mt-1">{selectedCity.description}</p>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-[hsl(var(--theme-dark))]">Status</h4>
                    <span className={`mt-1 inline-block px-2 py-1 rounded-full text-xs ${selectedCity.status === "active" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{selectedCity.status}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default function WrappedCity() {
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || 'admin@demo.com';

  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <CityComponent />
    </DashboardLayout>
  );
}
