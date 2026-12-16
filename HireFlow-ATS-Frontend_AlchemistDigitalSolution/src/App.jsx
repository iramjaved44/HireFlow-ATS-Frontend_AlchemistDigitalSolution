import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import ProtectedRoute from './components/ProtectedRoute';
import WorkspaceLayout from './components/WorkspaceLayout';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import CareerPortalPage from './pages/CareerPortalPage';
import TrackApplicationPage from './pages/TrackApplicationPage';
import ScheduleBookingPage from './pages/ScheduleBookingPage';
import DashboardPage from './pages/DashboardPage';
import PipelinePage from './pages/PipelinePage';
import AvailabilityPage from './pages/AvailabilityPage';

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Marketing & Entry Home */}
            <Route path="/" element={<HomePage />} />

            {/* Authentication */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Multi-Tenant Public Career Portal & Candidate Flows */}
            <Route path="/careers/:companySlug" element={<CareerPortalPage />} />
            <Route path="/track/:applicationId" element={<TrackApplicationPage />} />
            <Route path="/schedule/:bookingToken" element={<ScheduleBookingPage />} />

            {/* Protected Recruiter / Admin / Interviewer Workspace */}
            <Route
              path="/workspace"
              element={
                <ProtectedRoute>
                  <WorkspaceLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<DashboardPage />} />
              <Route path="pipeline" element={<PipelinePage />} />
              <Route path="availability" element={<AvailabilityPage />} />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
