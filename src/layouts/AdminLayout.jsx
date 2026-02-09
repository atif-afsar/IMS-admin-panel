import React from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const AdminLayout = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login', { replace: true });
    } catch (error) {
      console.error("Failed to log out", error);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white hidden md:block flex-shrink-0">
        <div className="p-6">
          <h2 className="text-2xl font-bold tracking-wider">Admin Panel</h2>
        </div>
        <nav className="mt-6">
          <Link
            to="/dashboard"
            className="block py-3 px-6 hover:bg-gray-800 transition-colors duration-200 border-l-4 border-transparent hover:border-blue-500"
          >
            Dashboard
          </Link>
          <Link
            to="/dashboard/users"
            className="block py-3 px-6 hover:bg-gray-800 transition-colors duration-200 border-l-4 border-transparent hover:border-blue-500"
          >
            Users
          </Link>
          <Link
            to="/dashboard/settings"
            className="block py-3 px-6 hover:bg-gray-800 transition-colors duration-200 border-l-4 border-transparent hover:border-blue-500"
          >
            Settings
          </Link>
        </nav>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm h-16 flex items-center justify-between px-6">
          <button className="md:hidden text-gray-600 focus:outline-none">
            <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <div className="flex items-center space-x-4 ml-auto">
            <span className="text-gray-700 font-medium">Admin User</span>
            <button
              onClick={handleLogout}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium transition duration-200"
            >
              Logout
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-100">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
