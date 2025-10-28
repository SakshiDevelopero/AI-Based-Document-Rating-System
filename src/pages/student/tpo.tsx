import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Home, FileText, Book, Building, Eye } from 'lucide-react';
import { SidebarItem } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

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
}

const StudentTPO: React.FC = () => {
  const [userEmail, setUserEmail] = useState('');
  const [companies, setCompanies] = useState<Company[]>([]);
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [referralCode, setReferralCode] = useState('');
  const navigate = useNavigate();
  
  useEffect(() => {
    // Check if user is logged in and is a student
    const storedUserType = localStorage.getItem('userType');
    const storedUserEmail = localStorage.getItem('userEmail');
    
    if (!storedUserType || storedUserType !== 'student') {
      navigate('/login');
      return;
    }
    
    setUserEmail(storedUserEmail || '');

    // Load companies from localStorage
    const storedCompanies = localStorage.getItem('companies');
    if (storedCompanies) {
      const parsedCompanies = JSON.parse(storedCompanies);
      // Filter only upcoming and ongoing companies
      const availableCompanies = parsedCompanies.filter(
        (company: Company) => company.status === 'upcoming' || company.status === 'ongoing'
      );
      setCompanies(availableCompanies);
    }
  }, [navigate]);

  const handleApply = (companyId: string) => {
    const company = companies.find(c => c.id === companyId);
    if (!company) return;

    if (!resumeFile) {
      toast.error('Please upload your resume');
      return;
    }

    // Create new application
    const newApplication = {
      id: Date.now().toString(),
      studentName: userEmail.split('@')[0], // Simple name extraction from email
      studentId: userEmail,
      branch: 'Computer Science', // This should come from student profile
      cgpa: 8.5, // This should come from student profile
      companyName: company.name,
      position: company.position,
      applicationDate: new Date().toISOString(),
      status: 'registered',
      roundStatus: {
        aptitude: 'pending',
        gd: 'pending',
        coding: 'pending',
        hr: 'pending'
      },
      resume: 'path/to/resume.pdf' // This should come from student profile
    };

    // Get existing applications
    const existingApplications = JSON.parse(localStorage.getItem('studentApplications') || '[]');
    
    // Check if already applied
    const alreadyApplied = existingApplications.some(
      (app: any) => app.studentId === userEmail && app.companyName === company.name
    );

    if (alreadyApplied) {
      toast.error('You have already applied to this company');
      return;
    }

    // Save application
    localStorage.setItem(
      'studentApplications', 
      JSON.stringify([...existingApplications, newApplication])
    );

    toast.success('Application submitted successfully!');
  };

  const CompanyDetailsModal = ({ company }: { company: Company }) => (
    <Dialog open={showDetailsModal} onOpenChange={setShowDetailsModal}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-blue-800">{company.name}</DialogTitle>
          <DialogDescription className="text-blue-600 font-medium">{company.position}</DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 bg-blue-50/30 rounded-lg p-4">
            <div>
              <p className="text-sm text-gray-500">Package</p>
              <p className="font-semibold text-blue-900">{company.package} LPA</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Job Type</p>
              <p className="font-semibold text-blue-900 capitalize">{company.jobType}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Location</p>
              <p className="font-semibold text-blue-900 capitalize">{company.workLocation}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Visit Date</p>
              <p className="font-semibold text-blue-900">{company.date}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Application Deadline</p>
              <p className="font-semibold text-blue-900">{company.applicationDeadline}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Location Details</p>
              <p className="font-semibold text-blue-900">{company.locationDetails}</p>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-blue-900 mb-2">Job Description</h4>
            <p className="text-gray-600">{company.jobDescription}</p>
          </div>

          <div>
            <h4 className="font-semibold text-blue-900 mb-2">Required Skills</h4>
            <div className="flex flex-wrap gap-2">
              {company.requiredSkills.map((skill, index) => (
                <span key={index} className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-medium">
                  {skill}
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <h4 className="font-semibold text-blue-900">Eligibility Criteria</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-50 p-3 rounded">
                <span className="text-gray-500">Min CGPA</span>
                <p className="font-medium text-blue-900">{company.eligibility.cgpa}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <span className="text-gray-500">Max Backlogs</span>
                <p className="font-medium text-blue-900">{company.eligibility.backlogs}</p>
              </div>
              <div className="col-span-2 bg-gray-50 p-3 rounded">
                <span className="text-gray-500">Eligible Branches</span>
                <p className="font-medium text-blue-900">{company.eligibility.branches.join(', ')}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <span className="text-gray-500">Year of Passing</span>
                <p className="font-medium text-blue-900">{company.eligibility.yearOfPassing}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded">
                <span className="text-gray-500">Required Year</span>
                <p className="font-medium text-blue-900">{company.eligibility.requiredYear}</p>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-blue-900 mb-2">Additional Information</h4>
            <p className="text-gray-600">{company.additionalInfo}</p>
          </div>

          <Button 
            onClick={() => {
              handleApply(company.id);
              setShowDetailsModal(false);
            }} 
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            Apply Now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );

  const handleApplySubmit = (companyId: string) => {
    const company = companies.find(c => c.id === companyId);
    if (!company) return;

    if (!resumeFile) {
      toast.error('Please upload your resume');
      return;
    }

    // Create new application
    const newApplication = {
      id: Date.now().toString(),
      studentName: userEmail.split('@')[0],
      studentId: userEmail,
      branch: 'Computer Science',
      cgpa: 8.5,
      companyName: company.name,
      position: company.position,
      applicationDate: new Date().toISOString(),
      status: 'registered',
      roundStatus: {
        aptitude: 'pending',
        gd: 'pending',
        coding: 'pending',
        hr: 'pending'
      },
      resume: resumeFile.name,
      referralCode: referralCode
    };

    // Get existing applications
    const existingApplications = JSON.parse(localStorage.getItem('studentApplications') || '[]');
    
    // Check if already applied
    const alreadyApplied = existingApplications.some(
      (app: any) => app.studentId === userEmail && app.companyName === company.name
    );

    if (alreadyApplied) {
      toast.error('You have already applied to this company');
      return;
    }

    // Save application
    localStorage.setItem(
      'studentApplications', 
      JSON.stringify([...existingApplications, newApplication])
    );

    toast.success('Application submitted successfully!');
    setShowApplyModal(false);
    setResumeFile(null);
    setReferralCode('');
  };

  const ApplicationFormModal = ({ company }: { company: Company }) => (
    <Dialog open={showApplyModal} onOpenChange={setShowApplyModal}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-blue-800">Apply to {company.name}</DialogTitle>
          <DialogDescription className="text-blue-600">
            {company.position}
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="resume">Resume</Label>
            <Input
              id="resume"
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
              className="cursor-pointer"
            />
            <p className="text-xs text-gray-500">Accepted formats: PDF, DOC, DOCX</p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="referral">Referral Code (Optional)</Label>
            <Input
              id="referral"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value)}
              placeholder="Enter referral code if you have one"
            />
          </div>

          <div className="pt-4">
            <Button 
              onClick={() => handleApplySubmit(company.id)}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              Submit Application
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );

  return (
    <DashboardLayout userType="Student" userEmail={userEmail}>
      <div className="p-6 max-w-[1600px] mx-auto">
        <h1 className="text-3xl font-bold mb-6">Training & Placement</h1>
        
        <Card className="hover:shadow-lg transition-shadow duration-300">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-lg">
            <CardTitle className="text-blue-900">Upcoming Company Visits</CardTitle>
            <CardDescription>Companies visiting for campus placement</CardDescription>
          </CardHeader>
          <CardContent className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {companies.map(company => (
                <Card key={company.id} className="hover:shadow-lg transition-all duration-300 border border-blue-50">
                  <CardHeader className="p-4">
                    <div className="flex justify-between items-start gap-2">
                      <div>
                        <CardTitle className="text-lg font-bold text-blue-800">{company.name}</CardTitle>
                        <CardDescription className="text-blue-600 font-medium">{company.position}</CardDescription>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="shrink-0"
                        onClick={() => {
                          setSelectedCompany(company);
                          setShowDetailsModal(true);
                        }}
                      >
                        <Eye className="h-4 w-4 mr-1" />
                        Details
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 space-y-4">
                    <div className="flex gap-4 text-sm">
                      <div className="flex-1">
                        <p className="text-gray-500">Package</p>
                        <p className="font-semibold text-blue-900">{company.package} LPA</p>
                      </div>
                      <div className="flex-1">
                        <p className="text-gray-500">Location</p>
                        <p className="font-semibold text-blue-900 capitalize">{company.workLocation}</p>
                      </div>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Required Skills</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {company.requiredSkills.slice(0, 3).map((skill, index) => (
                          <span key={index} className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs">
                            {skill}
                          </span>
                        ))}
                        {company.requiredSkills.length > 3 && (
                          <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xs">
                            +{company.requiredSkills.length - 3} more
                          </span>
                        )}
                      </div>
                    </div>
                    <Button 
                      onClick={() => {
                        setSelectedCompany(company);
                        setShowApplyModal(true);
                      }} 
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Apply Now
                    </Button>
                  </CardContent>
                </Card>
              ))}

              {companies.length === 0 && (
                <div className="col-span-full text-center py-12 text-gray-500">
                  <p className="text-lg">No companies are currently accepting applications.</p>
                  <p className="text-sm mt-2">Please check back later for new opportunities.</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
      {selectedCompany && (
        <>
          <CompanyDetailsModal company={selectedCompany} />
          <ApplicationFormModal company={selectedCompany} />
        </>
      )}
    </DashboardLayout>
  );
};

export default StudentTPO;
