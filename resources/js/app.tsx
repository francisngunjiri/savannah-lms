import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import { ProtectedRoute } from './components/ProtectedRoute';

// Import the main CSS file
import '../css/app.css';

// Pages
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { CbcGradingPage } from './pages/CbcGradingPage';
import { LibraryPage } from './pages/LibraryPage';
import { AssessmentsPage } from './pages/AssessmentsPage';
import { AcademicsPage } from './pages/AcademicsPage';
import { QuizzesPage } from './pages/QuizzesPage';
import { FinancePage } from './pages/FinancePage';
import { AttendancePage } from './pages/AttendancePage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const NotFoundPage: React.FC = () => (
  <div className="flex items-center justify-center min-h-screen bg-gray-100">
    <div className="bg-white rounded-lg shadow-lg p-8 text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-2">404</h1>
      <p className="text-gray-600 mb-6">Page not found</p>
      <a href="/dashboard" className="text-blue-600 hover:text-blue-700 font-semibold">
        Back to Dashboard
      </a>
    </div>
  </div>
);

function App() {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Protected Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/academics"
            element={
              <ProtectedRoute requiredRoles={['teacher', 'student', 'guardian']}>
                <AcademicsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/library"
            element={
              <ProtectedRoute requiredRoles={['teacher', 'student', 'guardian', 'admin']}>
                <LibraryPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assessments"
            element={
              <ProtectedRoute requiredRoles={['teacher', 'admin']}>
                <AssessmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/assessments/cbc-grading"
            element={
              <ProtectedRoute requiredRoles={['teacher', 'admin']}>
                <CbcGradingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quizzes"
            element={
              <ProtectedRoute>
                <QuizzesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/finance"
            element={
              <ProtectedRoute requiredRoles={['guardian', 'admin']}>
                <FinancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/attendance"
            element={
              <ProtectedRoute>
                <AttendancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRoles={['admin']}>
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />

          {/* Default & 404 Routes */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
}

const root = createRoot(document.getElementById('app')!);
root.render(
  <StrictMode>
    <App />
  </StrictMode>,
);
