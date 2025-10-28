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
import { Plus, Search, Eye, Pencil, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DashboardLayout from '@/components/layout/DashboardLayout';

interface Category {
  _id: string;
  fullName: string;
  shortName: string;
  printName: string;
  displayOrder: number;
  description: string;
  status: "active" | "inactive";
}

const emptyCategory: Omit<Category, "_id"> = {
  fullName: "",
  shortName: "",
  printName: "",
  displayOrder: 0,
  description: "",
  status: "active",
};

const CategoryComponent: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [addForm, setAddForm] = useState<Omit<Category, "_id">>(emptyCategory);
  const [editForm, setEditForm] = useState<Omit<Category, "_id">>(emptyCategory);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  const userType = localStorage.getItem('userType') || 'Admin';
  const token = localStorage.getItem('token') || '';

  // Fetch categories from database
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        // Set auth header
        const config = {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          }
        };
        
        const response = await axios.get('http://localhost:5000/api/admin/master/categories', config);
        
        console.log('Categories fetch response:', response.data);
        
        if (response.data.success) {
          // Sort categories by display order
          const sortedCategories = [...response.data.categories].sort((a, b) => 
            (a.displayOrder || 0) - (b.displayOrder || 0)
          );
          
          setCategories(sortedCategories);
        } else {
          setError('Failed to fetch category data');
        }
      } catch (err: any) {
        console.error('Error fetching categories:', err);
        setError(err.response?.data?.message || 'Failed to load category data');
        toast.error('Error loading category data');
      } finally {
        setLoading(false);
      }
    };
    
    fetchCategories();
  }, [token]);

  // Filter categories based on search query and status
  const filteredCategories = categories.filter(category => {
    const matchesSearch =
      category.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.shortName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      category.printName?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus =
      statusFilter === "all" || category.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Add dialog handlers
  const handleAddOpen = () => {
    const nextDisplayOrder = categories.length > 0 
      ? Math.max(...categories.map(b => b.displayOrder)) + 1 
      : 1;
    setAddForm({ ...emptyCategory, displayOrder: nextDisplayOrder });
    setIsAddOpen(true);
  };

  const handleAddChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setAddForm({ ...addForm, [e.target.id]: e.target.value });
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
        'http://localhost:5000/api/admin/master/categories', 
        addForm, 
        config
      );
      
      if (response.data.success) {
        // Add new category to local state
        setCategories([...categories, response.data.category]);
        setIsAddOpen(false);
        toast.success('Category added successfully');
      }
    } catch (err: any) {
      console.error('Error adding category:', err);
      toast.error(err.response?.data?.message || 'Failed to add category');
    }
  };

  // Edit dialog handlers
  const handleEdit = (category: Category) => {
    setSelectedCategory(category);
    setEditForm({ 
      fullName: category.fullName,
      shortName: category.shortName,
      printName: category.printName, 
      displayOrder: category.displayOrder,
      description: category.description,
      status: category.status
    });
    setIsEditOpen(true);
  };
  
  const handleEditChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setEditForm({ ...editForm, [e.target.id]: e.target.value });
  };
  
  const handleEditSave = async () => {
    if (!selectedCategory) return;
    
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
      
      console.log('Selected category ID:', selectedCategory._id);
      console.log('Update data being sent:', updateData);
      
      const response = await axios.put(
        `http://localhost:5000/api/admin/master/categories/${selectedCategory._id}`, 
        updateData, 
        config
      ).catch(error => {
        console.log('Axios error details:', error.response?.data || error.message);
        console.log('Full error object:', error);
        throw error;
      });
      
      console.log('Server response:', response.data);
      
      if (response.data.success) {
        // Update category in local state with the returned data
        const updatedCategories = categories.map(c => 
          c._id === selectedCategory._id ? response.data.category : c
        );
        
        // Sort by display order
        const sortedCategories = [...updatedCategories].sort((a, b) => 
          (a.displayOrder || 0) - (b.displayOrder || 0)
        );
        
        setCategories(sortedCategories);
        setIsEditOpen(false);
        toast.success('Category updated successfully');
      } else {
        toast.error(response.data.message || 'Failed to update category');
      }
    } catch (err: any) {
      console.error('Error updating category:', err);
      const errorDetails = err.response?.data || {};
      console.error('Error details:', errorDetails);
      toast.error(errorDetails.message || 'Failed to update category');
    }
  };

  // View dialog handler
  const handleView = (category: Category) => {
    setSelectedCategory(category);
    setIsViewOpen(true);
  };

  return (
    <div >
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-[hsl(var(--theme-dark))]">Category Master</CardTitle>
              <CardDescription>Manage category information</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search categories..."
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
                Add Category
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
                {filteredCategories.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-gray-500 py-8">
                      No categories found
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCategories.map((category) => (
                    <TableRow key={category._id}>
                      <TableCell>{category.fullName}</TableCell>
                      <TableCell>{category.shortName}</TableCell>
                      <TableCell>{category.printName}</TableCell>
                      <TableCell>{category.displayOrder}</TableCell>
                      <TableCell>{category.description}</TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded-full text-xs ${
                            category.status === "active"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {category.status}
                        </span>
                      </TableCell>
                      <TableCell className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleView(category)}
                          className="h-7 px-2 border-[hsl(var(--theme-dark))] text-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white"
                        >
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(category)}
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

      {/* Add Category Dialog */}
      <Dialog open={isAddOpen} onOpenChange={setIsAddOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Category</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={addForm.fullName}
                onChange={handleAddChange}
                placeholder="Enter full name"
              />
            </div>
            <div>
              <Label htmlFor="shortName">Short Name</Label>
              <Input
                id="shortName"
                value={addForm.shortName}
                onChange={handleAddChange}
                placeholder="Enter short name"
              />
            </div>
            <div>
              <Label htmlFor="printName">Print Name</Label>
              <Input
                id="printName"
                value={addForm.printName}
                onChange={handleAddChange}
                placeholder="Enter print name"
              />
            </div>
            <div>
              <Label htmlFor="displayOrder">Display Order</Label>
              <Input
                id="displayOrder"
                type="number"
                value={addForm.displayOrder}
                onChange={handleAddChange}
                placeholder="Enter display order"
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={addForm.description}
                onChange={handleAddChange}
                placeholder="Enter description"
              />
            </div>
            <div>
              <Label htmlFor="status">Status</Label>
              <Select
                value={addForm.status}
                onValueChange={(value: "active" | "inactive") => setAddForm({ ...addForm, status: value })}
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
          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsAddOpen(false)}
              className="text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </Button>
            <Button
              onClick={handleAddSave}
              className="bg-[hsl(var(--theme-dark))] text-white hover:bg-[hsl(var(--theme-medium))]"
            >
              Save Category
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Edit Category Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Category</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            <div>
              <Label htmlFor="fullName">Full Name</Label>
              <Input
                id="fullName"
                value={editForm.fullName}
                onChange={handleEditChange}
                placeholder="Enter full name"
              />
            </div>
            <div>
              <Label htmlFor="shortName">Short Name</Label>
              <Input
                id="shortName"
                value={editForm.shortName}
                onChange={handleEditChange}
                placeholder="Enter short name"
              />
            </div>
            <div>
              <Label htmlFor="printName">Print Name</Label>
              <Input
                id="printName"
                value={editForm.printName}
                onChange={handleEditChange}
                placeholder="Enter print name"
              />
            </div>
            <div>
              <Label htmlFor="displayOrder">Display Order</Label>
              <Input
                id="displayOrder"
                type="number"
                value={editForm.displayOrder}
                onChange={handleEditChange}
                placeholder="Enter display order"
              />
            </div>
            <div>
              <Label htmlFor="description">Description</Label>
              <Input
                id="description"
                value={editForm.description}
                onChange={handleEditChange}
                placeholder="Enter description"
              />
            </div>
            <div>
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
          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsEditOpen(false)}
              className="text-gray-700 hover:bg-gray-100"
            >
              Cancel
            </Button>
            <Button
              onClick={handleEditSave}
              className="bg-[hsl(var(--theme-dark))] text-white hover:bg-[hsl(var(--theme-medium))]"
            >
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* View Category Dialog */}
      <Dialog open={isViewOpen} onOpenChange={setIsViewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Category Details</DialogTitle>
          </DialogHeader>
          <div className="grid gap-4">
            {selectedCategory && (
              <>
                <div>
                  <Label>Full Name</Label>
                  <p className="mt-1 text-gray-700">{selectedCategory.fullName}</p>
                </div>
                <div>
                  <Label>Short Name</Label>
                  <p className="mt-1 text-gray-700">{selectedCategory.shortName}</p>
                </div>
                <div>
                  <Label>Print Name</Label>
                  <p className="mt-1 text-gray-700">{selectedCategory.printName}</p>
                </div>
                <div>
                  <Label>Display Order</Label>
                  <p className="mt-1 text-gray-700">{selectedCategory.displayOrder}</p>
                </div>
                <div>
                  <Label>Description</Label>
                  <p className="mt-1 text-gray-700">{selectedCategory.description}</p>
                </div>
                <div>
                  <Label>Status</Label>
                  <span
                    className={`inline-block px-2 py-1 rounded-full text-xs ${
                      selectedCategory.status === "active"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    }`}
                  >
                    {selectedCategory.status}
                  </span>
                </div>
              </>
            )}
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <Button
              variant="outline"
              onClick={() => setIsViewOpen(false)}
              className="text-gray-700 hover:bg-gray-100"
            >
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default function WrappedCategory() {
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || 'admin@demo.com';

  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <CategoryComponent />
    </DashboardLayout>
  );
}
