const STATUS_STYLES = {
  Placed: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Selected: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Offer: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  Completed: 'bg-blue-50 text-blue-700 ring-blue-600/20',
  Active: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  Eligible: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  Shortlisted: 'bg-blue-50 text-[#2563EB] ring-blue-600/20',
  Applied: 'bg-slate-100 text-slate-700 ring-slate-500/20',
  'Technical Round': 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  'HR Round': 'bg-violet-50 text-violet-700 ring-violet-600/20',
  'In Progress': 'bg-amber-50 text-amber-700 ring-amber-600/20',
  Upcoming: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20',
  'Opted Out': 'bg-slate-100 text-slate-500 ring-slate-400/20',
}

export default function StatusBadge({ status }) {
  const style =
    STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 ring-slate-500/20'

  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
      {status}
    </span>
  )
}
