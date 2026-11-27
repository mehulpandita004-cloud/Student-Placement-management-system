import { Navigate, useLocation } from 'react-router-dom'
import { getHomeRouteForRole } from '../../config/demoAuth'
import { useAuth } from '../../context/useAuth'

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F7FB] text-sm font-medium text-slate-600">
      Verifying session...
    </div>
  )
}

/**
 * Requires an authenticated session (either Student or Admin).
 */
export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <AuthLoadingScreen />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  return children
}

/**
 * Restricts administrative routes (/admin, /students, /drives, /applications, /analytics, /settings)
 * exclusively to users with authoritative role === 'admin'.
 * Authenticated students are redirected to /portal.
 */
export function AdminRoute({ children }) {
  const { isAuthenticated, isAdmin, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <AuthLoadingScreen />
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />
  }

  if (!isAdmin) {
    return <Navigate to="/portal" replace />
  }

  return children
}

/**
 * Redirects authenticated users off /login and /register to their role workspace.
 */
export function GuestOnlyRoute({ children }) {
  const { role, isAuthenticated, loading } = useAuth()

  if (loading) {
    return <AuthLoadingScreen />
  }

  if (isAuthenticated) {
    return <Navigate to={getHomeRouteForRole(role)} replace />
  }

  return children
}
