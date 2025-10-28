import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from "sonner";
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import axios from 'axios';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Palette } from 'lucide-react';

export default function Login() {
  const [userType, setUserType] = useState('student');
  const [isLoading, setIsLoading] = useState(false);
  const [currentTheme, setCurrentTheme] = useState('blue');
  const navigate = useNavigate();

  // Initialize theme from localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') || 'blue';
    setCurrentTheme(savedTheme);

    if (savedTheme === 'red') {
      document.documentElement.classList.add('theme-red');
    } else {
      document.documentElement.classList.remove('theme-red');
    }
  }, []);

  // Function to change theme
  const changeTheme = (theme: string) => {
    if (theme === 'red') {
      document.documentElement.classList.add('theme-red');
    } else {
      document.documentElement.classList.remove('theme-red');
    }

    localStorage.setItem('theme', theme);
    setCurrentTheme(theme);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const formData = new FormData(e.target as HTMLFormElement);
      const email = formData.get('email') as string;
      const password = formData.get('password') as string;

      // Make API call to backend for authentication
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password,
        role: userType
      });

      if (response.data.success) {
        // Save user data to localStorage
        localStorage.setItem('userType', userType);
        localStorage.setItem('userEmail', response.data.user.email);
        localStorage.setItem('userId', response.data.user.id);
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('userName', response.data.user.name);

        toast.success('Login successful!');
        
        // Navigate based on user role
        if (userType === 'student') {
          navigate('/student/home');
        } else if (userType === 'staff') {
          navigate('/staff/home');
        } else if (userType === 'admin') {
          navigate('/admin/home');
        }
      } else {
        toast.error('Login failed');
      }
    } catch (error: any) {
      console.error('Login error:', error);
      toast.error(error.response?.data?.message || 'Invalid credentials');
    } finally {
      setIsLoading(false);
    }
  };

  // Helper function to get placeholder text based on selected user type
  const getEmailPlaceholder = () => {
    switch(userType) {
      case 'student': return 'student@met.edu';
      case 'staff': return 'staff@college.edu';
      case 'admin': return 'admin@met.edu';
      default: return 'your.email@example.com';
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6f8]">
      {/* Top banner with improved text visibility */}
      <div className="w-full bg-[hsl(var(--theme-dark))] text-center py-8">
        <h1 className="text-3xl font-bold text-white">Acrylic Solution pvt ltd</h1>
        <p className="mt-2 text-white text-lg">Welcome to Acrylic Solution</p>

        {/* Theme selector dropdown */}
        <div className="absolute top-4 right-4">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                size="icon"
                className="bg-white/20 hover:bg-white/30 text-white border-white/30"
              >
                <Palette className="h-5 w-5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem 
                className="flex items-center cursor-pointer"
                onClick={() => changeTheme('blue')}
              >
                <div className="h-4 w-4 rounded-full bg-[#21325B] mr-2"></div>
                Blue Theme
                {currentTheme === 'blue' && (
                  <span className="ml-2 text-blue-600">✓</span>
                )}
              </DropdownMenuItem>
              <DropdownMenuItem 
                className="flex items-center cursor-pointer"
                onClick={() => changeTheme('red')}
              >
                <div className="h-4 w-4 rounded-full bg-[#800000] mr-2"></div>
                Red Theme
                {currentTheme === 'red' && (
                  <span className="ml-2 text-red-600">✓</span>
                )}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Login card */}
      <div className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-[hsl(var(--theme-dark))] text-white text-center py-6 px-4 rounded-t-lg shadow-md">
            <h2 className="text-2xl font-bold login-text">Acrylic Solution pvt ltd</h2>
            <p className="mt-1">Welcome to Acrylic Solution portal</p>
          </div>

          <Card className="rounded-t-none shadow-lg border-t-0">
            <CardContent className="p-6">
              <h2 className="text-xl font-semibold text-center mb-6 text-[hsl(var(--theme-dark))]">
                Sign In to Your Account
              </h2>

              <Tabs defaultValue="student" onValueChange={setUserType} className="w-full">
                <TabsList className="grid grid-cols-3 mb-6">
                  <TabsTrigger value="student">Student</TabsTrigger>
                  <TabsTrigger value="staff">Staff</TabsTrigger>
                  <TabsTrigger value="admin">Admin</TabsTrigger>
                </TabsList>
                <form onSubmit={handleLogin} className="space-y-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder={getEmailPlaceholder()}
                        className="w-full"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                      <Input
                        id="password"
                        name="password"
                        type="password"
                        className="w-full"
                        required
                      />
                    </div>

                    <p className="text-sm text-gray-500 text-center">
                      For demo: Use {userType}@met.edu (admin/student) or {userType}@college.edu (staff) with password "password"
                    </p>

                    <Button 
                      type="submit" 
                      className="w-full theme-button h-11 text-base bg-[hsl(var(--theme-dark))] text-white"
                      disabled={isLoading}
                    >
                      {isLoading ? 'Signing In...' : 'Sign In'}
                    </Button>
                  </div>
                </form>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}