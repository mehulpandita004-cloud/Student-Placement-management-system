import {
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Info,
  Lock,
  Mail,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  DEFAULT_DEMO_ROLE,
  getHomeRouteForRole,
} from '../config/demoAuth'
import { useAuth } from '../context/useAuth'

export default function LoginPage() {
  const {
    signIn,
    enterDemoSession,
    isSupabaseConfigured,
    isDemoModeAllowed,
  } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your email address and password.')
      return
    }

    setSubmitting(true)
    const { error, profile } = await signIn({
      email: email.trim(),
      password,
    })
    setSubmitting(false)

    if (error) {
      setErrorMsg(error.message)
      return
    }

    const userRole = profile?.role === 'admin' ? 'admin' : 'student'
    const fallbackRoute = getHomeRouteForRole(userRole)
    const requestedFrom = location.state?.from

    // Never redirect a student back into an admin-only route
    const targetRoute =
      userRole === 'admin' && requestedFrom ? requestedFrom : fallbackRoute

    navigate(targetRoute, { replace: true })
  }

  const handleDevDemoEnter = (role) => {
    enterDemoSession({
      email: email.trim() || undefined,
      role,
    })
    navigate(getHomeRouteForRole(role), { replace: true })
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FB] text-slate-900">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition hover:text-[#2563EB]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>

        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B1E3D] to-[#2563EB]">
            <GraduationCap className="h-4.5 w-4.5 text-white" />
          </div>
          <span className="font-display text-base font-bold text-[#0B1E3D]">
            PlaceMate <span className="text-[#2563EB]">AI</span>
          </span>
        </Link>
      </div>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:px-6">
        <div className="animate-fade-slide-up w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-[#142B4D]/8">
          <div className="bg-gradient-to-r from-[#0B1E3D] to-[#1D3E73] px-6 py-6 text-white sm:px-8">
            <h1 className="font-display text-2xl font-bold tracking-tight">
              Sign In to PlaceMate AI
            </h1>
            <p className="mt-1 text-xs text-blue-100/85">
              Sign in with your institutional account to access your student or
              placement officer workspace.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            {!isSupabaseConfigured && (
              <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-[11px] leading-relaxed text-amber-900">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                <p>
                  Supabase environment variables are not configured in this
                  build. Add <code>VITE_SUPABASE_URL</code> and{' '}
                  <code>VITE_SUPABASE_ANON_KEY</code> to enable authentication.
                </p>
              </div>
            )}

            {errorMsg && (
              <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {errorMsg}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@campus.edu"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-[#F4F7FB]/60 pr-3 pl-10 text-sm outline-none transition focus:border-[#2563EB] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-[#F4F7FB]/60 pr-3 pl-10 text-sm outline-none transition focus:border-[#2563EB] focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#0B1E3D] disabled:opacity-60"
              >
                <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {isDemoModeAllowed && (
              <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                <p className="text-center text-[11px] font-medium text-slate-400">
                  Local Dev Only (Supabase Unconfigured)
                </p>
                <button
                  type="button"
                  onClick={() => handleDevDemoEnter(DEFAULT_DEMO_ROLE)}
                  className="inline-flex h-9 w-full items-center justify-center rounded-xl border border-slate-200 bg-[#F4F7FB] text-xs font-semibold text-[#0B1E3D] transition hover:border-blue-200 hover:bg-blue-50"
                >
                  Continue in Dev Demo Mode ({DEFAULT_DEMO_ROLE})
                </button>
              </div>
            )}

            <p className="mt-6 text-center text-xs text-slate-500">
              New student?{' '}
              <Link
                to="/register"
                className="font-semibold text-[#2563EB] hover:underline"
              >
                Create student account
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
