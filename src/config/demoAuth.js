import { isSupabaseConfigured } from '../lib/supabase'

/**
 * Production builds NEVER allow demo authentication bypasses.
 * Demo auto-login is only permitted in local development when Supabase
 * is not configured and VITE_AUTO_LOGIN === "true".
 */
export const isDemoModeAllowed =
  Boolean(import.meta.env.DEV) && !isSupabaseConfigured

export const isAutoLoginEnabled =
  isDemoModeAllowed && import.meta.env.VITE_AUTO_LOGIN === 'true'

export const DEFAULT_DEMO_ROLE =
  import.meta.env.VITE_DEMO_ROLE === 'student' ? 'student' : 'admin'

export const DEMO_PROFILES = {
  admin: {
    id: 'demo-admin-001',
    email: 'tpo.admin@placemate-demo.edu',
    fullName: 'TPO Admin',
    role: 'admin',
    defaultRoute: '/admin',
  },
  student: {
    id: 'demo-student-23CS018',
    email: 'ananya.verma@placemate-demo.edu',
    fullName: 'Ananya Verma',
    role: 'student',
    branch: 'CSE',
    rollNo: '23CS018',
    defaultRoute: '/portal',
  },
}

export function buildDemoUser(role = DEFAULT_DEMO_ROLE, overrides = {}) {
  if (!isDemoModeAllowed) return null
  const profile = DEMO_PROFILES[role] || DEMO_PROFILES.student
  return {
    id: overrides.id || profile.id,
    email: overrides.email || profile.email,
    user_metadata: {
      full_name: overrides.fullName || profile.fullName,
      role: profile.role,
      branch: overrides.branch || profile.branch || null,
      roll_no: overrides.rollNo || profile.rollNo || null,
    },
    isDemo: true,
  }
}

export function getHomeRouteForRole(role) {
  return role === 'admin' ? '/admin' : '/portal'
}
