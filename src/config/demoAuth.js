import { isSupabaseConfigured } from '../lib/supabase'

const rawAutoLogin = import.meta.env.VITE_AUTO_LOGIN

/**
 * Gates automatic demo login to local development only.
 * - Enabled when VITE_AUTO_LOGIN === "true" in dev mode.
 * - Also enabled by default in local dev when Supabase is unconfigured,
 *   unless explicitly disabled with VITE_AUTO_LOGIN="false".
 */
export const isAutoLoginEnabled =
  Boolean(import.meta.env.DEV) &&
  (rawAutoLogin === 'true' ||
    (!isSupabaseConfigured && rawAutoLogin !== 'false'))

/**
 * Default demo profile role when auto-login triggers ("admin" or "student").
 * Override via VITE_DEMO_ROLE in .env.local.
 */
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
    defaultRoute: '/companies',
  },
}

export function buildDemoUser(role = DEFAULT_DEMO_ROLE, overrides = {}) {
  const profile = DEMO_PROFILES[role] || DEMO_PROFILES.admin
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

export function getHomeRouteForUser(user) {
  const role = user?.user_metadata?.role
  return role === 'student' ? '/companies' : '/admin'
}
