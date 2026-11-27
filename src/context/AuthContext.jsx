import { useEffect, useState } from 'react'
import {
  buildDemoUser,
  DEFAULT_DEMO_ROLE,
  isAutoLoginEnabled,
} from '../config/demoAuth'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { AuthContext } from './useAuth'

const DEMO_SESSION_KEY = 'placemate_demo_session'
const MANUAL_SIGNOUT_KEY = 'placemate_manual_signout'

function readDemoUser() {
  try {
    const raw = window.localStorage.getItem(DEMO_SESSION_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeDemoUser(user) {
  try {
    window.localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(user))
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
  const existing = readDemoUser()
  if (existing) return existing

  if (isAutoLoginEnabled && !hasManualSignOut()) {
    const defaultDemo = buildDemoUser(DEFAULT_DEMO_ROLE)
    writeDemoUser(defaultDemo)
    return defaultDemo
  }

  return null
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [demoUser, setDemoUser] = useState(getInitialDemoUser)
  const [loading, setLoading] = useState(
    isSupabaseConfigured && !isAutoLoginEnabled
  )

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return
    }

    let mounted = true

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return
      setUser(data?.session?.user ?? null)
      setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
      }
    )

    return () => {
      mounted = false
      listener?.subscription?.unsubscribe()
    }
  }, [])

  const signIn = async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        error: new Error(
          'Supabase Auth is not configured in .env. Use Preview Demo Sign-In or add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.'
        ),
      }
    }
    setManualSignOut(false)
    return supabase.auth.signInWithPassword({ email, password })
  }

  const signUp = async ({ email, password, fullName, role, branch, rollNo }) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        error: new Error(
          'Supabase Auth is not configured in .env. Use Preview Demo Registration or configure Supabase credentials.'
        ),
      }
    }
    setManualSignOut(false)
    return supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          role,
          branch,
          roll_no: rollNo,
        },
      },
    })
  }

  const enterDemoSession = ({ fullName, email, role } = {}) => {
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
    try {
      window.localStorage.removeItem(DEMO_SESSION_KEY)
    } catch {
      // Ignore storage errors
    }
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
    }
  }

  // Prefer real Supabase user whenever authenticated; fall back to demo user otherwise
  const activeUser = user || demoUser

  return (
    <AuthContext.Provider
      value={{
        user: activeUser,
        isAuthenticated: Boolean(activeUser),
        isDemoSession: Boolean(!user && demoUser),
        isAutoLoginEnabled,
        isSupabaseConfigured,
        loading,
        signIn,
        signUp,
        enterDemoSession,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
