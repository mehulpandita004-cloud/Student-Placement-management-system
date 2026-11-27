import {
  ArrowRight,
  GraduationCap,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/useAuth'

const DEFAULT_NAV_LINKS = [
  { label: 'Home', targetId: 'home' },
  { label: 'Features', targetId: 'features' },
  { label: 'How It Works', targetId: 'how-it-works' },
  { label: 'About', targetId: 'about' },
  { label: 'Companies', to: '/companies' },
]

const ADMIN_PORTAL_CLASSES =
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#2563EB] px-4 text-sm font-semibold text-white shadow-sm shadow-blue-600/25 ring-1 ring-blue-500/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-md'

/**
 * Reusable sticky public navigation bar for PlaceMate AI.
 * Supports smooth section scrolling on the landing page and configurable auth routes.
 */
export default function Navbar({
  links = DEFAULT_NAV_LINKS,
  loginTo = '/login',
  getStartedTo = '/register',
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('home')
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { isAuthenticated, isAdmin, signOut } = useAuth()

  const handleSectionClick = (e, targetId) => {
    e.preventDefault()
    setActiveSection(targetId)
    setMobileMenuOpen(false)

    const scrollToTarget = () => {
      if (targetId === 'home') {
        const homeEl = document.getElementById('home')
        if (homeEl) {
          homeEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }
        return
      }

      const targetEl = document.getElementById(targetId)
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }

    if (pathname !== '/') {
      navigate('/')
      setTimeout(scrollToTarget, 60)
      return
    }

    scrollToTarget()
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 shadow-2xs backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <a
          href="#home"
          onClick={(e) => handleSectionClick(e, 'home')}
          className="group flex items-center gap-3 focus:outline-none"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#0B1E3D] to-blue-600 shadow-sm transition-transform duration-200 group-hover:scale-105">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <div className="flex items-center gap-1.5">
            <span className="font-display text-lg font-bold tracking-tight text-[#0B1E3D]">
              PlaceMate
            </span>
            <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-700 ring-1 ring-blue-200">
              AI
            </span>
          </div>
        </a>

        {/* Desktop Navigation Links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 lg:flex"
        >
          {links.map((item) => {
            if (item.to) {
              const isRouteActive = pathname.startsWith(item.to)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-150 ${
                    isRouteActive
                      ? 'bg-blue-50/80 text-blue-700'
                      : 'text-slate-600 hover:bg-slate-100/80 hover:text-[#0B1E3D]'
                  }`}
                >
                  {item.label}
                </Link>
              )
            }

            const isActive = pathname === '/' && activeSection === item.targetId
            return (
              <a
                key={item.targetId}
                href={`#${item.targetId}`}
                onClick={(e) => handleSectionClick(e, item.targetId)}
                className={`relative whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-50/80 text-blue-700'
                    : 'text-slate-600 hover:bg-slate-100/80 hover:text-[#0B1E3D]'
                }`}
              >
                {item.label}
              </a>
            )
          })}
        </nav>

        {/* Desktop Right Side Actions */}
        <div className="hidden items-center gap-2.5 lg:flex">
          {!isAuthenticated ? (
            <>
              <Link
                to={loginTo}
                className="whitespace-nowrap rounded-xl px-4 py-2 text-sm font-semibold text-[#0B1E3D] transition-colors duration-150 hover:bg-slate-100 hover:text-blue-700"
              >
                Login
              </Link>
              <Link
                to={getStartedTo}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-blue-600/20 transition-all duration-150 hover:bg-[#0B1E3D] hover:shadow-md"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/admin" className={`${ADMIN_PORTAL_CLASSES} py-2`}>
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Admin Portal</span>
              </Link>
            </>
          ) : isAdmin ? (
            <>
              <Link to="/admin" className={`${ADMIN_PORTAL_CLASSES} py-2`}>
                <ShieldCheck className="h-4 w-4 shrink-0" />
                <span>Admin Portal</span>
              </Link>
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/portal" className={`${ADMIN_PORTAL_CLASSES} py-2`}>
                <User className="h-4 w-4 shrink-0" />
                <span>My Portal</span>
              </Link>
              <button
                type="button"
                onClick={signOut}
                className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </>
          )}
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-slate-50 hover:text-[#0B1E3D] lg:hidden"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200/80 bg-white px-4 pt-3 pb-5 shadow-lg lg:hidden">
          <nav aria-label="Mobile navigation" className="space-y-1">
            {links.map((item) => {
              if (item.to) {
                const isRouteActive = pathname.startsWith(item.to)
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                      isRouteActive
                        ? 'bg-blue-50 text-blue-700'
                        : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B1E3D]'
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              }

              const isActive =
                pathname === '/' && activeSection === item.targetId
              return (
                <a
                  key={item.targetId}
                  href={`#${item.targetId}`}
                  onClick={(e) => handleSectionClick(e, item.targetId)}
                  className={`block rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-slate-700 hover:bg-slate-50 hover:text-[#0B1E3D]'
                  }`}
                >
                  {item.label}
                </a>
              )
            })}
          </nav>

          <div className="mt-4 flex flex-col gap-2.5 border-t border-slate-100 pt-4">
            {!isAuthenticated ? (
              <>
                <Link
                  to={loginTo}
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-center text-sm font-semibold text-[#0B1E3D] transition hover:bg-slate-50"
                >
                  Login
                </Link>
                <Link
                  to={getStartedTo}
                  onClick={() => setMobileMenuOpen(false)}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0B1E3D]"
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`${ADMIN_PORTAL_CLASSES} w-full py-2.5`}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Admin Portal</span>
                </Link>
              </>
            ) : isAdmin ? (
              <>
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`${ADMIN_PORTAL_CLASSES} w-full py-2.5`}
                >
                  <ShieldCheck className="h-4 w-4 shrink-0" />
                  <span>Admin Portal</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    signOut()
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/portal"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`${ADMIN_PORTAL_CLASSES} w-full py-2.5`}
                >
                  <User className="h-4 w-4 shrink-0" />
                  <span>My Portal</span>
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false)
                    signOut()
                  }}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Sign Out</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
