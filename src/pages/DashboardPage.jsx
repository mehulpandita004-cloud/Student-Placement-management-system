import { Download, Plus, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import BranchPlacementChart from '../components/dashboard/BranchPlacementChart'
import PlacementTrendChart from '../components/dashboard/PlacementTrendChart'
import RecentActivities from '../components/dashboard/RecentActivities'
import StatCard from '../components/dashboard/StatCard'
import UpcomingDrivesCard from '../components/dashboard/UpcomingDrivesCard'
import { computeDemoDashboardSummary } from '../services/placementService'

export default function DashboardPage() {
  const [summary] = useState(() => computeDemoDashboardSummary())
  const {
    kpis,
    monthlyTrend: trendData,
    branchPlacement: branchData,
    recentActivities: activities,
    upcomingDrives: drives,
  } = summary

  const placedKpiValue = kpis.find((k) => k.id === 'percentage')?.value || '0.0%'
  const companiesKpiValue = kpis.find((k) => k.id === 'companies')?.value || '0'
  const drivesKpiValue = kpis.find((k) => k.id === 'drives')?.value || '0'

  return (
    <div className="animate-fade-slide-up space-y-6">
      {/* Executive Welcome Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#071329] via-[#0B1E3D] to-[#1D3E73] p-6 text-white shadow-md sm:px-8 sm:py-7">
        <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-sky-400/15 blur-2xl" />

        <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-100 ring-1 ring-white/15">
              <Sparkles className="h-3.5 w-3.5 text-blue-300" />
              <span>College Demonstration Mode · Sample Data</span>
            </div>
            <h1 className="font-display mt-3 text-2xl font-bold tracking-tight sm:text-[28px]">
              Welcome back, Placement Cell
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-blue-100/85">
              {placedKpiValue} placement rate across {companiesKpiValue} partner
              companies. {drivesKpiValue} campus placement drives are currently
              open.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/students"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20"
            >
              <Download className="h-4 w-4" />
              Manage Students
            </Link>
            <Link
              to="/drives"
              className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md shadow-blue-950/40 transition hover:bg-blue-500"
            >
              <Plus className="h-4 w-4" />
              New Placement Drive
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Cards */}
      <section aria-label="Key Placement Metrics">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {kpis.map((item) => (
            <StatCard key={item.id} item={item} />
          ))}
        </div>
      </section>

      {/* Charts Row */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-7">
          <PlacementTrendChart data={trendData} />
        </div>
        <div className="xl:col-span-5">
          <BranchPlacementChart data={branchData} />
        </div>
      </section>

      {/* Activities & Active Drives */}
      <section className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className="xl:col-span-8">
          <RecentActivities activities={activities} />
        </div>
        <div className="xl:col-span-4">
          <UpcomingDrivesCard drives={drives} />
        </div>
      </section>
    </div>
  )
}
