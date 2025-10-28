import React, { useState, useEffect } from 'react';
import Header from './Header';
import Sidebar, { getSidebarItems } from './Sidebar';
import { Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';

interface DashboardLayoutProps {
  children: React.ReactNode;
  userType: string;
  userEmail: string;
}

const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  children,
  userType,
  userEmail
}) => {
  const isMobile = useIsMobile();
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);

  useEffect(() => {
    setSidebarOpen(!isMobile);
  }, [isMobile]);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  const sidebarItems = getSidebarItems(userType.toLowerCase());

  return (
    <div className="flex flex-col min-h-screen">
      <Header 
        userType={userType} 
        userEmail={userEmail} 
        onMenuClick={toggleSidebar}
        showMenuIcon={isMobile}
      />
      <div className="flex flex-1 pt-16">
        <Sidebar 
          items={sidebarItems} 
          isOpen={sidebarOpen} 
          onClose={() => isMobile && setSidebarOpen(false)}
        />
        <main 
          className={`content-area ${sidebarOpen && !isMobile ? 'content-area-with-sidebar' : 'content-area-expanded'} bg-gray-50`}
        >
          <div className="w-full max-w-6xl mx-auto px-4 md:px-6 ">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
