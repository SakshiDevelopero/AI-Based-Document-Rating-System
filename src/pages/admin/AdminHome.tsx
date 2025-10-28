import React from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';

const AdminHome: React.FC = () => {
  const userType = localStorage.getItem('userType') || 'Admin';
  const userEmail = localStorage.getItem('userEmail') || '';
  return (
    <DashboardLayout userType={userType} userEmail={userEmail}>
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">Admin Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-2">Student Management</h2>
            <p className="text-gray-600">Manage student profiles and registrations</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold mb-2">Master Data</h2>
            <p className="text-gray-600">Configure system settings and master data</p>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminHome; 