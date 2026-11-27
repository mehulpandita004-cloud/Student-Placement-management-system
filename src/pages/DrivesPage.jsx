import {
  Briefcase,
  CalendarDays,
  ExternalLink,
  Eye,
  Plus,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import IllustrativeBanner from '../components/common/IllustrativeBanner'
import StatusBadge from '../components/common/StatusBadge'
import CompanyLogo from '../components/companies/CompanyLogo'
import { BRANCH_OPTIONS, COMPANIES_DATA } from '../data/companiesData'
import { SAMPLE_DRIVES } from '../data/mockWorkspaceData'
import { isSupabaseConfigured } from '../lib/supabase'
import {
  createDriveInBackend,
  deleteDriveInBackend,
  fetchDrivesFromBackend,
  updateDriveInBackend,
} from '../services/placementService'

const DRIVE_STATUS_FILTERS = ['All', 'Active', 'Upcoming', 'Completed']

const INITIAL_DRIVE_FORM = {
  companySlug: 'microsoft',
  role: '',
  driveDate: 'Dec 20, 2026',
  status: 'Upcoming',
  minCgpa: '7.0',
  maxBacklogs: '0',
  branches: ['CSE', 'IT'],
  overview: '',
}

export default function DrivesPage() {
  const [drives, setDrives] = useState(
    isSupabaseConfigured ? [] : SAMPLE_DRIVES
  )
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [errorMsg, setErrorMsg] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [selectedDrive, setSelectedDrive] = useState(null)
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [formState, setFormState] = useState(INITIAL_DRIVE_FORM)
  const [formError, setFormError] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true
    fetchDrivesFromBackend().then((res) => {
      if (!active) return
      if (res.error) {
        setErrorMsg(res.error.message)
      } else if (Array.isArray(res.data)) {
        setDrives(res.data)
      }
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const companyLookup = useMemo(() => {
    const map = new Map()
    COMPANIES_DATA.forEach((company) => map.set(company.slug, company))
    return map
  }, [])

  const filteredDrives = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return drives.filter((drive) => {
      const matchesSearch =
        !q ||
        drive.companyName.toLowerCase().includes(q) ||
        drive.role.toLowerCase().includes(q)
      const matchesStatus =
        statusFilter === 'All' || drive.status === statusFilter
      return matchesSearch && matchesStatus
    })
  }, [drives, searchQuery, statusFilter])

  const toggleBranch = (branch) => {
    setFormState((prev) => ({
      ...prev,
      branches: prev.branches.includes(branch)
        ? prev.branches.filter((b) => b !== branch)
        : [...prev.branches, branch],
    }))
  }

  const handleCreateDrive = async (e) => {
    e.preventDefault()
    const role = formState.role.trim()
    if (!role) {
      setFormError('Please enter a role title.')
      return
    }
    if (formState.branches.length === 0) {
      setFormError('Select at least one eligible branch.')
      return
    }

    const company = companyLookup.get(formState.companySlug)
    const cgpaNum = Number(formState.minCgpa) || 6.5
    const backlogNum = Number(formState.maxBacklogs) || 0

    const newDrivePayload = {
      id: `DRV-${Date.now().toString().slice(-3)}`,
      companySlug: formState.companySlug,
      companyName: company ? company.name : 'Recruiter',
      companyType: company ? company.companyType : 'Product-based',
      role,
      driveDate: formState.driveDate.trim() || 'TBD',
      status: formState.status,
      eligibilitySummary: `${formState.branches.join(', ')} · Min ${cgpaNum} CGPA · Max ${backlogNum} Backlog${backlogNum === 1 ? '' : 's'}`,
      minCgpa: cgpaNum,
      maxBacklogs: backlogNum,
      branches: formState.branches,
      applicantsCount: 0,
      shortlistedCount: 0,
      overview:
        formState.overview.trim() ||
        'Campus recruitment drive configured by Placement Cell.',
      rounds: ['Online Assessment', 'Technical Interview', 'HR Discussion'],
    }

    const res = await createDriveInBackend(newDrivePayload)
    if (res.error) {
      setFormError(res.error.message)
      return
    }

    const created = res.data || newDrivePayload
    setDrives((prev) => [created, ...prev])
    setFormState(INITIAL_DRIVE_FORM)
    setFormError('')
    setIsCreateOpen(false)
  }

  const handleUpdateDriveStatus = async (drive, nextStatus) => {
    setErrorMsg('')
    const updatedPayload = { ...drive, status: nextStatus }
    const res = await updateDriveInBackend(updatedPayload)
    if (res.error) {
      setErrorMsg(res.error.message)
      return
    }
    const updated = res.data || updatedPayload
    setDrives((prev) => prev.map((d) => (d.id === drive.id ? updated : d)))
    setSelectedDrive(updated)
  }

  const handleDeleteDrive = async (driveId) => {
    setErrorMsg('')
    const res = await deleteDriveInBackend(driveId)
    if (res.error) {
      setErrorMsg(res.error.message)
      return
    }
    setDrives((prev) => prev.filter((d) => d.id !== driveId))
    setSelectedDrive(null)
  }

  return (
    <div className="animate-fade-slide-up space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1E3D]">
            Campus Placement Drives
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Coordinate campus recruitment drives, eligibility rules, and
            applicant progress across product and service recruiters.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsCreateOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#0B1E3D]"
        >
          <Plus className="h-4 w-4" />
          Create Placement Drive
        </button>
      </div>

      <IllustrativeBanner
        title={
          isSupabaseConfigured
            ? 'Supabase Connected'
            : 'Illustrative Sample Drives'
        }
        description={
          isSupabaseConfigured
            ? 'Placement drives and applicant counts below are synced with your Supabase database.'
            : 'Drives and applicant counts below are sample planning scenarios in local dev mode.'
        }
      />

      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {errorMsg}
        </div>
      )}

      {/* Search & Status Filters */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:p-5">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search drives by company or role..."
            aria-label="Search placement drives"
            className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 pr-3 pl-10 text-sm text-slate-800 placeholder-slate-400 outline-none focus:border-[#2563EB] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {DRIVE_STATUS_FILTERS.map((status) => {
            const active = statusFilter === status
            return (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#0B1E3D] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70 hover:text-[#0B1E3D]'
                }`}
              >
                {status}
              </button>
            )
          })}
        </div>
      </div>

      {/* Drives Grid */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
          Loading placement drives...
        </div>
      ) : filteredDrives.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredDrives.map((drive) => {
            const companyObj = companyLookup.get(drive.companySlug)
            return (
              <article
                key={drive.id}
                className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {companyObj ? (
                      <CompanyLogo company={companyObj} />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB]">
                        <Briefcase className="h-5 w-5" />
                      </div>
                    )}
                    <div>
                      <p className="font-display text-base font-bold text-[#0B1E3D]">
                        {drive.companyName}
                      </p>
                      <p className="text-[11px] font-medium text-[#2563EB]">
                        {drive.companyType}
                      </p>
                    </div>
                  </div>

                  <StatusBadge status={drive.status} />
                </div>

                <h2 className="mt-4 text-sm font-bold text-slate-900">
                  {drive.role}
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                  {drive.eligibilitySummary}
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-3.5 w-3.5 text-[#2563EB]" />
                    {drive.driveDate}
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-700">
                    <Users className="h-3.5 w-3.5 text-slate-400" />
                    {drive.applicantsCount} applicants
                  </span>
                </div>

                <div className="mt-4">
                  <button
                    type="button"
                    onClick={() => setSelectedDrive(drive)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F4F7FB] px-4 py-2 text-xs font-semibold text-[#0B1E3D] ring-1 ring-slate-200/80 transition hover:bg-[#2563EB] hover:text-white hover:ring-[#2563EB]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View &amp; Manage Drive
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <Briefcase className="mx-auto h-9 w-9 text-slate-300" />
          <p className="font-display mt-3 text-base font-bold text-[#0B1E3D]">
            No placement drives found
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Create a placement drive or adjust your filters.
          </p>
        </div>
      )}

      {/* Drive Detail Drawer */}
      {selectedDrive && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drive-drawer-title"
        >
          <div className="flex h-full w-full max-w-lg flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#0B1E3D] px-6 py-5 text-white">
              <div>
                <p className="text-xs font-medium text-blue-200">
                  Drive Details
                </p>
                <h2
                  id="drive-drawer-title"
                  className="font-display mt-0.5 text-lg font-bold"
                >
                  {selectedDrive.companyName} — {selectedDrive.role}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDrive(null)}
                aria-label="Close drive details"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <StatusBadge status={selectedDrive.status} />
                  <select
                    value={selectedDrive.status}
                    onChange={(e) =>
                      handleUpdateDriveStatus(selectedDrive, e.target.value)
                    }
                    aria-label="Update drive status"
                    className="h-8 rounded-lg border border-slate-200 bg-slate-50 px-2 text-xs font-semibold text-slate-700"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
                <span className="text-xs font-medium text-slate-500">
                  Drive Date: {selectedDrive.driveDate}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200/80 bg-[#F4F7FB] p-3.5">
                  <p className="text-[11px] font-medium text-slate-500">
                    Applicants
                  </p>
                  <p className="font-display mt-1 text-xl font-bold text-[#0B1E3D]">
                    {selectedDrive.applicantsCount}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200/80 bg-[#F4F7FB] p-3.5">
                  <p className="text-[11px] font-medium text-slate-500">
                    Shortlisted &amp; Beyond
                  </p>
                  <p className="font-display mt-1 text-xl font-bold text-[#2563EB]">
                    {selectedDrive.shortlistedCount}
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Drive Overview
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {selectedDrive.overview}
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Eligibility Criteria
                </h3>
                <p className="mt-2 text-sm text-slate-700">
                  {selectedDrive.eligibilitySummary}
                </p>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {selectedDrive.branches.map((branch) => (
                    <span
                      key={branch}
                      className="rounded-md bg-blue-50 px-2.5 py-1 text-xs font-semibold text-[#2563EB]"
                    >
                      {branch}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Selection Stages
                </h3>
                <ol className="mt-2.5 space-y-2">
                  {selectedDrive.rounds.map((round, idx) => (
                    <li
                      key={round}
                      className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-[#0B1E3D]"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-[#0B1E3D] text-[11px] text-white">
                        {idx + 1}
                      </span>
                      {round}
                    </li>
                  ))}
                </ol>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                {companyLookup.has(selectedDrive.companySlug) ? (
                  <Link
                    to={`/companies/${selectedDrive.companySlug}`}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    Open {selectedDrive.companyName} Prep Profile
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                ) : (
                  <span />
                )}

                <button
                  type="button"
                  onClick={() => handleDeleteDrive(selectedDrive.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-600 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete Drive
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create Drive Modal */}
      {isCreateOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-drive-title"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#0B1E3D] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <Briefcase className="h-5 w-5 text-blue-300" />
                <h2
                  id="create-drive-title"
                  className="font-display text-base font-bold"
                >
                  Create Placement Drive
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsCreateOpen(false)
                  setFormError('')
                }}
                aria-label="Close create drive modal"
                className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateDrive} className="space-y-4 p-6">
              {formError && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Recruiter Company
                  </label>
                  <select
                    value={formState.companySlug}
                    onChange={(e) =>
                      setFormState({ ...formState, companySlug: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#2563EB]"
                  >
                    {COMPANIES_DATA.map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name} ({c.companyType})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Drive Status
                  </label>
                  <select
                    value={formState.status}
                    onChange={(e) =>
                      setFormState({ ...formState, status: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#2563EB]"
                  >
                    <option value="Upcoming">Upcoming</option>
                    <option value="Active">Active</option>
                    <option value="Completed">Completed</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Role Title *
                </label>
                <input
                  type="text"
                  value={formState.role}
                  onChange={(e) =>
                    setFormState({ ...formState, role: e.target.value })
                  }
                  placeholder="e.g. Associate Cloud Engineer"
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Drive Date
                  </label>
                  <input
                    type="text"
                    value={formState.driveDate}
                    onChange={(e) =>
                      setFormState({ ...formState, driveDate: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Min CGPA
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.1"
                    value={formState.minCgpa}
                    onChange={(e) =>
                      setFormState({ ...formState, minCgpa: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Max Backlogs
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    value={formState.maxBacklogs}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        maxBacklogs: e.target.value,
                      })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold text-slate-700">
                  Eligible Branches
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {BRANCH_OPTIONS.map((branch) => {
                    const active = formState.branches.includes(branch)
                    return (
                      <button
                        key={branch}
                        type="button"
                        onClick={() => toggleBranch(branch)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                          active
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {branch}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Overview Notes
                </label>
                <textarea
                  rows={2}
                  value={formState.overview}
                  onChange={(e) =>
                    setFormState({ ...formState, overview: e.target.value })
                  }
                  placeholder="Optional drive workflow notes..."
                  className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsCreateOpen(false)
                    setFormError('')
                  }}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B1E3D]"
                >
                  Create Drive
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
