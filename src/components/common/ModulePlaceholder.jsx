import { ArrowLeft, Sparkles } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function ModulePlaceholder({
  title,
  description,
  icon: Icon,
  plannedFeatures = [],
}) {
  return (
    <div className="animate-fade-slide-up mx-auto max-w-4xl py-6">
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-gradient-to-r from-[#0B1E3D] to-[#1D3E73] px-6 py-8 text-white sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/20 backdrop-blur-sm">
                {Icon && <Icon className="h-6 w-6 text-blue-200" />}
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-100 ring-1 ring-blue-300/30">
                  <Sparkles className="h-3 w-3" />
                  Module Foundation Ready
                </div>
                <h1 className="mt-1.5 text-2xl font-bold tracking-tight">
                  {title}
                </h1>
              </div>
            </div>

            <Link
              to="/admin"
              className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3.5 py-2 text-sm font-medium text-white ring-1 ring-white/20 transition hover:bg-white/20"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Dashboard
            </Link>
          </div>
          <p className="mt-3 max-w-2xl text-sm text-blue-100/90">
            {description}
          </p>
        </div>

        <div className="p-6 sm:p-8">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
            Planned Capabilities
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {plannedFeatures.map((feature) => (
              <div
                key={feature}
                className="flex items-start gap-3 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3.5 transition hover:border-blue-200 hover:bg-blue-50/40"
              >
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                <span className="text-sm font-medium text-slate-700">
                  {feature}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-xs text-slate-600">
            This module is queued for the next build phase after Admin Dashboard
            approval. Navigation and routing are live.
          </div>
        </div>
      </div>
    </div>
  )
}
