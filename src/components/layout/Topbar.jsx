import { Bell, Calendar, LogOut, Menu, Search } from 'lucide-react'
import { useAuth } from '../../context/useAuth'

export default function Topbar({ onOpenSidebar, title }) {
  const { user, profile, role, isDemoSession, signOut } = useAuth()
  const displayName =
    profile?.full_name || user?.user_metadata?.full_name || user?.email || 'TPO Admin'
  const initials = displayName
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .join('')
    .slice(0, 2)
    .toUpperCase()
  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 shadow-2xs transition hover:bg-slate-50 hover:text-slate-900 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div>
          <h2 className="font-display text-base font-bold text-slate-900 sm:text-lg">
            {title}
          </h2>
          <p className="hidden text-xs text-slate-500 sm:block">
            Academic Cycle 2026–27 · Placement &amp; Career Cell
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Quick Search */}
        <div className="relative hidden md:block">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search students, drives, companies..."
            className="h-9 w-64 rounded-lg border border-slate-200 bg-slate-50/80 pr-3 pl-9 text-xs text-slate-700 placeholder-slate-400 transition outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/15 lg:w-72"
          />
        </div>

        {/* Season Pill */}
        <div className="hidden items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50/80 px-2.5 py-1.5 text-xs font-medium text-[#1D3E73] xl:flex">
          <Calendar className="h-3.5 w-3.5 text-blue-600" />
          <span>2026–27 Batch</span>
        </div>

        {/* Notifications */}
        <button
          type="button"
          className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
          aria-label="Notifications"
        >
          <Bell className="h-4.5 w-4.5" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" />
        </button>

        {/* Admin Profile */}
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 py-1 pr-3 pl-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1E3D] text-xs font-bold text-white">
            {initials || 'TP'}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold leading-none text-slate-800">
              {displayName}
            </p>
            <p className="mt-0.5 text-[10px] leading-none text-slate-500">
              {isDemoSession
                ? 'Dev Demo'
                : role === 'admin'
                  ? 'Placement Officer'
                  : 'Student'}
            </p>
          </div>
          {user && (
            <button
              type="button"
              onClick={signOut}
              title="Sign out"
              aria-label="Sign out"
              className="ml-1 rounded-md p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
