import React from 'react';
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Index from "./pages/Index";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";

// Student Pages
import StudentHome from "./pages/student/StudentHome";
import ViewAssignment from "./pages/student/assignment/ViewAssignment";
import UploadAssignment from "./pages/student/assignment/UploadAssignment";
import ViewPractical from "./pages/student/practical/view";
import UploadPractical from "./pages/student/practical/upload";
import StudentTPO from "./pages/student/tpo";

// Staff Pages
import StaffHome from "./pages/staff/StaffHome";
import StaffViewAssignment from "./pages/staff/assignment/view";
import StaffUploadAssignment from "./pages/staff/assignment/upload";
import StaffViewPractical from "./pages/staff/practical/view";
import StaffUploadPractical from "./pages/staff/practical/upload";
import UploadCompany from "./pages/staff/tpo/UploadCompany";
import ViewCompany from "./pages/staff/tpo/viewCompany";
import StudentSubmissionsView from "./pages/staff/assignment/student-submissions";

// Admin Pages
import AdminHome from "./pages/admin/AdminHome";
import StudentRegister from "./pages/admin/Registration/StudentRegister";
import StaffRegister from "./pages/admin/Registration/StaffRegister";
import BranchComponent from "./pages/admin/Master/Branches";
import DepartmentComponent from "./pages/admin/Master/Department";
import InstituteComponent from "./pages/admin/Master/Institute";
import SubjectComponent from "./pages/admin/Master/Subject";
import BloodGroup from './pages/admin/Master/Personaldetail/bloodgroup';
import Category from './pages/admin/Master/Personaldetail/category';
import City from './pages/admin/Master/Personaldetail/city';
import Gender from './pages/admin/Master/Personaldetail/gender';
import MaritalStatus from './pages/admin/Master/Personaldetail/maritalstatus';
import MotherTongue from './pages/admin/Master/Personaldetail/mothertongue';
import Religion from './pages/admin/Master/Personaldetail/religion';
import State from './pages/admin/Master/Personaldetail/state';
import Taluka from './pages/admin/Master/Personaldetail/taluka';

// View-Details Pages
import StudentProfileView from "./pages/admin/View-Details/StudentProfile";
import StaffProfileView from "./pages/admin/View-Details/StaffProfile";

// Renamed components
import Students from "./pages/admin/Master/Students";
import Staffs from "./pages/admin/Master/Staffs";
import Semesters from './pages/admin/Master/Semesters';

const queryClient = new QueryClient();

function ScrollToTop() {
  const { pathname } = useLocation();
  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster 
        position="top-right" 
        closeButton={true} 
        richColors={true}
        duration={5000} // Duration for normal toasts
      />
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          {/* Default route redirects to login */}
          <Route path="/" element={<Index />} />
          
          {/* Authentication */}
          <Route path="/login" element={<Login />} />
          
          {/* Student Routes */}
          <Route path="/student/home" element={<StudentHome />} />
          <Route path="/student/assignment/view" element={<ViewAssignment />} />
          <Route path="/student/assignment/upload" element={<UploadAssignment />} />
          <Route path="/student/practical/view" element={<ViewPractical />} />
          <Route path="/student/practical/upload" element={<UploadPractical />} />
          <Route path="/student/practical/tpo" element={<StudentTPO />} />
          
          {/* Staff Routes */}
          <Route path="/staff/home" element={<StaffHome />} />
          <Route path="/staff/assignment/view" element={<StaffViewAssignment />} />
          <Route path="/staff/assignment/upload" element={<StaffUploadAssignment />} />
          <Route path="/staff/student-submissions" element={<StudentSubmissionsView />} />
          <Route path="/staff/practical/view" element={<StaffViewPractical />} />
          <Route path="/staff/practical/upload" element={<StaffUploadPractical />} />
          <Route path="/staff/tpo/uploadC" element={<UploadCompany />} />
          <Route path="/staff/tpo/viewC" element={<ViewCompany />} />
          
          {/* Admin Routes */}
          <Route path="/admin/home" element={<AdminHome />} />
          <Route path="/admin/master/students" element={<Students />} />
          <Route path="/admin/master/staffs" element={<Staffs />} />
          <Route path="/admin/registration/studentregister" element={<StudentRegister />} />
          <Route path="/admin/registration/staffregister" element={<StaffRegister />} />
          <Route path="/admin/master/branches" element={<BranchComponent />} />
          <Route path="/admin/master/department" element={<DepartmentComponent />} />
          <Route path="/admin/master/institute" element={<InstituteComponent />} />
          <Route path="/admin/master/subjects" element={<SubjectComponent />} />
          <Route path="/admin/master/personaldetail/bloodgroup" element={<BloodGroup />} />
          <Route path="/admin/master/personaldetail/category" element={<Category />} />
          <Route path="/admin/master/personaldetail/city" element={<City />} />
          <Route path="/admin/master/personaldetail/gender" element={<Gender />} />
          <Route path="/admin/master/personaldetail/maritalstatus" element={<MaritalStatus />} />
          <Route path="/admin/master/personaldetail/mothertongue" element={<MotherTongue />} />
          <Route path="/admin/master/personaldetail/religion" element={<Religion />} />
          <Route path="/admin/master/personaldetail/state" element={<State />} />
          <Route path="/admin/master/personaldetail/taluka" element={<Taluka />} />
          <Route path="/admin/master/semesters" element={<Semesters />} />
          
          {/* New View-Details Routes */}
          <Route path="/admin/view-details/studentprofile" element={<StudentProfileView />} />
          <Route path="/admin/view-details/staffprofile" element={<StaffProfileView />} />
          
          {/* 404 Not Found */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
