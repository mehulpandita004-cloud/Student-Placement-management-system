import {
  ArrowUpRight,
  Award,
  Briefcase,
  Building2,
  TrendingUp,
  Users,
} from 'lucide-react'

const ICONS = {
  Users,
  Award,
  Building2,
  Briefcase,
  TrendingUp,
}

const ACCENT_MAP = {
  blue: {
    iconBg: 'bg-blue-50 text-blue-600 ring-blue-100',
    glow: 'hover:border-blue-200',
  },
  navy: {
    iconBg: 'bg-[#0B1E3D]/8 text-[#0B1E3D] ring-[#0B1E3D]/15',
    glow: 'hover:border-[#1D3E73]/30',
  },
  indigo: {
    iconBg: 'bg-indigo-50 text-indigo-600 ring-indigo-100',
    glow: 'hover:border-indigo-200',
  },
  sky: {
    iconBg: 'bg-sky-50 text-sky-600 ring-sky-100',
    glow: 'hover:border-sky-200',
  },
  emerald: {
    iconBg: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    glow: 'hover:border-emerald-200',
  },
}

export default function StatCard({ item }) {
  const Icon = ICONS[item.icon] || Users
  const accent = ACCENT_MAP[item.accent] || ACCENT_MAP.blue

  return (
    <div
      className={`group rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md ${accent.glow}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`flex h-11 w-11 items-center justify-center rounded-xl ring-1 transition-transform duration-200 group-hover:scale-105 ${accent.iconBg}`}
        >
          <Icon className="h-5 w-5" />
        </div>

        <span
          className={`inline-flex items-center gap-0.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
            item.trend === 'up'
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-blue-50 text-blue-700'
          }`}
        >
          {item.trend === 'up' && <ArrowUpRight className="h-3.5 w-3.5" />}
          {item.change}
        </span>
      </div>

      <div className="mt-4">
        <p className="text-xs font-medium text-slate-500">{item.label}</p>
        <p className="font-display mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-[26px]">
          {item.value}
        </p>
        <p className="mt-1 text-xs text-slate-400">{item.subtitle}</p>
      </div>
    </div>
  )
}
