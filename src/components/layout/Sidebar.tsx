import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, Home, FileText, Book, Users, Building, Database, UserPlus, Eye } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import Footer from './Footer';
import './sidebar.css'; // Import the CSS file

// Update the SidebarItem type to include className
interface SidebarItem {
  title: string;
  icon?: LucideIcon; // Make icon optional
  path?: string;
  children?: SidebarItem[];
  className?: string; // Add this line
}

interface SidebarProps {
  items: SidebarItem[];
  isOpen: boolean;
  onClose?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ items, isOpen, onClose }) => {
  const [openDropdowns, setOpenDropdowns] = useState<Set<string>>(new Set());
  const [openNestedDropdowns, setOpenNestedDropdowns] = useState<Set<string>>(new Set());
  const location = useLocation();

  // Set initial dropdown states based on current route
  useEffect(() => {
    const initialOpen = new Set<string>();
    const initialNestedOpen = new Set<string>();

    items.forEach(item => {
      if (item.path === location.pathname) {
        // Do nothing for direct matches
      } else if (item.children) {
        item.children.forEach(child => {
          if (child.path === location.pathname) {
            initialOpen.add(item.title);
          } else if (child.children) {
            child.children.forEach(grandchild => {
              if (grandchild.path === location.pathname) {
                initialOpen.add(item.title);
                initialNestedOpen.add(child.title);
              }
            });
          }
        });
      }
    });
    
    setOpenDropdowns(initialOpen);
    setOpenNestedDropdowns(initialNestedOpen);
  }, [items, location]);

  const toggleDropdown = (title: string) => {
    setOpenDropdowns(prev => {
      const newSet = new Set(prev);
      if (newSet.has(title)) {
        newSet.delete(title);
      } else {
        newSet.add(title);
      }
      return newSet;
    });
  };

  const toggleNestedDropdown = (title: string) => {
    setOpenNestedDropdowns(prev => {
      const newSet = new Set(prev);
      if (newSet.has(title)) {
        newSet.delete(title);
      } else {
        newSet.add(title);
      }
      return newSet;
    });
  };

  const handleNavLinkClick = () => {
    if (onClose) {
      onClose();
    }
  };

  const renderNestedDropdown = (item: SidebarItem) => {
    return (
      <ul className="sidebar-dropdown-list bg-[hsl(var(--sidebar-dropdown-bg))] rounded-b-md">
        {item.children?.map((child) => (
          <li key={child.title}>
            {child.children ? (
              <div className="nested-dropdown-container">
                <button
                  className={`sidebar-dropdown-item w-full flex justify-between ${
                    openNestedDropdowns.has(child.title) ? 'sidebar-dropdown-active' : ''
                  }`}
                  onClick={() => toggleNestedDropdown(child.title)}
                >
                  <span className="truncate">{child.title}</span>
                  {openNestedDropdowns.has(child.title) ? (
                    <ChevronUp className="h-4 w-4 flex-shrink-0" />
                  ) : (
                    <ChevronDown className="h-4 w-4 flex-shrink-0" />
                  )}
                </button>
                {openNestedDropdowns.has(child.title) && (
                  <ul className="nested-dropdown-list">
                    {child.children.map((grandChild) => (
                      <li key={grandChild.title}>
                        <NavLink
                          to={grandChild.path || '#'}
                          className={({ isActive }) => `sidebar-dropdown-item ${isActive ? 'sidebar-dropdown-active' : ''}`}
                          onClick={handleNavLinkClick}
                        >
                          <span className="truncate">{grandChild.title}</span>
                        </NavLink>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : (
              <NavLink
                to={child.path || '#'}
                className={({ isActive }) => `sidebar-dropdown-item ${isActive ? 'sidebar-dropdown-active' : ''}`}
                onClick={handleNavLinkClick}
              >
                <span className="truncate">{child.title}</span>
              </NavLink>
            )}
          </li>
        ))}
      </ul>
    );
  };

  return (
    <aside className={`sidebar ${isOpen ? '' : 'sidebar-collapsed'} z-10 flex flex-col`}>
      <nav className="flex-1 overflow-y-auto py-4">
        <ul className="space-y-1 px-2">
          {items.map((item) => (
            <li key={item.title} className="rounded-md overflow-hidden">
              {item.children ? (
                <div className="sidebar-dropdown">
                  <button
                    className={`sidebar-item w-full flex justify-between ${
                      openDropdowns.has(item.title) ? 'sidebar-item-active' : ''
                    }`}
                    onClick={() => toggleDropdown(item.title)}
                  >
                    <div className="flex items-center truncate">
                      {item.icon && <item.icon className="h-5 w-5 mr-2 flex-shrink-0" />}
                      <span className="truncate">{item.title}</span>
                    </div>
                    {openDropdowns.has(item.title) ? (
                      <ChevronUp className="h-4 w-4 flex-shrink-0" />
                    ) : (
                      <ChevronDown className="h-4 w-4 flex-shrink-0" />
                    )}
                  </button>
                  {openDropdowns.has(item.title) && renderNestedDropdown(item)}
                </div>
              ) : (
                <NavLink
                  to={item.path || '#'}
                  className={({ isActive }) => 
                    `sidebar-item ${isActive ? 'sidebar-item-active' : ''} ${item.className || ''}`
                  }
                  onClick={handleNavLinkClick}
                >
                  <div className="flex items-center truncate">
                    <item.icon className="h-5 w-5 mr-2 flex-shrink-0" />
                    <span className="truncate">{item.title}</span>
                  </div>
                </NavLink>
              )}
            </li>
          ))}
        </ul>
      </nav>
      <div className="footer">
        <Footer />
      </div>
    </aside>
  );
};

export default Sidebar;

export function getSidebarItems(userType: string): SidebarItem[] {
  if (userType === 'student') {
    return [
      { title: 'Home', icon: Home, path: '/student/home', className: 'home-button' },
      { 
        title: 'Assignment', 
        icon: FileText,
        children: [
          { title: 'View Assignment', path: '/student/assignment/view' },
          { title: 'Upload Assignment', path: '/student/assignment/upload' }
        ]
      },
      { 
        title: 'Practical Assessment', 
        icon: Book,
        children: [
          { title: 'View Practical', path: '/student/practical/view' },
          { title: 'Upload Practical', path: '/student/practical/upload' }
        ]
      },
      { 
        title: 'Training & Placement', 
        icon: Building,
        path: '/student/practical/tpo' 
      }
    ];
  } else if (userType === 'staff') {
    return [
      { title: 'Home', icon: Home, path: '/staff/home' },
      { 
        title: 'Assignments', 
        icon: FileText,
        children: [
          { title: 'View Assignments', path: '/staff/assignment/view' },
          { title: 'Upload Assignment', path: '/staff/assignment/upload' },
          { title: 'Student Submissions', path: '/staff/student-submissions' }
        ]
      },
      { 
        title: 'Practical Assessment', 
        icon: Book,
        children: [
          { title: 'View Practical', path: '/staff/practical/view' },
          { title: 'Upload Practical', path: '/staff/practical/upload' }
        ]
      },
      { 
        title: 'Training & Placement', 
        icon: Building,
        children: [
          { title: 'Upload Company', path: '/staff/tpo/uploadC' },
          { title: 'Company History', path: '/staff/tpo/viewC' }
        ]
      }
    ];
  } else if (userType === 'admin') {
    return [
      { title: 'Home', icon: Home, path: '/admin/home', className: 'home-button' },
      {
        title: 'Masters',
        icon: Database,
        children: [
          { title: 'Students', path: '/admin/master/students' },
          { title: 'Staffs', path: '/admin/master/staffs' },
          {
            title: 'Profile', 
            children: [
              { title: 'Blood Group', path: '/admin/master/personaldetail/bloodgroup' },
              { title: 'Category', path: '/admin/master/personaldetail/category' },
              { title: 'City', path: '/admin/master/personaldetail/city' },
              { title: 'Gender', path: '/admin/master/personaldetail/gender' },
              { title: 'Marital Status', path: '/admin/master/personaldetail/maritalstatus' },
              { title: 'Mother Tongue', path: '/admin/master/personaldetail/mothertongue' },
              { title: 'Religion', path: '/admin/master/personaldetail/religion' },
              { title: 'State', path: '/admin/master/personaldetail/state' },
              { title: 'Taluka', path: '/admin/master/personaldetail/taluka' },
            ],
          },
          { title: 'Branches', path: '/admin/master/branches' },
          { title: 'Department', path: '/admin/master/department' },
          { title: 'Institute', path: '/admin/master/institute' },
          { title: 'Subjects', path: '/admin/master/subjects' },
          { title: 'Semesters', path: '/admin/master/semesters' }, // Added Semesters link
        ],
      },
      {
        title: 'Registration',
        icon: UserPlus,
        children: [
          { title: 'Register Student', path: '/admin/registration/studentregister' },
          { title: 'Register Staff', path: '/admin/registration/staffregister' },
        ],
      },
      {
        title: 'View Registered',
        icon: Eye,
        children: [
          { title: 'View Students', path: '/admin/view-details/studentprofile' },
          { title: 'View Staff', path: '/admin/view-details/staffprofile' },
        ],
      },
    ];
  }
  return [];
}
