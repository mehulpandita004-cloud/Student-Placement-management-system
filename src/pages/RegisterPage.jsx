import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  GraduationCap,
  Info,
  Lock,
  Mail,
  ShieldCheck,
  User,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DEFAULT_DEMO_ROLE, DEMO_PROFILES } from '../config/demoAuth'
import { useAuth } from '../context/useAuth'
import { BRANCH_OPTIONS } from '../data/companiesData'

export default function RegisterPage() {
  const { signUp, enterDemoSession, isSupabaseConfigured } = useAuth()
  const navigate = useNavigate()

  const [role, setRole] = useState(DEFAULT_DEMO_ROLE)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [branch, setBranch] = useState('CSE')
  const [rollNo, setRollNo] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [successMsg, setSuccessMsg] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setSuccessMsg('')

    if (!fullName.trim() || !email.trim() || password.length < 6) {
      setErrorMsg(
        'Please fill in your full name, email, and a password of at least 6 characters.'
      )
      return
    }

    setSubmitting(true)
    const { error } = await signUp({
      email: email.trim(),
      password,
      fullName: fullName.trim(),
      role,
      branch: role === 'student' ? branch : null,
      rollNo: role === 'student' ? rollNo.trim().toUpperCase() : null,
    })
    setSubmitting(false)

    if (error) {
      setErrorMsg(error.message)
      return
    }

    setSuccessMsg(
      'Account created! Check your email for confirmation or proceed to Sign In.'
    )
  }

  const handleDemoEnter = () => {
    enterDemoSession({
      fullName: fullName.trim() || undefined,
      email: email.trim() || undefined,
      role,
    })
    navigate(DEMO_PROFILES[role]?.defaultRoute || '/companies', {
      replace: true,
    })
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
        <div className="animate-fade-slide-up w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-[#142B4D]/8">
          <div className="bg-gradient-to-r from-[#0B1E3D] to-[#1D3E73] px-6 py-6 text-white sm:px-8">
            <h1 className="font-display text-2xl font-bold tracking-tight">
              Get Started with PlaceMate AI
            </h1>
            <p className="mt-1 text-xs text-blue-100/85">
              Onboard as a graduating student or campus placement officer.
            </p>
          </div>

          <div className="p-6 sm:p-8">
            {/* Role Toggle */}
            <div className="grid grid-cols-2 gap-2 rounded-xl bg-[#F4F7FB] p-1">
              {[
                { id: 'student', label: 'Student Onboarding', icon: User },
                { id: 'admin', label: 'Placement Officer', icon: ShieldCheck },
              ].map(({ id, label, icon: Icon }) => {
                const active = role === id
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRole(id)}
                    className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
                      active
                        ? 'bg-white text-[#0B1E3D] shadow-2xs'
                        : 'text-slate-500 hover:text-[#0B1E3D]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 text-[#2563EB]" />
                    {label}
                  </button>
                )
              })}
            </div>

            <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-blue-100 bg-blue-50/70 px-3.5 py-2.5 text-[11px] leading-relaxed text-[#142B4D]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2563EB]" />
              <p>
                {isSupabaseConfigured
                  ? 'Registrations are saved to Supabase Auth.'
                  : 'Supabase is not configured in .env yet. Use Preview Onboarding below to explore the workspace.'}
              </p>
            </div>

            {errorMsg && (
              <p className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                {errorMsg}
              </p>
            )}

            {successMsg && (
              <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Full Name
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Ananya Verma"
                  className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-[#F4F7FB]/60 px-3.5 text-sm outline-none transition focus:border-[#2563EB] focus:bg-white"
                />
              </div>

              {role === 'student' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Branch
                    </label>
                    <select
                      value={branch}
                      onChange={(e) => setBranch(e.target.value)}
                      className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-[#F4F7FB]/60 px-3 text-sm outline-none focus:border-[#2563EB] focus:bg-white"
                    >
                      {BRANCH_OPTIONS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Roll Number
                    </label>
                    <input
                      type="text"
                      value={rollNo}
                      onChange={(e) => setRollNo(e.target.value)}
                      placeholder="e.g. 23CS018"
                      className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-[#F4F7FB]/60 px-3.5 text-sm outline-none focus:border-[#2563EB] focus:bg-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Institutional Email
                </label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@campus.edu"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-[#F4F7FB]/60 pr-3 pl-10 text-sm outline-none transition focus:border-[#2563EB] focus:bg-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Password (min. 6 characters)
                </label>
                <div className="relative mt-1.5">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a secure password"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-[#F4F7FB]/60 pr-3 pl-10 text-sm outline-none transition focus:border-[#2563EB] focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#0B1E3D] disabled:opacity-60"
              >
                <span>
                  {submitting ? 'Creating Account...' : 'Create Account'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {!isSupabaseConfigured && (
              <button
                type="button"
                onClick={handleDemoEnter}
                className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-[#F4F7FB] text-xs font-semibold text-[#0B1E3D] transition hover:border-blue-200 hover:bg-blue-50"
              >
                Launch Preview Onboarding ({role === 'admin' ? 'Admin' : 'Student'})
              </button>
            )}

            <p className="mt-6 text-center text-xs text-slate-500">
              Already registered?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#2563EB] hover:underline"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </main>
    </div>
  )
}
