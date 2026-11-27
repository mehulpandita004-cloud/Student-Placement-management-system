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

function CustomTooltip({ active, payload }) {
  if (!active || !payload?.length) return null
  const row = payload[0].payload

  return (
    <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 shadow-lg">
      <p className="text-xs font-semibold text-slate-900">{row.branch} Branch</p>
      <p className="mt-1 text-xs text-slate-600">
        Placed: <span className="font-semibold text-slate-900">{row.placed}</span> /{' '}
        {row.total}
      </p>
      <p className="text-xs text-blue-600 font-semibold">
        {row.rate}% placement rate
      </p>
    </div>
  )
}

export default function BranchPlacementChart({ data }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="font-display text-base font-bold text-slate-900">
            Branch-wise Placement %
          </h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Departmental conversion across 2026–27 eligible pool
          </p>
        </div>
        <span className="rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
          6 Branches
        </span>
      </div>

      <div className="mt-5 h-68 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 8, right: 8, left: -18, bottom: 0 }}
            barSize={28}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8F0"
            />
            <XAxis
              dataKey="branch"
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748B', fontSize: 12, fontWeight: 500 }}
            />
            <YAxis
              domain={[0, 100]}
              axisLine={false}
              tickLine={false}
              tick={{ fill: '#64748B', fontSize: 12 }}
              tickFormatter={(val) => `${val}%`}
            />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ fill: '#EFF6FF', radius: 6 }}
            />
            <Bar dataKey="rate" radius={[8, 8, 0, 0]}>
              {data.map((entry, idx) => (
                <Cell
                  key={entry.branch}
                  fill={idx < 2 ? '#0B1E3D' : idx < 4 ? '#2563EB' : '#60A5FA'}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
