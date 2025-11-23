import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { MainLayout } from '@/layouts/MainLayout'; // Import MainLayout

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
  layout?: React.ComponentType<{ children: React.ReactNode }>; // Add layout prop
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, requiredRoles, layout: Layout = MainLayout }) => { // Default to MainLayout
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRoles && user && !requiredRoles.includes(user.role)) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return <Layout>{children}</Layout>; // Wrap children with the Layout
};
