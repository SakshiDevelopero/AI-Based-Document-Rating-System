import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
    Building, 
    Calendar, 
    ExternalLink, 
    MapPin, 
    Search, 
    Users, 
    X, 
    MoreVertical, 
    Pencil, 
    Trash,
    FileText,
    Mail,
    Edit,
    ChartLine,
    Briefcase,
    Eye,
    Check
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import DashboardLayout from '@/components/layout/DashboardLayout';
import { SidebarItem } from '@/types';
import Papa from 'papaparse';


// --- Interfaces from your code ---
interface AddCompanyFormData {
    name: string;
    position: string;
    package: string;
    date: string;
    applicationDeadline: string;
    eligibility: {
        cgpa: number;
        backlogs: number;
        branches: string[];
        yearOfPassing: string;
        requiredYear: string;
        requiredSemester: string;
    };
    jobType: 'full-time' | 'part-time' | 'internship';
    workLocation: 'remote' | 'hybrid' | 'onsite';
    locationDetails: string;
    jobDescription: string;
    requiredSkills: string[];
    additionalInfo: string;
    links?: string[];
}

interface Company {
    id: string;
    name: string;
    position: string;
    package: string;
    date: string;
    status: 'upcoming' | 'ongoing' | 'completed';
    applicationDeadline: string;
    eligibility: {
        cgpa: number;
        backlogs: number;
        branches: string[];
        yearOfPassing: string;
        requiredYear: string;
        requiredSemester: string;
    };
    jobType: 'full-time' | 'part-time' | 'internship';
    workLocation: 'remote' | 'hybrid' | 'onsite';
    locationDetails: string;
    jobDescription: string;
    requiredSkills: string[];
    additionalInfo: string;
    rounds?: {
        id: string;
        name: string;
        date: string;
        time: string;
        venue: string;
        status: 'pending' | 'completed';
    }[];
    links?: string[];
}

interface StudentApplication {
    id: string;
    studentName: string;
    studentId: string;
    branch: string;
    cgpa: number;
    companyName: string;
    position: string;
    applicationDate: string;
    status: 'ongoing' | 'shortlisted' | 'registered' | 'waitlisted' | 'rejected';
    roundStatus: {
        aptitude: 'pending' | 'qualified' | 'disqualified';
        gd: 'pending' | 'qualified' | 'disqualified';
        coding: 'pending' | 'qualified' | 'disqualified';
        hr: 'pending' | 'qualified' | 'disqualified';
    };
    resume: string;
}

interface PlacementDrive {
    id: string;
    companyName: string;
    companyPosition: string;
    companyPackage: string;
    eligibility: {
        cgpa: number;
        backlogs: number;
        branches: string[];
        yearOfPassing: string;
    };
    jobType: 'full-time' | 'part-time' | 'internship';
    workLocation: 'remote' | 'hybrid' | 'onsite';
    date: string;
    venue: string;
    registeredStudents: number;
    status: 'upcoming' | 'ongoing' | 'completed';
    rounds: {
        id: string;
        name: string;
        date: string;
        time: string;
        venue: string;
        status: 'pending' | 'completed';
    }[];
    registrationDeadline: string;
    description: string;
    requirements: string;
    contactPerson: string;
    contactEmail: string;
    maxRegistrations: number;
}

const useCompany = () => {
    const [companies, setCompanies] = useState<Company[]>([]);
    const [applications, setApplications] = useState<StudentApplication[]>([]);

    // Load both companies and applications
    useEffect(() => {
        const storedCompanies = localStorage.getItem('companies');
        const storedApplications = localStorage.getItem('studentApplications'); // Changed to match student side key
        
        let parsedCompanies = [];
        try {
          parsedCompanies = JSON.parse(storedCompanies);
        } catch (error) {
          console.error('Error parsing companies data:', error);
        }
        
        if (storedCompanies) setCompanies(parsedCompanies);
        if (storedApplications) setApplications(JSON.parse(storedApplications));
    }, []);

    const addCompany = (data: AddCompanyFormData) => {
        const newCompany: Company = {
            id: Date.now().toString(),
            ...data,
            status: 'upcoming',
            rounds: []
        };
        setCompanies(prev => {
            const updated = [...prev, newCompany];
            localStorage.setItem('companies', JSON.stringify(updated));
            return updated;
        });
    };

    const updateCompany = (id: string, data: AddCompanyFormData) => {
        setCompanies(prev => {
            const updated = prev.map(company =>
                company.id === id ? { ...company, ...data } : company
            );
            localStorage.setItem('companies', JSON.stringify(updated));
            return updated;
        });
    };

    const deleteCompany = (id: string) => {
        setCompanies(prev => {
            const updated = prev.filter(company => company.id !== id);
            localStorage.setItem('companies', JSON.stringify(updated));
            // Also delete related applications
            const updatedApps = applications.filter(app => app.companyName !== id);
            localStorage.setItem('studentApplications', JSON.stringify(updatedApps));
            setApplications(updatedApps);
            return updated;
        });
    };

    const updateApplication = (id: string, data: Partial<StudentApplication>) => {
        setApplications(prev => {
            const updated = prev.map(app =>
                app.id === id ? { ...app, ...data } : app
            );
            localStorage.setItem('studentApplications', JSON.stringify(updated));
            return updated;
        });
    };

    return {
        companies,
        applications,
        addCompany,
        updateCompany,
        deleteCompany,
        updateApplication
    };
};

export default function UploadCompany() {
    const navigate = useNavigate();
    const location = useLocation();
    const { 
        companies, 
        applications, 
        addCompany, 
        updateCompany, 
        deleteCompany, 
        updateApplication 
    } = useCompany();
    
    // State declarations
    const [activeTab, setActiveTab] = useState('overview');
    const [showAddCompanyModal, setShowAddCompanyModal] = useState(false);
    const [showEditCompanyModal, setShowEditCompanyModal] = useState(false);
    const [showScheduleDriveModal, setShowScheduleDriveModal] = useState(false);
    const [showCompanyDetails, setShowCompanyDetails] = useState(false);
    const [showStudentModal, setShowStudentModal] = useState(false);
    const [showDriveModal, setShowDriveModal] = useState(false);
    const [showManageApplicationsModal, setShowManageApplicationsModal] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
    const [selectedStudent, setSelectedStudent] = useState<StudentApplication | null>(null);
    const [selectedDrive, setSelectedDrive] = useState<PlacementDrive | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedApplications, setSelectedApplications] = useState<string[]>([]);
    const [userEmail, setUserEmail] = useState('');

    // Add authentication check
    useEffect(() => {
        const storedUserType = localStorage.getItem('userType');
        const storedUserEmail = localStorage.getItem('userEmail');
        
        if (!storedUserType || storedUserType !== 'staff') {
            navigate('/login');
            return;
        }
        
        setUserEmail(storedUserEmail || '');
    }, [navigate]);

    // Add data persistence
    useEffect(() => {
        if (companies.length > 0) {
            localStorage.setItem('companies', JSON.stringify(companies));
        }
    }, [companies]);

    // Refresh companies list when it changes
    useEffect(() => {
        console.log('Companies list updated:', companies);
    }, [companies]);

    // Component definitions
    const CompanyDetailsModal = ({ isOpen, onClose, company, onEdit }: {
        isOpen: boolean;
        onClose: () => void;
        company: Company | null;
        onEdit: () => void;
    }) => {
        if (!company) return null;

        return (
            <Dialog open={isOpen} onOpenChange={onClose}>
                <DialogContent className="max-w-4xl !rounded-xl !shadow-2xl">
                    <DialogHeader>
                        <DialogTitle className="text-lg text-[hsl(var(--theme-dark))]">Company Details</DialogTitle>
                        <DialogDescription className="text-xs text-[hsl(var(--theme-dark))]">
                            View and edit company details
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            <div>
                                <Label className="text-xs text-[hsl(var(--theme-dark))]">Company Name</Label>
                                <p className="text-gray-700">{company.name}</p>
                            </div>
                            <div>
                                <Label className="text-xs text-[hsl(var(--theme-dark))]">Position</Label>
                                <p className="text-gray-700">{company.position}</p>
                            </div>
                            <div>
                                <Label className="text-xs text-[hsl(var(--theme-dark))]">Package (LPA)</Label>
                                <p className="text-gray-700">{company.package}</p>
                            </div>
                            <div>
                                <Label className="text-xs text-[hsl(var(--theme-dark))]">Drive Date</Label>
                                <p className="text-gray-700">{company.date}</p>
                            </div>
                            <div>
                                <Label className="text-xs text-[hsl(var(--theme-dark))]">Application Deadline</Label>
                                <p className="text-gray-700">{company.applicationDeadline}</p>
                            </div>
                            <div>
                                <Label className="text-xs text-[hsl(var(--theme-dark))]">Status</Label>
                                <Badge variant="outline" className={`bg-${getStatusColor(company.status)}`.toLowerCase()}>
                                    {company.status.toUpperCase()}
                                </Badge>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h3 className="font-semibold text-[hsl(var(--theme-dark))]">Eligibility Criteria</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div>
                                    <Label className="text-xs text-[hsl(var(--theme-dark))]">Minimum CGPA</Label>
                                    <p className="text-gray-700">{company.eligibility.cgpa}</p>
                                </div>
                                <div>
                                    <Label className="text-xs text-[hsl(var(--theme-dark))]">Maximum Backlogs</Label>
                                    <p className="text-gray-700">{company.eligibility.backlogs}</p>
                                </div>
                                <div>
                                    <Label className="text-xs text-[hsl(var(--theme-dark))]">Allowed Branches</Label>
                                    <p className="text-gray-700">{company.eligibility.branches.join(', ')}</p>
                                </div>
                                <div>
                                    <Label className="text-xs text-[hsl(var(--theme-dark))]">Year of Passing</Label>
                                    <p className="text-gray-700">{company.eligibility.yearOfPassing}</p>
                                </div>
                                <div>
                                    <Label className="text-xs text-[hsl(var(--theme-dark))]">Required Year</Label>
                                    <p className="text-gray-700">{company.eligibility.requiredYear}</p>
                                </div>
                                <div>
                                    <Label className="text-xs text-[hsl(var(--theme-dark))]">Required Semester</Label>
                                    <p className="text-gray-700">{company.eligibility.requiredSemester}</p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <h3 className="font-semibold text-[hsl(var(--theme-dark))]">Job Details</h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                <div>
                                    <Label className="text-xs text-[hsl(var(--theme-dark))]">Job Type</Label>
                                    <p className="text-gray-700">{company.jobType.toUpperCase()}</p>
                                </div>
                                <div>
                                    <Label className="text-xs text-[hsl(var(--theme-dark))]">Work Location</Label>
                                    <p className="text-gray-700">{company.workLocation.toUpperCase()}</p>
                                </div>
                                <div>
                                    <Label className="text-xs text-[hsl(var(--theme-dark))]">Location Details</Label>
                                    <p className="text-gray-700">{company.locationDetails}</p>
                                </div>
                                <div className="lg:col-span-3">
                                    <Label className="text-xs text-[hsl(var(--theme-dark))]">Job Description</Label>
                                    <p className="text-gray-700">{company.jobDescription}</p>
                                </div>
                                <div className="lg:col-span-3">
                                    <Label className="text-xs text-[hsl(var(--theme-dark))]">Required Skills</Label>
                                    <p className="text-gray-700">{company.requiredSkills.join(', ')}</p>
                                </div>
                                <div className="lg:col-span-3">
                                    <Label className="text-xs text-[hsl(var(--theme-dark))]">Additional Information</Label>
                                    <p className="text-gray-700">{company.additionalInfo}</p>
                                </div>
                                <div className="lg:col-span-3">
                                    <Label className="text-xs text-[hsl(var(--theme-dark))]">Important Links</Label>
                                    <div className="space-y-1">
                                        {company.links?.map((link: string, index: number) => (
                                            <a key={index} href={link} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800">
                                                {link}
                                            </a>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onClose} className="h-8 px-3 text-xs text-[hsl(var(--theme-dark))] border border-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white">
                                Close
                            </Button>
                            <Button type="button" onClick={onEdit} className="bg-[hsl(var(--theme-primary))] hover:bg-[hsl(var(--theme-medium))] h-8 px-4 text-xs text-white">
                                Edit
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>
        );
    };

    // Improve filtering
    const filteredCompanies = React.useMemo(() => {
        return companies.filter(company => {
            const matchesSearch = 
                company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                company.position.toLowerCase().includes(searchQuery.toLowerCase()) ||
                company.jobType.toLowerCase().includes(searchQuery.toLowerCase());
            const matchesStatus = statusFilter === 'all' || company.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [companies, searchQuery, statusFilter]);

    // Add bulk actions
    const handleBulkDelete = () => {
        if (selectedApplications.length === 0) {
            toast.error('Please select applications to delete');
            return;
        }
        
        selectedApplications.forEach(id => {
            deleteCompany(id);
        });
        
        setSelectedApplications([]);
        toast.success(`Deleted ${selectedApplications.length} companies`);
    };

    // Add export functionality
    const handleExport = () => {
        const exportData = companies.map(company => ({
            'Company Name': company.name,
            'Position': company.position,
            'Package': company.package,
            'Status': company.status,
            'Job Type': company.jobType,
            'Location': company.workLocation,
            'Applications': applications.filter(app => app.companyName === company.id).length
        }));

        const csv = Papa.unparse(exportData);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'companies_export.csv';
        link.click();
    };

    // Event handlers
    const handleAddCompany = (data: AddCompanyFormData) => {
        addCompany(data);
        toast.success('Company added successfully');
        setShowAddCompanyModal(false);
    };

    const handleEditCompany = (data: AddCompanyFormData) => {
        if (!selectedCompany) return;
        updateCompany(selectedCompany.id, data);
        toast.success('Company updated successfully');
        setShowEditCompanyModal(false);
    };

    const handleDeleteCompany = (companyId: string) => {
        deleteCompany(companyId);
        toast.success('Company deleted successfully');
    };

    const handleUpdateDriveStatus = (driveId: string, roundIndex: number, newStatus: 'pending' | 'completed') => {
        if (!selectedDrive) return;
        const updatedRounds = [...selectedDrive.rounds];
        updatedRounds[roundIndex] = {
            ...updatedRounds[roundIndex],
            status: newStatus
        };
        
        // Update the drive with new rounds
        // This would typically call an API endpoint to update the drive status
        toast.success('Drive status updated successfully');
    };

    return (
        <DashboardLayout 
            userType="Staff"
            userEmail={userEmail}
            >
            <div className="container mx-auto p-6">
                <div className="flex justify-between items-center mb-6">
                    <h1 className="text-3xl font-bold">Manage Companies</h1>
                    <div className="flex gap-2">
                        <Button onClick={() => setShowAddCompanyModal(true)}>
                            Add Company
                        </Button>
                        <Button variant="outline" onClick={handleExport}>
                            Export Data
                        </Button>
                    </div>
                </div>

                <div className="flex gap-4 mb-6">
                    <div className="flex-1">
                        <Input
                            placeholder="Search companies..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full"
                        />
                    </div>
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="upcoming">Upcoming</SelectItem>
                            <SelectItem value="ongoing">Ongoing</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                    </Select>
                </div>

                <Tabs defaultValue="overview" value={activeTab} onValueChange={setActiveTab}>
                    <TabsList>
                        <TabsTrigger value="overview">Overview</TabsTrigger>
                        <TabsTrigger value="companies">Companies</TabsTrigger>
                        <TabsTrigger value="applications">Applications</TabsTrigger>
                        <TabsTrigger value="drives">Placement Drives</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview">
                        <div className="space-y-4">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Dashboard Overview</CardTitle>
                                    <CardDescription>Key metrics and statistics</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                        <Card>
                                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                <CardTitle className="text-sm font-medium">Total Companies</CardTitle>
                                                <Users className="h-4 w-4 text-muted-foreground" />
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-2xl font-bold">{companies.length}</div>
                                            </CardContent>
                                        </Card>
                                        <Card>
                                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                <CardTitle className="text-sm font-medium">Active Drives</CardTitle>
                                                <Building className="h-4 w-4 text-muted-foreground" />
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-2xl font-bold">{companies.filter(c => c.status === 'ongoing').length}</div>
                                            </CardContent>
                                        </Card>
                                        <Card>
                                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                <CardTitle className="text-sm font-medium">Applications</CardTitle>
                                                <FileText className="h-4 w-4 text-muted-foreground" />
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-2xl font-bold">{applications.length}</div>
                                            </CardContent>
                                        </Card>
                                        <Card>
                                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                <CardTitle className="text-sm font-medium">Students Registered</CardTitle>
                                                <ChartLine className="h-4 w-4 text-muted-foreground" />
                                            </CardHeader>
                                            <CardContent>
                                                <div className="text-2xl font-bold">{applications.filter(a => a.status === 'registered').length}</div>
                                            </CardContent>
                                        </Card>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>
                    </TabsContent>

                    <TabsContent value="companies">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredCompanies.map((company) => (
                                <Card key={company.id} className="group shadow-lg rounded-xl border border-gray-200 bg-white hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
                                    <CardHeader className="pb-3 border-b bg-gradient-to-r from-gray-50 to-white">
                                        <div className="flex items-center justify-between">
                                            <div className="space-y-0.5">
                                                <div className="flex items-center gap-2">
                                                    <Building className="h-4 w-4 text-blue-600" />
                                                    <CardTitle className="text-lg font-bold text-gray-900">{company.name}</CardTitle>
                                                </div>
                                                <CardDescription className="text-sm text-gray-600">{company.position}</CardDescription>
                                            </div>
                                            <Badge
                                                variant={company.status === 'completed' ? 'secondary' :
                                                       company.status === 'ongoing' ? 'default' : 'outline'}
                                            >
                                                {company.status}
                                            </Badge>
                                        </div>
                                    </CardHeader>
                                    <CardContent className="space-y-3 py-4">
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="flex items-center gap-1.5 text-gray-700">
                                                <Briefcase className="h-3.5 w-3.5 text-blue-600" />
                                                <span className="text-sm font-medium">Package:</span>
                                                <span className="text-sm text-gray-900">{company.package}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-gray-700">
                                                <MapPin className="h-3.5 w-3.5 text-blue-600" />
                                                <span className="text-sm font-medium">Location:</span>
                                                <span className="text-sm text-gray-900">{company.locationDetails}</span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-gray-700">
                                                <Calendar className="h-3.5 w-3.5 text-blue-600" />
                                                <span className="text-sm font-medium">Deadline:</span>
                                                <span className="text-sm text-gray-900">
                                                    {new Date(company.applicationDeadline).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1.5 text-gray-700">
                                                <Users className="h-3.5 w-3.5 text-blue-600" />
                                                <span className="text-sm font-medium">Applications:</span>
                                                <span className="text-sm text-gray-900">
                                                    {applications.filter(app => app.companyName === company.id).length}
                                                </span>
                                            </div>
                                        </div>

                                        {company.rounds && company.rounds.length > 0 && (
                                            <div className="mt-4">
                                                <h4 className="text-sm font-semibold mb-2">Drive Rounds:</h4>
                                                <div className="space-y-2">
                                                    {company.rounds.map((round) => (
                                                        <div key={round.id} className="flex items-center justify-between text-sm">
                                                            <span>{round.name}</span>
                                                            <Badge
                                                                variant={round.status === 'completed' ? 'default' : 'outline'}
                                                                className="text-xs"
                                                            >
                                                                {round.status}
                                                            </Badge>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </CardContent>
                                    <CardFooter className="flex justify-end gap-2 pt-2 border-t">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                setSelectedCompany(company);
                                                setShowCompanyDetails(true);
                                            }}
                                        >
                                            <Eye className="h-4 w-4 mr-1" />
                                            View
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => {
                                                setSelectedCompany(company);
                                                setShowEditCompanyModal(true);
                                            }}
                                        >
                                            <Pencil className="h-4 w-4 mr-1" />
                                            Edit
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="text-red-600 hover:text-red-700"
                                            onClick={() => handleDeleteCompany(company.id)}
                                        >
                                            <Trash className="h-4 w-4 mr-1" />
                                            Delete
                                        </Button>
                                    </CardFooter>
                                </Card>
                            ))}
                        </div>
                    </TabsContent>

                    <TabsContent value="applications">
                    <ApplicationsTab
                        applications={applications}
                        companies={companies}
                        onUpdateStatus={(id, status) => {
                            updateApplication(id, { status });
                            toast.success(`Application status updated to ${status}`);
                        }}
                    />
                </TabsContent>

                    <TabsContent value="drives">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-2xl font-semibold">Placement Drives</h2>
                            <Button onClick={() => setShowScheduleDriveModal(true)}>
                                <Calendar className="mr-2 h-4 w-4" />
                                Schedule Drive
                            </Button>
                        </div>

                        <div className="space-y-4">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Company Name</TableHead>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead>Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {companies.map((company) => (
                                        <TableRow key={company.id}>
                                            <TableCell>{company.name}</TableCell>
                                            <TableCell>{company.date}</TableCell>
                                            <TableCell>{company.locationDetails}</TableCell>
                                            <TableCell>
                                                <Badge variant={getStatusColor(company.status)}>
                                                    {company.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" size="icon">
                                                            <MoreVertical className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => {
                                                            setSelectedDrive({
                                                                id: company.id,
                                                                companyName: company.name,
                                                                companyPosition: company.position,
                                                                companyPackage: company.package,
                                                                eligibility: company.eligibility,
                                                                jobType: company.jobType,
                                                                workLocation: company.workLocation,
                                                                date: company.date,
                                                                venue: company.locationDetails,
                                                                registeredStudents: applications.filter(app => app.companyName === company.id).length,
                                                                status: company.status,
                                                                rounds: company.rounds || [],
                                                                registrationDeadline: company.applicationDeadline,
                                                                description: company.jobDescription,
                                                                requirements: company.requiredSkills.join(', '),
                                                                contactPerson: '', // Add appropriate value
                                                                contactEmail: '', // Add appropriate value
                                                                maxRegistrations: 0 // Add appropriate value
                                                            });
                                                            setShowDriveModal(true);
                                                        }}>
                                                            <Edit className="mr-2 h-4 w-4" />
                                                            Manage Drive
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </TabsContent>
                </Tabs>

                {/* Modals */}
                <AddCompanyModal
                    isOpen={showAddCompanyModal}
                    onClose={() => setShowAddCompanyModal(false)}
                    onSubmit={handleAddCompany}
                />

                <AddCompanyModal
                    isOpen={showEditCompanyModal}
                    onClose={() => setShowEditCompanyModal(false)}
                    onSubmit={handleEditCompany}
                    initialData={selectedCompany}
                />

                <CompanyDetailsModal
                    isOpen={showCompanyDetails}
                    onClose={() => setShowCompanyDetails(false)}
                    company={selectedCompany}
                    onEdit={() => {
                        setShowCompanyDetails(false);
                        setShowEditCompanyModal(true);
                    }}
                />

                <DriveManagementModal
                    isOpen={showDriveModal}
                    onClose={() => setShowDriveModal(false)}
                    drive={selectedDrive}
                    onUpdateStatus={handleUpdateDriveStatus}
                />
            </div>
        </DashboardLayout>
    );
}

// --- Paste all helper components and modals below as in your provided code ---
// ...

// AddCompanyModal component
const AddCompanyModal = ({ isOpen, onClose, onSubmit, initialData }: { 
    isOpen: boolean; 
    onClose: () => void; 
    onSubmit: (data: AddCompanyFormData) => void;
    initialData?: Company;
}) => {
    const [formData, setFormData] = useState<AddCompanyFormData>(() => ({
        name: initialData?.name || '',
        position: initialData?.position || '',
        package: initialData?.package || '',
        date: initialData?.date || '',
        applicationDeadline: initialData?.applicationDeadline || '',
        eligibility: {
            cgpa: initialData?.eligibility?.cgpa || 0,
            backlogs: initialData?.eligibility?.backlogs || 0,
            branches: initialData?.eligibility?.branches || [],
            yearOfPassing: initialData?.eligibility?.yearOfPassing || '',
            requiredYear: initialData?.eligibility?.requiredYear || '',
            requiredSemester: initialData?.eligibility?.requiredSemester || '',
        },
        jobType: initialData?.jobType || 'full-time',
        workLocation: initialData?.workLocation || 'onsite',
        locationDetails: initialData?.locationDetails || '',
        jobDescription: initialData?.jobDescription || '',
        requiredSkills: initialData?.requiredSkills || [],
        additionalInfo: initialData?.additionalInfo || '',
        links: initialData?.links || [],
    }));

    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (initialData) {
            setFormData({
                name: initialData.name,
                position: initialData.position,
                package: initialData.package,
                date: initialData.date,
                applicationDeadline: initialData.applicationDeadline,
                eligibility: {
                    cgpa: initialData.eligibility.cgpa,
                    backlogs: initialData.eligibility.backlogs,
                    branches: initialData.eligibility.branches,
                    yearOfPassing: initialData.eligibility.yearOfPassing,
                    requiredYear: initialData.eligibility.requiredYear || '',
                    requiredSemester: initialData.eligibility.requiredSemester || '',
                },
                jobType: initialData.jobType,
                workLocation: initialData.workLocation,
                locationDetails: initialData.locationDetails,
                jobDescription: initialData.jobDescription,
                requiredSkills: initialData.requiredSkills,
                additionalInfo: initialData.additionalInfo,
                links: initialData.links || [],
            });
        }
    }, [initialData]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (isSubmitting) return;
        
        setIsSubmitting(true);
        try {
            await onSubmit(formData);
            toast.success(initialData ? 'Company updated successfully' : 'Company added successfully');
            onClose();
        } catch (error) {
            toast.error('Failed to save company details');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl max-h-[80vh] flex flex-col !rounded-xl !shadow-2xl overflow-hidden">
                <DialogHeader className="px-6 pt-6">
                    <DialogTitle className="text-lg">{initialData ? 'Edit Company' : 'Add New Company'}</DialogTitle>
                    <DialogDescription className="text-xs">
                        Fill in the company details, job role, and drive information
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6">
                    <div className="space-y-2">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Company Details */}
                            <div className="space-y-1">
                                <div>
                                    <Label htmlFor="name" className="text-xs">Company Name</Label>
                                    <Input
                                        id="name"
                                        value={formData.name}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            name: e.target.value
                                        }))}
                                        required
                                        className="h-8 text-sm"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="position" className="text-xs">Position</Label>
                                    <Input
                                        id="position"
                                        value={formData.position}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            position: e.target.value
                                        }))}
                                        required
                                        className="h-8 text-sm"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="package" className="text-xs">Package (LPA)</Label>
                                    <Input
                                        id="package"
                                        type="number"
                                        step="0.01"
                                        value={formData.package}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            package: e.target.value
                                        }))}
                                        required
                                        className="h-8 text-sm"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="date" className="text-xs">Drive Date</Label>
                                    <Input
                                        id="date"
                                        type="date"
                                        value={formData.date}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            date: e.target.value
                                        }))}
                                        required
                                        className="h-8 text-sm"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="applicationDeadline" className="text-xs">Application Deadline</Label>
                                    <Input
                                        id="applicationDeadline"
                                        type="date"
                                        value={formData.applicationDeadline}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            applicationDeadline: e.target.value
                                        }))}
                                        required
                                        className="h-8 text-sm"
                                    />
                                </div>
                            </div>
                            {/* Eligibility Criteria */}
                            <div className="space-y-1">
                                <div>
                                    <Label htmlFor="cgpa" className="text-xs">Minimum CGPA</Label>
                                    <Input
                                        id="cgpa"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        max="10"
                                        value={formData.eligibility.cgpa}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            eligibility: {
                                                ...prev.eligibility,
                                                cgpa: parseFloat(e.target.value)
                                            }
                                        }))}
                                        required
                                        className="h-8 text-sm"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="backlogs" className="text-xs">Maximum Backlogs</Label>
                                    <Input
                                        id="backlogs"
                                        type="number"
                                        min="0"
                                        value={formData.eligibility.backlogs}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            eligibility: {
                                                ...prev.eligibility,
                                                backlogs: parseInt(e.target.value)
                                            }
                                        }))}
                                        required
                                        className="h-8 text-sm"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="branches" className="text-xs">Allowed Branches</Label>
                                    <Select
                                        value={formData.eligibility.branches.join(',')}
                                        onValueChange={(value) => setFormData(prev => ({
                                            ...prev,
                                            eligibility: {
                                                ...prev.eligibility,
                                                branches: value.split(',').map(branch => branch.trim())
                                            }
                                        }))}
                                    >
                                        <SelectTrigger className="h-8 text-sm">
                                            <SelectValue placeholder="Select branches" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="CSE,IT">CSE, IT</SelectItem>
                                            <SelectItem value="ECE">ECE</SelectItem>
                                            <SelectItem value="EEE">EEE</SelectItem>
                                            <SelectItem value="MECH">MECH</SelectItem>
                                            <SelectItem value="CIVIL">CIVIL</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="yearOfPassing" className="text-xs">Year of Passing</Label>
                                    <Input
                                        id="yearOfPassing"
                                        value={formData.eligibility.yearOfPassing}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            eligibility: {
                                                ...prev.eligibility,
                                                yearOfPassing: e.target.value
                                            }
                                        }))}
                                        placeholder="e.g., 2024, 2025"
                                        required
                                        className="h-8 text-sm"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="requiredYear" className="text-xs">Required Year</Label>
                                    <Input
                                        id="requiredYear"
                                        value={formData.eligibility.requiredYear}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            eligibility: {
                                                ...prev.eligibility,
                                                requiredYear: e.target.value
                                            }
                                        }))}
                                        placeholder="e.g., 3rd Year, 4th Year"
                                        required
                                        className="h-8 text-sm"
                                    />
                                </div>
                                <div>
                                    <Label htmlFor="requiredSemester" className="text-xs">Required Semester</Label>
                                    <Input
                                        id="requiredSemester"
                                        value={formData.eligibility.requiredSemester}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            eligibility: {
                                                ...prev.eligibility,
                                                requiredSemester: e.target.value
                                            }
                                        }))}
                                        placeholder="e.g., 5th & 6th Semester"
                                        required
                                        className="h-8 text-sm"
                                    />
                                </div>
                            </div>
                        </div>
                        {/* Job Details */}
                        <div className="space-y-1">
                            <Label className="text-xs">Job Details</Label>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <Label htmlFor="jobType" className="text-xs">Job Type</Label>
                                    <Select
                                        value={formData.jobType}
                                        onValueChange={(value) => setFormData(prev => ({
                                            ...prev,
                                            jobType: value as typeof formData.jobType
                                        }))}
                                    >
                                        <SelectTrigger className="h-8 text-sm">
                                            <SelectValue placeholder="Select job type" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="full-time">Full Time</SelectItem>
                                            <SelectItem value="part-time">Part Time</SelectItem>
                                            <SelectItem value="internship">Internship</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div>
                                    <Label htmlFor="workLocation" className="text-xs">Work Location</Label>
                                    <Select
                                        value={formData.workLocation}
                                        onValueChange={(value) => setFormData(prev => ({
                                            ...prev,
                                            workLocation: value as typeof formData.workLocation
                                        }))}
                                    >
                                        <SelectTrigger className="h-8 text-sm">
                                            <SelectValue placeholder="Select work location" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="remote">Remote</SelectItem>
                                            <SelectItem value="hybrid">Hybrid</SelectItem>
                                            <SelectItem value="onsite">Onsite</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="md:col-span-2">
                                    <Label htmlFor="locationDetails" className="text-xs">Location Details</Label>
                                    <Input
                                        id="locationDetails"
                                        value={formData.locationDetails}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            locationDetails: e.target.value
                                        }))}
                                        placeholder="e.g., Bangalore, Pune"
                                        className="h-8 text-sm"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <Label htmlFor="jobDescription" className="text-xs">Job Description</Label>
                                    <Textarea
                                        id="jobDescription"
                                        value={formData.jobDescription}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            jobDescription: e.target.value
                                        }))}
                                        rows={1}
                                        placeholder="Enter job description..."
                                        className="text-sm min-h-[32px]"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <Label htmlFor="requiredSkills" className="text-xs">Required Skills</Label>
                                    <Input
                                        id="requiredSkills"
                                        value={formData.requiredSkills.join(', ')}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            requiredSkills: e.target.value.split(',').map(skill => skill.trim())
                                        }))}
                                        placeholder="e.g., JavaScript, React, Node.js"
                                        className="h-8 text-sm"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <Label htmlFor="additionalInfo" className="text-xs">Additional Information</Label>
                                    <Textarea
                                        id="additionalInfo"
                                        value={formData.additionalInfo}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            additionalInfo: e.target.value
                                        }))}
                                        rows={1}
                                        placeholder="Any additional information about the job or selection process"
                                        className="text-sm min-h-[32px]"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <Label htmlFor="links" className="text-xs">Important Links</Label>
                                    <Input
                                        id="links"
                                        value={formData.links?.join(', ')}
                                        onChange={(e) => setFormData(prev => ({
                                            ...prev,
                                            links: e.target.value.split(',').map(link => link.trim())
                                        }))}
                                        placeholder="e.g., https://forms.gle/..., https://company.com"
                                        className="h-8 text-sm"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    <DialogFooter className="p-6 border-t mt-2">
                        <Button 
                            type="button" 
                            variant="outline" 
                            onClick={onClose} 
                            disabled={isSubmitting} 
                            className="h-8 px-3 text-xs text-[hsl(var(--theme-dark))] border border-[hsl(var(--theme-dark))] hover:bg-[hsl(var(--theme-dark))] hover:text-white"
                        >
                            Cancel
                        </Button>
                        <Button 
                            type="submit" 
                            className="bg-[hsl(var(--theme-primary))] hover:bg-[hsl(var(--theme-medium))] h-8 px-4 text-xs text-white"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Submitting...' : (initialData ? 'Update Company' : 'Add Company')}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

// DriveManagementModal component
const DriveManagementModal = ({ 
    isOpen, 
    onClose, 
    drive,
    onUpdateStatus 
}: {
    isOpen: boolean;
    onClose: () => void;
    drive: PlacementDrive | null;
    onUpdateStatus: (driveId: string, roundIndex: number, newStatus: 'pending' | 'completed') => void;
}) => {
    const { applications } = useCompany();
    const [isModalOpen, setIsModalOpen] = useState(isOpen);

    if (!drive) return null;

    // Get all applications for this company
    const driveApplications = applications.filter(app => app.companyName === drive.id);
    
    // Get qualified students for each round
    const getQualifiedStudents = (roundIndex: number) => {
        if (roundIndex === 0) {
            // For first round, all registered students are eligible
            return driveApplications;
        }

        // For subsequent rounds, only students who qualified the previous round
        return driveApplications.filter(app => {
            const roundType = drive.rounds[roundIndex - 1].name.toLowerCase();
            return app.roundStatus?.[roundType as 'aptitude' | 'gd' | 'coding' | 'hr'] === 'qualified';
        });
    };

    return (
        <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>Manage Drive: {drive.companyName}</DialogTitle>
                    <DialogDescription>
                        {new Date(drive.date).toLocaleDateString('en-US', {
                            weekday: 'long',
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric'
                        })}
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">
                    {/* Drive Overview */}
                    <div className="grid grid-cols-3 gap-4">
                        <div className="p-4 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground">Venue</p>
                            <p className="font-medium">{drive.venue}</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground">Registered Students</p>
                            <p className="font-medium">{driveApplications.length}</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg">
                            <p className="text-sm text-muted-foreground">Total Rounds</p>
                            <p className="font-medium">{drive.rounds.length}</p>
                        </div>
                    </div>

                    {/* Rounds Timeline */}
                    <div className="space-y-2">
                        <h4 className="text-sm font-medium">Schedule</h4>
                        <div className="space-y-4">
                            {drive.rounds.map((round, index) => (
                                <div key={index} className="flex items-center gap-4">
                                    <div className="w-12 text-sm text-muted-foreground">
                                        {round.time}
                                    </div>
                                    <div className="flex-1 p-4 border rounded-lg">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <p className="font-medium">{round.name}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    {round.venue}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Eligible Students: {getQualifiedStudents(index).length}
                                                </p>
                                            </div>
                                            <Select
                                                value={round.status}
                                                onValueChange={(value) => {
                                                    if (index === 0 || drive.rounds[index - 1].status === 'completed') {
                                                        onUpdateStatus(drive.id, index, value as 'pending' | 'completed');
                                                    } else {
                                                        toast.error("Complete previous round first");
                                                    }
                                                }}
                                                disabled={index !== 0 && drive.rounds[index - 1].status !== 'completed'}
                                            >
                                                <SelectTrigger className="w-[130px]">
                                                    <SelectValue>
                                                        <Badge variant={round.status === 'pending' ? 'outline' : 'secondary'}>
                                                            {round.status}
                                                        </Badge>
                                                    </SelectValue>
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="pending">Pending</SelectItem>
                                                    <SelectItem value="completed">Completed</SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                        {round.status === 'completed' && (
                                            <div className="mt-4">
                                                <p className="text-sm font-medium mb-2">Qualified Students</p>
                                                <div className="text-sm text-muted-foreground">
                                                    {getQualifiedStudents(index).filter(app => 
                                                        app.roundStatus?.[round.name.toLowerCase() as 'aptitude' | 'gd' | 'coding' | 'hr'] === 'qualified'
                                                    ).length} students qualified
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

// ApplicationsTab component
const ApplicationsTab = ({ applications, companies, onUpdateStatus }: {
    applications: StudentApplication[];
    companies: Company[];
    onUpdateStatus: (id: string, status: StudentApplication['status']) => void;
}) => {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Student Applications</CardTitle>
                <CardDescription>Manage student applications for all companies</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Student Name</TableHead>
                            <TableHead>Company</TableHead>
                            <TableHead>Position</TableHead>
                            <TableHead>CGPA</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {applications.map((application) => (
                            <TableRow key={application.id}>
                                <TableCell>{application.studentName}</TableCell>
                                <TableCell>{application.companyName}</TableCell>
                                <TableCell>{application.position}</TableCell>
                                <TableCell>{application.cgpa}</TableCell>
                                <TableCell>
                                    <Badge
                                        variant={application.status === 'shortlisted' ? 'default' :
                                               application.status === 'rejected' ? 'destructive' : 'outline'}
                                    >
                                        {application.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" size="icon">
                                                <MoreVertical className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem
                                                onClick={() => onUpdateStatus(application.id, 'shortlisted')}
                                            >
                                                <Check className="mr-2 h-4 w-4" />
                                                Shortlist
                                            </DropdownMenuItem>
                                            <DropdownMenuItem
                                                onClick={() => onUpdateStatus(application.id, 'rejected')}
                                                className="text-red-600"
                                            >
                                                <X className="mr-2 h-4 w-4" />
                                                Reject
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
};

// Next: ManageApplicationsModal, helper functions

// Helper function for status badge color
const getStatusColor = (status: string) => {
    // Company statuses
    if (["upcoming", "ongoing", "completed"].includes(status)) {
        switch (status) {
            case "upcoming":
                return "outline";
            case "ongoing":
                return "secondary";
            case "completed":
                return "secondary";
            default:
                return "outline";
        }
    }
    // Student application statuses
    if (["ongoing", "shortlisted", "registered", "waitlisted", "rejected"].includes(status)) {
        switch (status) {
            case "ongoing":
                return "outline";
            case "shortlisted":
                return "secondary";
            case "registered":
                return "secondary";
            case "waitlisted":
                return "destructive";
            case "rejected":
                return "destructive";
            default:
                return "outline";
        }
    }
    // Round statuses
    if (["pending", "completed"].includes(status)) {
        return status === "completed" ? "secondary" : "outline";
    }
    return "outline";
};

// Export applications as CSV or similar (no-op for now)
const handleExportApplications = (applications: any[]) => {
  // You can implement CSV export here
  toast.success('Exported applications (demo)');
};

// Send updates to students (no-op for now)
const handleSendUpdates = (applications: StudentApplication[]) => {
  toast.success(`Updates will be sent to ${applications.length} students`);
};

// View resume (no-op for now)
const handleViewResume = (resumeUrl: string) => {
  window.open(resumeUrl, '_blank');
};

// Edit application (no-op for now)
const handleEditApplication = (application: StudentApplication) => {
  toast.success('Edit application (demo)');
};
