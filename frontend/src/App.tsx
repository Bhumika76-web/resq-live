import { Routes, Route, Navigate } from 'react-router-dom'

import HomePage from './pages/public/HomePage'
import LoginPage from './pages/public/LoginPage'
import RegisterPage from './pages/public/RegisterPage'
import StatusPage from './pages/public/StatusPage'

import ProtectedRoute from './features/auth/ProtectedRoute'
import PortalPlaceholder from './components/layout/PortalPlaceholder'
import CitizenLayout from './components/layout/CitizenLayout'

import CitizenPendingPage from './pages/citizen/CitizenPendingPage'
import CitizenDashboard from './pages/citizen/CitizenDashboard'
import SafetyPage from './pages/citizen/SafetyPage'

import './styles/landing.css'
import './styles/routes.css'

export default function App() {
  return (
    <Routes>
      {/* Public routes */}

      <Route path="/" element={<HomePage />} />

      <Route path="/login" element={<LoginPage />} />

      <Route path="/register" element={<RegisterPage />} />

      {/* Citizen routes */}

      <Route
        element={
          <ProtectedRoute allowedRoles={['CITIZEN']} />
        }
      >
        <Route path="/citizen" element={<CitizenLayout />}>
          <Route
            index
            element={<Navigate to="dashboard" replace />}
          />

          <Route
            path="dashboard"
            element={<CitizenDashboard />}
          />

          <Route
            path="report"
            element={
              <CitizenPendingPage
                title="Report an incident"
                description="Incident reporting is under development."
              />
            }
          />

          <Route
            path="incidents"
            element={
              <CitizenPendingPage
                title="My incidents"
                description="Incident tracking will be available after the backend integration."
              />
            }
          />

          <Route
            path="safety"
            element={<SafetyPage />}
          />
        </Route>
      </Route>

      {/* Responder routes */}

      <Route
        element={
          <ProtectedRoute allowedRoles={['RESPONDER']} />
        }
      >
        <Route
          path="/responder"
          element={
            <Navigate to="/responder/dashboard" replace />
          }
        />

        <Route
          path="/responder/dashboard"
          element={
            <PortalPlaceholder title="Responder workspace" />
          }
        />
      </Route>

      {/* Admin routes */}

      <Route
        element={
          <ProtectedRoute allowedRoles={['ADMIN']} />
        }
      >
        <Route
          path="/admin"
          element={
            <Navigate to="/admin/dashboard" replace />
          }
        />

        <Route
          path="/admin/dashboard"
          element={
            <PortalPlaceholder title="Admin command center" />
          }
        />
      </Route>

      {/* Unauthorized page */}

      <Route
        path="/unauthorized"
        element={
          <StatusPage
            code="403"
            title="Access restricted."
            description="Your account does not have permission to access this workspace."
          />
        }
      />

      {/* Not found page */}

      <Route
        path="*"
        element={
          <StatusPage
            code="404"
            title="Off the map."
            description="The page you are looking for could not be found."
          />
        }
      />
    </Routes>
  )
}
