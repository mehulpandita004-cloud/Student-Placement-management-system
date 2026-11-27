import {
  Bell,
  Briefcase,
  Building2,
  Calendar,
  Menu,
  Search,
  User,
  Users,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { searchDemoWorkspace } from '../../services/placementService'

const DEMO_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Microsoft Campus Drive Active',
    detail: '46 candidates shortlisted for Online Technical Assessment.',
    time: 'Today',
  },
  {
    id: 'notif-2',
    title: 'Deloitte Consulting Round Update',
    detail: 'Technology Consulting interviews scheduled for Nov 29.',
    time: '2 hrs ago',
  },
  {
    id: 'notif-3',
    title: 'Demonstration Data Persistence',
    detail: 'Edits, new drives, and applications are saved in localStorage.',
    time: 'Active',
  },
]

export default function Topbar({ onOpenSidebar, title }) {
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const navigate = useNavigate()
  const searchRef = useRef(null)
  const notifRef = useRef(null)

  const results = searchDemoWorkspace(query)
  const hasResults =
    results.students.length > 0 ||
    results.drives.length > 0 ||
    results.companies.length > 0

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleSelectResult = (to) => {
    setQuery('')
    setSearchOpen(false)
    navigate(to)
  }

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
            Academic Cycle 2026–27 · Demonstration Mode
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5 sm:gap-3.5">
        {/* Quick Search with Live Dropdown */}
        <div ref={searchRef} className="relative hidden md:block">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onFocus={() => setSearchOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value)
              setSearchOpen(true)
            }}
            placeholder="Search students, drives, companies..."
            aria-label="Quick search workspace"
            className="h-9 w-64 rounded-lg border border-slate-200 bg-slate-50/80 pr-3 pl-9 text-xs text-slate-700 placeholder-slate-400 transition outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-500/15 lg:w-72"
          />

          {searchOpen && query.trim() && (
            <div className="absolute right-0 left-0 mt-1.5 max-h-80 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2 shadow-xl">
              {!hasResults ? (
                <p className="px-3 py-4 text-center text-xs text-slate-500">
                  No matches found for &ldquo;{query}&rdquo;
                </p>
              ) : (
                <div className="space-y-2">
                  {results.students.length > 0 && (
                    <div>
                      <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Students
                      </p>
                      {results.students.map((s) => (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => handleSelectResult('/students')}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-blue-50"
                        >
                          <span className="inline-flex items-center gap-2 font-semibold text-[#0B1E3D]">
                            <Users className="h-3.5 w-3.5 text-[#2563EB]" />
                            {s.name}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {s.rollNo} · {s.branch}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.drives.length > 0 && (
                    <div>
                      <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Placement Drives
                      </p>
                      {results.drives.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => handleSelectResult('/drives')}
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-blue-50"
                        >
                          <span className="inline-flex items-center gap-2 font-semibold text-[#0B1E3D]">
                            <Briefcase className="h-3.5 w-3.5 text-[#2563EB]" />
                            {d.companyName}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {d.ctc}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.companies.length > 0 && (
                    <div>
                      <p className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Companies
                      </p>
                      {results.companies.map((c) => (
                        <button
                          key={c.slug}
                          type="button"
                          onClick={() =>
                            handleSelectResult(`/companies/${c.slug}`)
                          }
                          className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs hover:bg-blue-50"
                        >
                          <span className="inline-flex items-center gap-2 font-semibold text-[#0B1E3D]">
                            <Building2 className="h-3.5 w-3.5 text-[#2563EB]" />
                            {c.name}
                          </span>
                          <span className="text-[11px] text-slate-500">
                            {c.companyType}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Season Pill */}
        <div className="hidden items-center gap-1.5 rounded-lg border border-blue-100 bg-blue-50/80 px-2.5 py-1.5 text-xs font-medium text-[#1D3E73] xl:flex">
          <Calendar className="h-3.5 w-3.5 text-blue-600" />
          <span>2026–27 Batch</span>
        </div>

        {/* Direct Student Portal Switch */}
        <Link
          to="/portal"
          className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0B1E3D] transition hover:border-blue-200 hover:bg-blue-50/50 hover:text-[#2563EB] sm:inline-flex"
        >
          <User className="h-3.5 w-3.5 text-[#2563EB]" />
          <span>Student Portal</span>
        </Link>

        {/* Notifications Popover */}
        <div ref={notifRef} className="relative">
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            className="relative rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <Bell className="h-4.5 w-4.5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-600 ring-2 ring-white" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                <p className="font-display text-xs font-bold text-[#0B1E3D]">
                  Placement Cell Alerts (Demo)
                </p>
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-[#2563EB]">
                  {DEMO_NOTIFICATIONS.length} New
                </span>
              </div>
              <div className="mt-2.5 space-y-2.5">
                {DEMO_NOTIFICATIONS.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-xl bg-[#F4F7FB] p-2.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-semibold text-[#0B1E3D]">
                        {item.title}
                      </p>
                      <span className="text-[10px] text-slate-400">
                        {item.time}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Coordinator Badge */}
        <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/70 py-1 pr-3 pl-1.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1E3D] text-xs font-bold text-white">
            TP
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold leading-none text-slate-800">
              TPO Coordinator
            </p>
            <p className="mt-0.5 text-[10px] leading-none text-slate-500">
              Placement Cell Demo
            </p>
          </div>
        </div>
      </div>
    </header>
  )
}
