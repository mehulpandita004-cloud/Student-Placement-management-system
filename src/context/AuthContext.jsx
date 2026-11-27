import { useCallback, useEffect, useState } from 'react'
import {
  buildDemoUser,
  DEFAULT_DEMO_ROLE,
  isAutoLoginEnabled,
  isDemoModeAllowed,
} from '../config/demoAuth'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { AuthContext } from './useAuth'

const DEMO_SESSION_KEY = 'placemate_demo_session'
const MANUAL_SIGNOUT_KEY = 'placemate_manual_signout'

function readDemoUser() {
  if (!isDemoModeAllowed) return null
  try {
    const raw = window.localStorage.getItem(DEMO_SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeDemoUser(user) {
  if (!isDemoModeAllowed) return
  try {
    window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user))
  } catch {
    // Ignore storage errors
  }
}

function clearDemoStorage() {
  try {
    window.localStorage.removeItem(DEMO_SESSION_KEY)
  } catch {
    // Ignore storage errors
  }
}

function hasManualSignOut() {
  try {
    return window.sessionStorage.getItem(MANUAL_SIGNOUT_KEY) === 'true'
  } catch {
    return false
  }
}

function setManualSignOut(flag) {
  try {
    if (flag) {
      window.sessionStorage.setItem(MANUAL_SIGNOUT_KEY, 'true')
    } else {
      window.sessionStorage.removeItem(MANUAL_SIGNOUT_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

function getInitialDemoUser() {
  if (!isDemoModeAllowed) {
    clearDemoStorage()
    return null
  }
  const existing = readDemoUser()
  if (existing) return existing

  if (isAutoLoginEnabled && !hasManualSignOut()) {
    const defaultDemo = buildDemoUser(DEFAULT_DEMO_ROLE)
    writeDemoUser(defaultDemo)
    return defaultDemo
  }

  return null
}

async function fetchProfileForUser(userId) {
  if (!supabase || !userId) return null
  const { data, error } = await supabase
    .from('profiles')
    .select('id, full_name, role, branch, roll_no')
    .eq('id', userId)
    .maybeSingle()

  if (error || !data) return null
  return data
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [demoUser, setDemoUser] = useState(getInitialDemoUser)
  const [loading, setLoading] = useState(isSupabaseConfigured)

  const syncUserAndProfile = useCallback(async (authUser) => {
    if (!authUser) {
      setUser(null)
      setProfile(null)
      return null
    }
    setUser(authUser)
    const dbProfile = await fetchProfileForUser(authUser.id)
    const normalizedProfile = dbProfile || {
      id: authUser.id,
      full_name:
        authUser.user_metadata?.full_name ||
        authUser.email?.split('@')[0] ||
        'Student',
      // Never trust client metadata for admin elevation
      role: 'student',
      branch: authUser.user_metadata?.branch || null,
      roll_no: authUser.user_metadata?.roll_no || null,
    }
    setProfile(normalizedProfile)
    return normalizedProfile
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return
    }

    let mounted = true

    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return
      await syncUserAndProfile(data?.session?.user ?? null)
      if (mounted) setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (!mounted) return
        await syncUserAndProfile(session?.user ?? null)
        if (mounted) setLoading(false)
      }
    )

    return () => {
      mounted = false
      listener?.subscription?.unsubscribe()
    }
  }, [syncUserAndProfile])

  const signIn = async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        error: new Error(
          'Supabase authentication is not configured for this environment.'
        ),
      }
    }
    setManualSignOut(false)
    const res = await supabase.auth.signInWithPassword({ email, password })
    if (!res.error && res.data?.user) {
      const loadedProfile = await syncUserAndProfile(res.data.user)
      return { ...res, profile: loadedProfile }
    }
    return res
  }

  /**
   * Public registration creates student accounts only.
   * Database trigger `on_auth_user_created` enforces role = 'student' on profiles.
   */
  const signUp = async ({ email, password, fullName, branch, rollNo }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        error: new Error(
          'Supabase authentication is not configured for this environment.'
        ),
      }
    }
    setManualSignOut(false)
    const res = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          branch,
          roll_no: rollNo,
        },
      },
    })
    if (!res.error && res.data?.session?.user) {
      await syncUserAndProfile(res.data.session.user)
    }
    return res
  }

  const enterDemoSession = ({ fullName, email, role } = {}) => {
    if (!isDemoModeAllowed) return null
    const nextDemo = buildDemoUser(role || DEFAULT_DEMO_ROLE, {
      fullName,
      email,
    })
    setManualSignOut(false)
    setDemoUser(nextDemo)
    writeDemoUser(nextDemo)
    return nextDemo
  }

  const signOut = async () => {
    setManualSignOut(true)
    setDemoUser(null)
    setUser(null)
    setProfile(null)
    clearDemoStorage()
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
    }
  }

  const activeUser = user || (isDemoModeAllowed ? demoUser : null)
  const effectiveRole = user
    ? profile?.role === 'admin'
      ? 'admin'
      : 'student'
    : isDemoModeAllowed && demoUser
      ? demoUser.user_metadata?.role === 'admin'
        ? 'admin'
        : 'student'
      : null

  return (
    <AuthContext.Provider
      value={{
        user: activeUser,
        profile,
        role: effectiveRole,
        isAdmin: effectiveRole === 'admin',
        isStudent: effectiveRole === 'student',
        isAuthenticated: Boolean(activeUser),
        isDemoSession: Boolean(!user && isDemoModeAllowed && demoUser),
        isDemoModeAllowed,
        isAutoLoginEnabled,
        isSupabaseConfigured,
        loading,
        signIn,
        signUp,
        enterDemoSession,
        signOut,
        refreshProfile: () =>
          user ? syncUserAndProfile(user) : Promise.resolve(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
