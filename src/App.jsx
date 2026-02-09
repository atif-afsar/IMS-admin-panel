import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Setup from './pages/Setup';
import NoticesImproved from './pages/NoticesImproved';
import Gallery from './pages/Gallery';
import Events from './pages/Events';
import Pages from './pages/Pages';
import Settings from './pages/Settings';
import ContentSections from './pages/ContentSections';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/setup" element={<Setup />} />
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* Protected Routes (Layout wraps these) */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="notices" element={<NoticesImproved />} />
          <Route path="pages" element={<Pages />} />
          <Route path="content" element={<ContentSections />} />
          <Route path="gallery" element={<Gallery />} />
          <Route path="events" element={<Events />} />
          <Route path="settings" element={<Settings />} />
          <Route path="downloads" element={<div className="bg-white rounded-lg shadow p-6"><h2 className="text-2xl font-bold text-gray-800">Downloads Management</h2><p className="text-gray-600 mt-2">Manage downloadable files and documents</p></div>} />
        </Route>

        {/* Catch all - redirect to login */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
