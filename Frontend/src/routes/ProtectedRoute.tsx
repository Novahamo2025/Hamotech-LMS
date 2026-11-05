import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserRole } from '../types';

interface ProtectedRouteProps {
  allowedRoles?: UserRole[];
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ allowedRoles }) => {
  const { user, role, isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return null; // Or a sleek full-page loading spinner
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    // If user role is not authorized for this section, redirect to appropriate home
    if (role === 'trainer') return <Navigate to="/trainer/dashboard" replace />;
    if (role === 'content_admin') return <Navigate to="/content-admin/courses" replace />;
    if (role === 'lms_admin') return <Navigate to="/admin/users" replace />;
    return <Navigate to="/courses/crs_py_101/syllabus" replace />;
  }

  return <Outlet />;
};
