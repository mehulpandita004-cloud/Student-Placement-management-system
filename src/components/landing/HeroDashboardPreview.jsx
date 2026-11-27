import {
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react'

const PREVIEW_METRICS = [
  {
    label: 'Total Students',
    value: '1,248',
    icon: Users,
    badge: '+8.4%',
    iconClass: 'bg-blue-50 text-[#2563EB]',
  },
  {
    label: 'Placed Students',
    value: '892',
    icon: Award,
    badge: '71.5%',
    iconClass: 'bg-[#142B4D]/8 text-[#142B4D]',
  },
  {
    label: 'Active Companies',
    value: '64',
    icon: Building2,
    badge: '18 new',
    iconClass: 'bg-sky-50 text-sky-700',
  },
  {
    label: 'Placement Rate',
    value: '71.5%',
    icon: TrendingUp,
    badge: '+4.8%',
    iconClass: 'bg-emerald-50 text-emerald-700',
  },
]

const BRANCH_PROGRESS = [
  { branch: 'CSE', pct: 88, color: 'bg-[#142B4D]' },
  { branch: 'IT', pct: 84, color: 'bg-[#2563EB]' },
  { branch: 'ECE', pct: 70, color: 'bg-blue-500' },
  { branch: 'EEE', pct: 60, color: 'bg-sky-400' },
  { branch: 'MECH', pct: 52, color: 'bg-blue-300' },
]

const PREVIEW_ACTIVITIES = [
  {
    title: 'Atlassian India',
    detail: '28 CSE & IT candidates shortlisted for Round 2',
    status: 'Shortlisted',
    statusClass: 'bg-blue-50 text-[#2563EB]',
  },
  {
    title: 'Aarav Sharma · CSE',
    detail: 'Accepted SDE-I full-time offer (24.5 LPA)',
    status: 'Placed',
    statusClass: 'bg-emerald-50 text-emerald-700',
  },
]

/**
 * Illustrative SaaS dashboard preview rendered in the Hero Section.
 * Uses static sample data purely as a visual product preview.
 */
export default function HeroDashboardPreview() {
  return (
    <div id="hero-preview" className="relative mx-auto w-full max-w-xl">
      {/* Soft ambient glow behind floating card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-tr from-[#2563EB]/15 via-sky-200/25 to-[#142B4D]/10 blur-xl"
      />

      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-2xl shadow-[#142B4D]/10">
        {/* Window Top Chrome */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/80 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-slate-300" />
            <span className="ml-2 text-xs font-semibold text-[#142B4D]">
              PlaceMate AI · Placement Overview
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-[#2563EB] ring-1 ring-blue-200/70">
            <Sparkles className="h-3 w-3" />
            Sample Preview
          </span>
        </div>

        {/* Preview Body */}
        <div className="space-y-4 p-4 sm:p-5">
          {/* 4 KPI Mini Cards */}
          <div className="grid grid-cols-2 gap-3">
            {PREVIEW_METRICS.map(
              ({ label, value, icon: Icon, badge, iconClass }) => (
                <div
                  key={label}
                  className="rounded-xl border border-slate-200/80 bg-[#F4F7FB]/70 p-3 transition-colors duration-150 hover:border-blue-200 hover:bg-white"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className={`flex h-7 w-7 items-center justify-center rounded-lg ${iconClass}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600 ring-1 ring-slate-200/80">
                      {badge}
                    </span>
                  </div>
                  <p className="mt-2.5 text-[11px] font-medium text-slate-500">
                    {label}
                  </p>
                  <p className="font-display mt-0.5 text-lg font-bold tracking-tight text-[#142B4D] sm:text-xl">
                    {value}
                  </p>
                </div>
              )
            )}
          </div>

          {/* Placement Progress Visualization */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-[#142B4D]">
                  Placement Progress by Branch
                </p>
                <p className="text-[11px] text-slate-500">
                  Illustrative cohort conversion · Cycle 2026–27
                </p>
              </div>
              <span className="rounded-lg bg-[#142B4D] px-2 py-0.5 text-[11px] font-semibold text-white">
                71.5% Overall
              </span>
            </div>

            {/* Overall Progress Bar */}
            <div className="mt-3">
              <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#142B4D] to-[#2563EB]"
                  style={{ width: '71.5%' }}
                />
              </div>
            </div>

            {/* Mini Branch Bars */}
            <div className="mt-3.5 grid grid-cols-5 items-end gap-2 pt-1">
              {BRANCH_PROGRESS.map(({ branch, pct, color }) => (
                <div key={branch} className="flex flex-col items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-slate-500">
                    {pct}%
                  </span>
                  <div className="flex h-16 w-full items-end rounded-md bg-slate-100/90 p-1">
                    <div
                      className={`w-full rounded-sm ${color} transition-all duration-300`}
                      style={{ height: `${pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-[#142B4D]">
                    {branch}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Placement Activity */}
          <div className="rounded-xl border border-slate-200/80 bg-[#F4F7FB]/60 p-3.5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#142B4D]">
                <Briefcase className="h-3.5 w-3.5 text-[#2563EB]" />
                Recent Placement Activity
              </span>
              <span className="text-[10px] font-medium text-slate-400">
                Illustrative Feed
              </span>
            </div>

            <div className="space-y-2">
              {PREVIEW_ACTIVITIES.map((item) => (
                <div
                  key={item.title}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/70 bg-white px-3 py-2"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#142B4D]">
                      {item.title}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {item.detail}
                    </p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${item.statusClass}`}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {item.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
