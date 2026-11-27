import { Navigate, useLocation } from 'react-router-dom'
import { getHomeRouteForUser } from '../../config/demoAuth'
import { useAuth } from '../../context/useAuth'

function AuthLoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F4F7FB] text-sm font-medium text-slate-600">
      Loading session...
    </div>
  )
}

/**
 * Protects workspace routes (/admin, /students, /drives, etc.).
 * Automatically satisfied when dev auto-login is active; redirects to /login if signed out.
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
 * Prevents already-authenticated users (including auto-logged-in demo sessions)
 * from stopping on /login or /register onboarding screens.
 */
export function GuestOnlyRoute({ children }) {
  const { user, isAuthenticated, loading } = useAuth()

  if (loading) {
    return <AuthLoadingScreen />
  }

  if (isAuthenticated) {
    return <Navigate to={getHomeRouteForUser(user)} replace />
  }

  return children
}
