
import React, { useState, useRef, useEffect } from 'react';
import { LogOut, Menu, Palette } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface HeaderProps {
  userType: string;
  userEmail: string;
  onMenuClick?: () => void;
  showMenuIcon?: boolean;
}

const Header: React.FC<HeaderProps> = ({ 
  userType, 
  userEmail, 
  onMenuClick,
  showMenuIcon = false
}) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    // Clear any stored user info
    localStorage.removeItem('userType');
    localStorage.removeItem('userEmail');
    // Navigate to login page
    navigate('/login');
  };

  const setTheme = (theme: string) => {
    if (theme === 'red') {
      document.documentElement.classList.add('theme-red');
    } else {
      document.documentElement.classList.remove('theme-red');
    }
    
    // Save theme preference to localStorage
    localStorage.setItem('theme', theme);
  };

  // Apply saved theme on component mount
  React.useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'red') {
      document.documentElement.classList.add('theme-red');
    } else {
      document.documentElement.classList.remove('theme-red');
    }
  }, []);

  return (
    <header className="bg-[hsl(var(--theme-dark))] fixed top-0 left-0 right-0 z-20 h-16 flex items-center justify-between px-4 shadow-md">
      <div className="flex items-center">
        {showMenuIcon && (
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onMenuClick}
            className="mr-2 text-white hover:bg-[hsla(var(--theme-lighter),0.3)]"
          >
            <Menu className="h-6 w-6" />
          </Button>
        )}
        <div className="text-xl font-bold text-white">Acrylic Solution pvt ltd</div>
      </div>
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button 
              variant="ghost" 
              size="icon"
              className="text-white hover:bg-[hsla(var(--theme-lighter),0.3)]"
            >
              <Palette className="h-5 w-5" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-[150px]">
            <DropdownMenuItem onClick={() => setTheme('blue')} className="cursor-pointer">
              <div className="h-4 w-4 rounded-full bg-[#21325B] mr-2"></div>
              Blue Theme
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme('red')} className="cursor-pointer">
              <div className="h-4 w-4 rounded-full bg-[#800000] mr-2"></div>
              Red Theme
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        <span className="hidden md:inline text-white">{userType} - Welcome {userEmail}</span>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleLogout}
          className="logout-button"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Logout
        </Button>
      </div>
    </header>
  );
};

export default Header;
