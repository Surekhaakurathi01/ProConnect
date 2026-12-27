import React from 'react';
import { Routes, Route } from 'react-router-dom';
import ErrorBoundary from './ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';

import ProConnectPage from './components/ProConnectPage';
import Login from './components/Login';
import Signup from './components/Signup';
import Search from './components/Search';
import Professionals from './components/Professionals';
import Booking from './components/Booking';
import Registration from './components/Registration';
import SupportPage from './components/SupportPage';
import ProfessionalDashboard from './components/ProfessionalDashboard';
import AdminDashboard from './components/AdminDashboard';
import UserDashboard from './components/UserDashboard';
import CustomerSupportDashboard from './components/CustomerSupportDashboard';

function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/" element={<ProConnectPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/search" element={<Search />} />
        <Route path="/professionals" element={<Professionals />} />
        <Route path="/register" element={<Registration />} />
        <Route path="/support" element={<SupportPage />} />
        <Route path="/booking/:professionalName" element={<Booking />} />

        <Route
          path="/user-dashboard"
          element={
            <ProtectedRoute allowedRoles={['user', 'admin']}>
              <UserDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/professional-dashboard"
          element={
            <ProtectedRoute allowedRoles={['professional', 'admin']}>
              <ProfessionalDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin-dashboard"
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer-support-dashboard"
          element={
            <ProtectedRoute allowedRoles={['customer-support', 'admin']}>
              <CustomerSupportDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </ErrorBoundary>
  );
}

export default App;
