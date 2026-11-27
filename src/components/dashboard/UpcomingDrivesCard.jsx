import { ArrowRight, CalendarDays } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function UpcomingDrivesCard({ drives }) {
  return (
    <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Active Placement Drives
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Applicant turnout vs. eligible pool
          </p>
        </div>
        <Link
          to="/drives"
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 transition hover:text-blue-700"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mt-4 flex-1 space-y-3.5">
        {drives.length === 0 && (
          <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 p-6 text-center text-xs text-slate-500">
            No active or upcoming placement drives yet.
          </div>
        )}
        {drives.map((drive) => {
          const pct = Math.min(
            100,
            Math.round((drive.appliedCount / Math.max(drive.eligibleCount, 1)) * 100)
          )

          return (
            <div
              key={drive.id}
              className="rounded-xl border border-slate-200/70 bg-slate-50/60 p-3.5 transition hover:border-blue-200 hover:bg-blue-50/30"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {drive.company}
                  </p>
                  <p className="text-xs text-slate-500">{drive.role}</p>
                </div>
                <span className="rounded-lg bg-[#0B1E3D] px-2 py-0.5 text-xs font-semibold text-white">
                  {drive.ctc}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                <div className="flex flex-wrap gap-1">
                  {drive.branches.map((branch) => (
                    <span
                      key={branch}
                      className="rounded bg-white px-1.5 py-0.5 font-medium text-slate-600 ring-1 ring-slate-200"
                    >
                      {branch}
                    </span>
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 font-medium text-slate-600">
                  <CalendarDays className="h-3 w-3 text-blue-600" />
                  {drive.deadline}
                </span>
              </div>

              <div className="mt-3">
                <div className="mb-1 flex justify-between text-[11px]">
                  <span className="text-slate-500">
                    {drive.appliedCount} / {drive.eligibleCount} applied
                  </span>
                  <span className="font-semibold text-blue-700">{pct}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#0B1E3D] to-blue-600 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
