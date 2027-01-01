import ResponderAccessPage from './pages/public/ResponderAccessPage'
import ResourcesPage from './pages/admin/ResourcesPage'
import { Routes, Route, Navigate } from 'react-router-dom'
import HomePage from './pages/public/HomePage'
import LoginPage from './pages/public/LoginPage'
import RegisterPage from './pages/public/RegisterPage'
import StatusPage from './pages/public/StatusPage'
import ProtectedRoute from './features/auth/ProtectedRoute'
import CitizenLayout from './components/layout/CitizenLayout'
import CitizenDashboard from './pages/citizen/CitizenDashboard'
import SafetyPage from './pages/citizen/SafetyPage'
import ReportIncidentPage from './pages/citizen/ReportIncidentPage'
import MyIncidentsPage from './pages/citizen/MyIncidentsPage'
import IncidentDetailsPage from './pages/citizen/IncidentDetailsPage'
import AdminLayout from './components/layout/AdminLayout'
import AdminDashboard from './pages/admin/AdminDashboard'
import ResponderDashboard from './pages/responder/ResponderDashboard'

import './styles/landing.css'
import './styles/routes.css'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      <Route element={<ProtectedRoute allowedRoles={['CITIZEN']} />}>
        <Route path="/citizen" element={<CitizenLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<CitizenDashboard />} />
          <Route path="report" element={<ReportIncidentPage />} />
          <Route path="incidents" element={<MyIncidentsPage />} />
          <Route path="incidents/:incidentId" element={<IncidentDetailsPage />} />
          <Route path="responder-access" element={<ResponderAccessPage />} />
          <Route path="safety" element={<SafetyPage />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['RESPONDER']} />}>
        <Route path="/responder" element={<Navigate to="/responder/dashboard" replace />} />
        <Route path="/responder/dashboard" element={<ResponderDashboard />} />
        <Route path="/responder/resources" element={<ResourcesPage />} />
      </Route>

      <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="resources" element={<ResourcesPage />} />
          <Route path="responder-access" element={<ResponderAccessPage />} />
        </Route>
      </Route>

      <Route path="/unauthorized" element={
        <StatusPage code="403" title="Access restricted."
          description="Your account does not have permission to access this workspace." />
      } />

      <Route path="*" element={
        <StatusPage code="404" title="Off the map."
          description="The page you are looking for could not be found." />
      } />
    </Routes>
  )
}
