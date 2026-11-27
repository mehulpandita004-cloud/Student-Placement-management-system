import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import {
  AdminRoute,
  GuestOnlyRoute,
  ProtectedRoute,
} from './components/auth/RouteGuards'
import AppLayout from './components/layout/AppLayout'
import { AuthProvider } from './context/AuthContext'
import AnalyticsPage from './pages/AnalyticsPage'
import ApplicationsPage from './pages/ApplicationsPage'
import CompaniesPage from './pages/CompaniesPage'
import CompanyProfilePage from './pages/CompanyProfilePage'
import DashboardPage from './pages/DashboardPage'
import DrivesPage from './pages/DrivesPage'
import LandingPage from './pages/LandingPage'
import AiAssistantPage from './pages/AiAssistantPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import SettingsPage from './pages/SettingsPage'
import StudentPortalPage from './pages/StudentPortalPage'
import StudentsPage from './pages/StudentsPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route
            path="/login"
            element={
              <GuestOnlyRoute>
                <LoginPage />
              </GuestOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestOnlyRoute>
                <RegisterPage />
              </GuestOnlyRoute>
            }
          />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/companies/:slug" element={<CompanyProfilePage />} />
          <Route
            path="/portal"
            element={
              <ProtectedRoute>
                <StudentPortalPage />
              </ProtectedRoute>
            }
          />

          <Route
            element={
              <AdminRoute>
                <AppLayout />
              </AdminRoute>
            }
          >
            <Route path="/admin" element={<DashboardPage />} />
            <Route path="/students" element={<StudentsPage />} />
            <Route path="/drives" element={<DrivesPage />} />
            <Route path="/applications" element={<ApplicationsPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/ai-assistant" element={<AiAssistantPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
