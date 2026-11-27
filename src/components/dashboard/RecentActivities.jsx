import { Clock } from 'lucide-react'
import StatusBadge from '../common/StatusBadge'

export default function RecentActivities({ activities }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Recent Placement Activities
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Live feed of shortlists, offers, and drive updates
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
          <Clock className="h-3.5 w-3.5 text-slate-500" />
          Latest Updates
        </span>
      </div>

      <div className="overflow-x-auto">
        {activities.length > 0 ? (
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                <th className="px-5 py-3 sm:px-6">Entity / Candidate</th>
                <th className="px-4 py-3">Activity</th>
                <th className="px-4 py-3">Track / Branch</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right sm:px-6">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activities.map((item) => (
                <tr
                  key={item.id}
                  className="transition-colors hover:bg-blue-50/35"
                >
                  <td className="px-5 py-3.5 sm:px-6">
                    <p className="font-semibold text-slate-900">
                      {item.studentOrCompany}
                    </p>
                    <p className="text-xs text-slate-400">{item.category}</p>
                  </td>
                  <td className="max-w-xs px-4 py-3.5 text-xs leading-relaxed text-slate-600">
                    {item.detail}
                  </td>
                  <td className="px-4 py-3.5 text-xs font-semibold text-[#0B1E3D]">
                    {item.packageInfo}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={item.status} />
                  </td>
                  <td className="px-5 py-3.5 text-right text-xs whitespace-nowrap text-slate-400 sm:px-6">
                    {item.timestamp}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="px-6 py-10 text-center text-xs text-slate-500">
            No placement activities recorded yet. Create a placement drive or
            review incoming student applications to see live updates here.
          </div>
        )}
      </div>
    </div>
  )
}
