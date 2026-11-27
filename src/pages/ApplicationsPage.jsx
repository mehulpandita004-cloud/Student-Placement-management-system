import {
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import IllustrativeBanner from '../components/common/IllustrativeBanner'
import StatusBadge from '../components/common/StatusBadge'
import {
  APPLICATION_STAGES,
  SAMPLE_APPLICATIONS,
} from '../data/mockWorkspaceData'
import { isSupabaseConfigured } from '../lib/supabase'
import {
  deleteApplicationInBackend,
  fetchApplicationsFromBackend,
  updateApplicationStageInBackend,
} from '../services/placementService'

export default function ApplicationsPage() {
  const [applications, setApplications] = useState(
    isSupabaseConfigured ? [] : SAMPLE_APPLICATIONS
  )
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [errorMsg, setErrorMsg] = useState('')
  const [stageFilter, setStageFilter] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true
    fetchApplicationsFromBackend().then((res) => {
      if (!active) return
      if (res.error) {
        setErrorMsg(res.error.message)
      } else if (Array.isArray(res.data)) {
        setApplications(res.data)
      }
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const stageCounts = useMemo(() => {
    const counts = { All: applications.length }
    APPLICATION_STAGES.forEach((stage) => {
      counts[stage] = applications.filter((app) => app.stage === stage).length
    })
    return counts
  }, [applications])

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return applications.filter((app) => {
      const matchesStage = stageFilter === 'All' || app.stage === stageFilter
      const matchesSearch =
        !q ||
        app.studentName.toLowerCase().includes(q) ||
        app.rollNo.toLowerCase().includes(q) ||
        app.company.toLowerCase().includes(q) ||
        app.role.toLowerCase().includes(q)
      return matchesStage && matchesSearch
    })
  }, [applications, stageFilter, searchQuery])

  const updateStage = async (id, nextStage) => {
    setErrorMsg('')
    const previous = applications
    setApplications((prev) =>
      prev.map((app) => (app.id === id ? { ...app, stage: nextStage } : app))
    )

    const res = await updateApplicationStageInBackend(id, nextStage)
    if (res?.error) {
      setApplications(previous)
      setErrorMsg(res.error.message)
    }
  }

  const advanceStage = (id, currentStage) => {
    const currentIndex = APPLICATION_STAGES.indexOf(currentStage)
    if (currentIndex === -1 || currentIndex >= APPLICATION_STAGES.length - 1) {
      return
    }
    updateStage(id, APPLICATION_STAGES[currentIndex + 1])
  }

  const handleDeleteApplication = async (id) => {
    setErrorMsg('')
    const res = await deleteApplicationInBackend(id)
    if (res?.error) {
      setErrorMsg(res.error.message)
      return
    }
    setApplications((prev) => prev.filter((app) => app.id !== id))
  }

  return (
    <div className="animate-fade-slide-up space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1E3D]">
            Applications &amp; Shortlisting Pipeline
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Track student applications across interview stages and update
            candidate shortlisting status.
          </p>
        </div>
      </div>

      <IllustrativeBanner
        title={
          isSupabaseConfigured
            ? 'Supabase Connected'
            : 'Illustrative Applicant Pipeline'
        }
        description={
          isSupabaseConfigured
            ? 'Candidate applications and stage transitions below are synced with your Supabase database.'
            : 'Candidate applications and stage transitions below are sample records in local dev mode.'
        }
      />

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* Stage Filter Pills & Search */}
      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-5">
        <div className="flex flex-wrap items-center gap-2">
          {['All', ...APPLICATION_STAGES].map((stage) => {
            const active = stageFilter === stage
            return (
              <button
                key={stage}
                type="button"
                onClick={() => setStageFilter(stage)}
                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#0B1E3D] text-white shadow-xs'
                    : 'bg-[#F4F7FB] text-slate-600 ring-1 ring-slate-200/80 hover:bg-blue-50 hover:text-[#2563EB]'
                }`}
              >
                <span>{stage}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                    active
                      ? 'bg-white/20 text-white'
                      : 'bg-white text-slate-700'
                  }`}
                >
                  {stageCounts[stage] ?? 0}
                </span>
              </button>
            )
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
          <div className="relative w-full sm:max-w-sm">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search student, roll no, company, or role..."
              aria-label="Search applications"
              className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/80 pr-3 pl-9 text-xs text-slate-800 placeholder-slate-400 outline-none focus:border-[#2563EB] focus:bg-white"
            />
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-500">
            <span>
              Showing{' '}
              <strong className="text-[#0B1E3D]">
                {filteredApplications.length}
              </strong>{' '}
              of {applications.length} applications
            </span>
            {(stageFilter !== 'All' || searchQuery.trim() !== '') && (
              <button
                type="button"
                onClick={() => {
                  setStageFilter('All')
                  setSearchQuery('')
                }}
                className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Pipeline Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">
            Loading applications...
          </div>
        ) : filteredApplications.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Candidate</th>
                  <th className="px-4 py-3.5">Company &amp; Role</th>
                  <th className="px-4 py-3.5">CGPA &amp; Check</th>
                  <th className="px-4 py-3.5">Applied</th>
                  <th className="px-4 py-3.5">Current Stage</th>
                  <th className="px-5 py-3.5 text-right">Quick Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredApplications.map((app) => {
                  const isFinalOffer = app.stage === 'Offer'
                  return (
                    <tr
                      key={app.id}
                      className="transition-colors hover:bg-blue-50/35"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#0B1E3D]">
                          {app.studentName}
                        </p>
                        <p className="text-xs text-slate-400">
                          {app.rollNo} · {app.branch}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-slate-800">
                          {app.company}
                        </p>
                        <p className="text-xs text-slate-500">{app.role}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-display text-xs font-bold text-[#0B1E3D]">
                          {app.cgpa.toFixed(2)} CGPA
                        </p>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          {app.eligibilityMatch}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-500">
                        {app.appliedDate}
                      </td>
                      <td className="px-4 py-3.5">
                        <StatusBadge status={app.stage} />
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <select
                            value={app.stage}
                            onChange={(e) =>
                              updateStage(app.id, e.target.value)
                            }
                            aria-label={`Change stage for ${app.studentName}`}
                            className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-medium text-slate-700 outline-none focus:border-[#2563EB] focus:bg-white"
                          >
                            {APPLICATION_STAGES.map((stage) => (
                              <option key={stage} value={stage}>
                                {stage}
                              </option>
                            ))}
                          </select>

                          <button
                            type="button"
                            disabled={isFinalOffer}
                            onClick={() => advanceStage(app.id, app.stage)}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                              isFinalOffer
                                ? 'cursor-not-allowed bg-slate-100 text-slate-400'
                                : 'bg-[#2563EB] text-white hover:bg-[#0B1E3D]'
                            }`}
                          >
                            <span>Advance</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteApplication(app.id)}
                            aria-label={`Remove application for ${app.studentName}`}
                            title="Delete application"
                            className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-rose-200 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center">
            <ClipboardList className="mx-auto h-9 w-9 text-slate-300" />
            <p className="font-display mt-3 text-base font-bold text-[#0B1E3D]">
              No applications found
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Select another pipeline stage or wait for students to apply to
              active drives.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
