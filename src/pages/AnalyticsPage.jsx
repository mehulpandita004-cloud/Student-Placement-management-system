import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import IllustrativeBanner from '../components/common/IllustrativeBanner'
import BranchPlacementChart from '../components/dashboard/BranchPlacementChart'
import StatCard from '../components/dashboard/StatCard'
import { branchPlacementData } from '../data/mockDashboardData'
import {
  ANALYTICS_KPIS,
  ROLE_DISTRIBUTION_DATA,
  ROUND_CONVERSION_FUNNEL,
} from '../data/mockWorkspaceData'

function RoleDistributionTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const item = payload[0].payload
  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg">
      <p className="text-xs font-bold text-[#0B1E3D]">{item.category}</p>
      <p className="mt-1 text-xs text-slate-600">
        Sample Drives: <strong className="text-[#0B1E3D]">{item.drives}</strong>
      </p>
      <p className="text-xs text-[#2563EB]">
        Sample Applicants: <strong>{item.applicants}</strong>
      </p>
    </div>
  )
}

export default function AnalyticsPage() {
  return (
    <div className="animate-fade-slide-up space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1E3D]">
          Placement Analytics &amp; Insights
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Illustrative departmental performance, role distribution, and hiring
          round conversion metrics for the 2026–27 preview cohort.
        </p>
      </div>

      <IllustrativeBanner
        title="Illustrative Analytics Preview"
        description="All KPIs, conversion percentages, and role breakdowns below use sample data for visual demonstration and do not represent verified live placement outcomes or compensation packages."
      />

      {/* Summary KPI Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {ANALYTICS_KPIS.map((item) => (
          <StatCard key={item.id} item={item} />
        ))}
      </section>

      {/* Branch-wise & Role Distribution Charts */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        <div className="xl:col-span-6">
          <BranchPlacementChart data={branchPlacementData} />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6 xl:col-span-6">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900">
                Role &amp; Drive Category Distribution
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Sample drive volume across hiring domains (illustrative)
              </p>
            </div>
            <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2563EB]">
              Sample Mix
            </span>
          </div>

          <div className="mt-5 h-68 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={ROLE_DISTRIBUTION_DATA}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 24, bottom: 0 }}
                barSize={20}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#E2E8F0"
                />
                <XAxis
                  type="number"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                />
                <YAxis
                  type="category"
                  dataKey="category"
                  width={126}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: '#334155', fontSize: 11, fontWeight: 500 }}
                />
                <Tooltip
                  content={<RoleDistributionTooltip />}
                  cursor={{ fill: '#EFF6FF' }}
                />
                <Bar dataKey="drives" radius={[0, 6, 6, 0]}>
                  {ROLE_DISTRIBUTION_DATA.map((entry, idx) => (
                    <Cell
                      key={entry.category}
                      fill={idx === 0 ? '#0B1E3D' : idx < 3 ? '#2563EB' : '#60A5FA'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Round Conversion Breakdown */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-base font-bold text-[#0B1E3D]">
              Illustrative Hiring Round Conversion Funnel
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Sample progression from initial applications through final offers
            </p>
          </div>
          <span className="text-xs font-medium text-slate-400">
            Sample cohort progression
          </span>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {ROUND_CONVERSION_FUNNEL.map((step, index) => (
            <div
              key={step.stage}
              className="rounded-xl border border-slate-200/80 bg-[#F4F7FB]/80 p-4"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-500">
                  Stage 0{index + 1}
                </span>
                <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#2563EB]">
                  {step.rate}%
                </span>
              </div>
              <p className="font-display mt-2 text-sm font-bold text-[#0B1E3D]">
                {step.stage}
              </p>
              <p className="mt-1 text-xl font-extrabold text-[#0B1E3D]">
                {step.count.toLocaleString()}
              </p>
              <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#0B1E3D] to-[#2563EB]"
                  style={{ width: `${step.rate}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
