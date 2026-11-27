import {
  BarChart3,
  Briefcase,
  Building2,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  Settings,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

const NAV_ITEMS = [
  { label: 'Dashboard', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Students', to: '/students', icon: Users },
  { label: 'Companies', to: '/companies', icon: Building2 },
  { label: 'Placement Drives', to: '/drives', icon: Briefcase },
  { label: 'Applications', to: '/applications', icon: ClipboardList },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'AI Assistant', to: '/ai-assistant', icon: Sparkles },
  { label: 'Settings', to: '/settings', icon: Settings },
]

export default function Sidebar({ isOpen, onClose }) {
  return (
    <>
      {/* Mobile / Tablet backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs transition-opacity lg:hidden ${
          isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-68 flex-col bg-gradient-to-b from-[#071329] via-[#0B1E3D] to-[#0F274D] text-slate-100 shadow-xl transition-transform duration-300 ease-out lg:static lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-md shadow-blue-950/50 ring-1 ring-white/20">
              <GraduationCap className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-base font-bold tracking-tight text-white">
                  PlaceMate
                </span>
                <span className="rounded-md bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-200 ring-1 ring-blue-400/30">
                  AI
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Placement Cell Suite
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Close navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400/80">
            Workspace
          </p>
          {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onClose}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-blue-600/90 text-white shadow-md shadow-blue-950/40 ring-1 ring-blue-400/30'
                    : 'text-slate-300 hover:bg-white/8 hover:text-white'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-4.5 w-4.5 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-blue-300'
                    }`}
                  />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Footer Status Card */}
        <div className="border-t border-white/10 p-4">
          <div className="rounded-xl bg-white/6 p-3.5 ring-1 ring-white/10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-blue-200">
                <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                <span>Demo Workspace</span>
              </div>
              <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-medium text-emerald-200">
                Active
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
              Demonstration dataset saved in browser localStorage.
            </p>
            <NavLink
              to="/portal"
              className="mt-2.5 inline-flex w-full items-center justify-center rounded-lg bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-white transition hover:bg-blue-600"
            >
              Switch to Student Portal
            </NavLink>
          </div>
        </div>
      </aside>
    </>
  )
}
