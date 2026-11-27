import {
  Briefcase,
  CheckCircle2,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react'

const SAMPLE_SKILLS = ['React', 'Python', 'SQL', 'Data Structures']

const PROGRESS_STAGES = [
  { label: 'Profile', done: true },
  { label: 'Eligible', done: true },
  { label: 'Shortlisted', done: true },
  { label: 'Offer', done: false },
]

const SAMPLE_RECRUITMENT_ACTIVITY = [
  {
    company: 'TechNova Systems',
    role: 'Software Engineer · Drive Active',
    status: 'Interview Scheduled',
    badgeClass: 'bg-blue-50 text-[#2563EB]',
  },
  {
    company: 'FinEdge Analytics',
    role: 'Data Analyst · Campus Hiring',
    status: 'Shortlisted',
    badgeClass: 'bg-emerald-50 text-emerald-700',
  },
]

/**
 * Illustrative placement ecosystem preview card for the About section.
 * All metrics and activities shown are static sample data for visual demonstration.
 */
export default function AboutIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 rounded-3xl bg-gradient-to-br from-[#2563EB]/12 via-sky-100/40 to-[#142B4D]/10 blur-xl"
      />

      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xl shadow-[#142B4D]/8">
        {/* Card Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-gradient-to-r from-[#F4F7FB] to-white px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#142B4D] text-white">
              <UserCheck className="h-3.5 w-3.5" />
            </span>
            <span className="text-xs font-semibold text-[#142B4D]">
              Candidate &amp; Drive Snapshot
            </span>
          </div>

          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[10px] font-semibold text-[#2563EB] ring-1 ring-blue-200/80">
            <Sparkles className="h-3 w-3" />
            Illustrative Sample Data
          </span>
        </div>

        <div className="space-y-4 p-4 sm:p-5">
          {/* Student Profile Preview + Eligibility Status */}
          <div className="rounded-xl border border-slate-200/80 bg-[#F4F7FB]/70 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#142B4D] to-[#2563EB] font-display text-sm font-bold text-white">
                  AV
                </div>
                <div>
                  <p className="font-display text-sm font-bold text-[#142B4D]">
                    Ananya Verma
                  </p>
                  <p className="text-xs text-slate-500">
                    B.Tech CSE · Sem 7 · CGPA 8.92 (Sample)
                  </p>
                </div>
              </div>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5" />
                Eligible · 0 Backlogs
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {SAMPLE_SKILLS.map((skill) => (
                <span
                  key={skill}
                  className="rounded-md bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200/80"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Placement Progress Indicator */}
          <div className="rounded-xl border border-slate-200/80 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#142B4D]">
                Placement Progress Indicator
              </p>
              <span className="text-xs font-bold text-[#2563EB]">
                75% · Stage 3 of 4
              </span>
            </div>

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#142B4D] to-[#2563EB]"
                style={{ width: '75%' }}
              />
            </div>

            <div className="mt-3 grid grid-cols-4 gap-2">
              {PROGRESS_STAGES.map(({ label, done }) => (
                <div
                  key={label}
                  className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-1 text-[10px] font-semibold ${
                    done
                      ? 'bg-blue-50 text-[#2563EB]'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {done && <CheckCircle2 className="h-3 w-3 shrink-0" />}
                  <span className="truncate">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Company Recruitment Activity */}
          <div className="rounded-xl border border-slate-200/80 bg-[#F4F7FB]/60 p-4">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#142B4D]">
                <Briefcase className="h-3.5 w-3.5 text-[#2563EB]" />
                Company Recruitment Activity
              </span>
              <span className="text-[10px] font-medium text-slate-400">
                Sample Feed
              </span>
            </div>

            <div className="space-y-2">
              {SAMPLE_RECRUITMENT_ACTIVITY.map((item) => (
                <div
                  key={item.company}
                  className="flex items-center justify-between gap-3 rounded-lg border border-slate-200/70 bg-white px-3 py-2.5 transition-colors hover:border-blue-200"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-[#142B4D]">
                      {item.company}
                    </p>
                    <p className="truncate text-[11px] text-slate-500">
                      {item.role}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${item.badgeClass}`}
                  >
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
