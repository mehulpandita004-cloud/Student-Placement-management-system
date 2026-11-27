import {
  ArrowRight,
  Bookmark,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import AiCareerAssistant from '../components/ai/AiCareerAssistant'
import IllustrativeBanner from '../components/common/IllustrativeBanner'
import StatusBadge from '../components/common/StatusBadge'
import CompanyLogo from '../components/companies/CompanyLogo'
import Footer from '../components/landing/Footer'
import Navbar from '../components/landing/Navbar'
import { COMPANIES_DATA } from '../data/companiesData'
import { useBookmarkedCompanies } from '../hooks/useBookmarkedCompanies'
import {
  applyToDemoDrive,
  deleteDemoApplication,
  getActiveDemoStudentId,
  getDemoApplications,
  getDemoDrives,
  getDemoStudents,
  setActiveDemoStudentId,
  updateDemoStudent,
} from '../services/placementService'

export default function StudentPortalPage() {
  const { savedSlugs, toggleBookmark } = useBookmarkedCompanies()

  const [students, setStudents] = useState(() => getDemoStudents())
  const [activeStudentId, setActiveStudentIdState] = useState(() =>
    getActiveDemoStudentId()
  )
  const [drives, setDrives] = useState(() => getDemoDrives())
  const [allApplications, setAllApplications] = useState(() =>
    getDemoApplications()
  )

  const [driveSearch, setDriveSearch] = useState('')
  const [eligibleOnly, setEligibleOnly] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [actionMsg, setActionMsg] = useState('')
  const [newSkill, setNewSkill] = useState('')
  const [activeTab, setActiveTab] = useState('workspace')

  const studentRecord = useMemo(
    () => students.find((s) => s.id === activeStudentId) || students[0] || null,
    [students, activeStudentId]
  )

  const myApplications = useMemo(() => {
    if (!studentRecord) return []
    return allApplications.filter(
      (app) =>
        app.studentId === studentRecord.id ||
        app.rollNo === studentRecord.rollNo
    )
  }, [allApplications, studentRecord])

  const appliedDriveIds = useMemo(
    () => new Set(myApplications.map((app) => app.driveId)),
    [myApplications]
  )

  const savedCompaniesList = useMemo(
    () => COMPANIES_DATA.filter((c) => savedSlugs.includes(c.slug)),
    [savedSlugs]
  )

  const isEligibleForDrive = useCallback(
    (drive) => {
      if (!studentRecord) return false
      const branchOk =
        !drive.branches?.length || drive.branches.includes(studentRecord.branch)
      const cgpaOk = Number(studentRecord.cgpa ?? 0) >= Number(drive.minCgpa ?? 0)
      const backlogOk =
        Number(studentRecord.backlogs ?? 0) <= Number(drive.maxBacklogs ?? 0)
      return branchOk && cgpaOk && backlogOk
    },
    [studentRecord]
  )

  const filteredDrives = useMemo(() => {
    const q = driveSearch.trim().toLowerCase()
    return drives.filter((drive) => {
      const matchesSearch =
        !q ||
        drive.companyName.toLowerCase().includes(q) ||
        drive.role.toLowerCase().includes(q)
      const matchesEligible = !eligibleOnly || isEligibleForDrive(drive)
      return matchesSearch && matchesEligible
    })
  }, [drives, driveSearch, eligibleOnly, isEligibleForDrive])

  const handleSwitchStudent = (nextId) => {
    setActiveDemoStudentId(nextId)
    setActiveStudentIdState(nextId)
    setErrorMsg('')
    setActionMsg('')
  }

  const handleApply = (drive) => {
    if (!studentRecord) return
    setErrorMsg('')
    setActionMsg('')

    if (!isEligibleForDrive(drive)) {
      setErrorMsg(
        `Eligibility not met for ${drive.companyName}: requires ${drive.eligibilitySummary}.`
      )
      return
    }

    const res = applyToDemoDrive({ drive, student: studentRecord })
    if (res.error) {
      setErrorMsg(res.error)
      return
    }

    setAllApplications(getDemoApplications())
    setDrives(getDemoDrives())
    setActionMsg(
      `Applied to ${drive.companyName} — ${drive.role} (${drive.ctc || 'Package TBD'}).`
    )
  }

  const handleWithdraw = (appId) => {
    setErrorMsg('')
    setActionMsg('')
    const next = deleteDemoApplication(appId)
    setAllApplications(next)
    setActionMsg('Application withdrawn from demonstration workspace.')
  }

  const handleAddSkill = (e) => {
    e.preventDefault()
    const trimmed = newSkill.trim()
    if (!trimmed || !studentRecord) return
    if (studentRecord.skills.includes(trimmed)) {
      setNewSkill('')
      return
    }
    const updated = {
      ...studentRecord,
      skills: [...studentRecord.skills, trimmed],
    }
    updateDemoStudent(updated)
    setStudents(getDemoStudents())
    setNewSkill('')
  }

  const handleRemoveSkill = (skillToRemove) => {
    if (!studentRecord) return
    const updated = {
      ...studentRecord,
      skills: studentRecord.skills.filter((s) => s !== skillToRemove),
    }
    updateDemoStudent(updated)
    setStudents(getDemoStudents())
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FB] text-slate-900">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Banner */}
        <section className="rounded-2xl bg-gradient-to-r from-[#071329] via-[#0B1E3D] to-[#1D3E73] p-6 text-white shadow-md sm:px-8">
          <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
                <GraduationCap className="h-3.5 w-3.5 text-blue-300" />
                <span>Student Placement Portal · Demonstration Mode</span>
              </div>
              <h1 className="font-display mt-3 text-2xl font-bold tracking-tight">
                Welcome, {studentRecord?.name || 'Demo Student'}
              </h1>
              <p className="mt-1 text-xs text-blue-100/85">
                {studentRecord
                  ? `${studentRecord.rollNo} · ${studentRecord.branch} · CGPA ${Number(studentRecord.cgpa).toFixed(2)} · Backlogs ${studentRecord.backlogs}${studentRecord.offerCtc ? ` · Offer ${studentRecord.offerCtc}` : ''}`
                  : 'Sample Demonstration Profile'}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:items-end">
              {/* Demo Profile Switcher */}
              <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-1.5 ring-1 ring-white/15">
                <UserCheck className="h-3.5 w-3.5 shrink-0 text-blue-200" />
                <label
                  htmlFor="demo-student-switcher"
                  className="text-[11px] font-medium text-blue-100"
                >
                  Demo Student:
                </label>
                <select
                  id="demo-student-switcher"
                  value={studentRecord?.id || ''}
                  onChange={(e) => handleSwitchStudent(e.target.value)}
                  className="rounded-lg bg-[#0B1E3D] px-2 py-1 text-xs font-semibold text-white outline-none"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.branch} · {Number(s.cgpa).toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('assistant')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25"
                >
                  <Sparkles className="h-4 w-4 text-blue-200" />
                  AI Career Assistant
                </button>
                <Link
                  to="/companies"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-500"
                >
                  <Sparkles className="h-4 w-4" />
                  Explore Companies
                </Link>
              </div>
            </div>
          </div>
        </section>

        <IllustrativeBanner
          title="Interactive Student Demonstration View"
          description="You can switch between sample students above to test branch/CGPA/backlog eligibility rules, apply for drives, edit skills, or use the offline AI Career Assistant. All updates persist in localStorage."
        />

        {/* Portal Tab Switcher */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-sm sm:w-fit">
          <button
            type="button"
            onClick={() => setActiveTab('workspace')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'workspace'
                ? 'bg-[#0B1E3D] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Briefcase className="h-3.5 w-3.5" />
            Placement Workspace
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('assistant')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              activeTab === 'assistant'
                ? 'bg-[#2563EB] text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI Career Assistant
          </button>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {errorMsg}
          </div>
        )}

        {actionMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span>{actionMsg}</span>
          </div>
        )}

        {activeTab === 'assistant' ? (
          <AiCareerAssistant
            role="student"
            userContext={
              studentRecord
                ? {
                    branch: studentRecord.branch,
                    cgpa: studentRecord.cgpa,
                    backlogs: studentRecord.backlogs,
                    skills: studentRecord.skills,
                    status: studentRecord.status,
                  }
                : null
            }
            title="PlaceMate AI Career Assistant"
            subtitle="Explore interactive career guidance, interview preparation, skill gap feedback, job recommendations, and resume analysis in demo mode."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Open Drives & My Applications */}
            <div className="space-y-6 lg:col-span-8">
              {/* Available Placement Drives */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <Briefcase className="h-5 w-5 text-[#2563EB]" />
                    <h2 className="font-display text-lg font-bold text-[#0B1E3D]">
                      Campus Placement Drives
                    </h2>
                  </div>
                  <span className="text-xs text-slate-500">
                    {drives.filter((d) => d.status !== 'Completed').length} open
                  </span>
                </div>

                {/* Search & Eligibility Filter */}
                <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="relative flex-1 sm:max-w-xs">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={driveSearch}
                      onChange={(e) => setDriveSearch(e.target.value)}
                      placeholder="Filter drives by company or role..."
                      aria-label="Filter placement drives"
                      className="h-9 w-full rounded-xl border border-slate-200 bg-slate-50/80 pr-3 pl-8 text-xs text-slate-800 outline-none focus:border-[#2563EB] focus:bg-white"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setEligibleOnly((prev) => !prev)}
                    className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                      eligibleOnly
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-[#F4F7FB] text-slate-600 ring-1 ring-slate-200 hover:text-[#0B1E3D]'
                    }`}
                  >
                    {eligibleOnly ? 'Showing Eligible Only' : 'Filter: Eligible Only'}
                  </button>
                </div>

                {filteredDrives.length > 0 ? (
                  <div className="mt-4 space-y-3.5">
                    {filteredDrives.map((drive) => {
                      const alreadyApplied = appliedDriveIds.has(drive.id)
                      const eligible = isEligibleForDrive(drive)
                      const canApply =
                        drive.status === 'Active' && eligible && !alreadyApplied

                      return (
                        <div
                          key={drive.id}
                          className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200/80 bg-[#F4F7FB]/60 p-4 sm:flex-row sm:items-center"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="font-display text-sm font-bold text-[#0B1E3D]">
                                {drive.companyName} — {drive.role}
                              </p>
                              <StatusBadge status={drive.status} />
                              {drive.ctc && (
                                <span className="rounded-md bg-[#0B1E3D] px-2 py-0.5 text-[10px] font-bold text-white">
                                  {drive.ctc}
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-xs text-slate-500">
                              {drive.eligibilitySummary} · Date: {drive.driveDate}
                            </p>
                          </div>

                          <div className="shrink-0">
                            {alreadyApplied ? (
                              <span className="inline-flex items-center gap-1 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Applied
                              </span>
                            ) : drive.status === 'Completed' ? (
                              <span className="text-xs font-medium text-slate-400">
                                Closed
                              </span>
                            ) : !eligible ? (
                              <span className="text-xs font-medium text-amber-700">
                                Criteria Not Met
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={!canApply}
                                onClick={() => handleApply(drive)}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0B1E3D] disabled:cursor-not-allowed disabled:opacity-50"
                              >
                                <span>
                                  {drive.status === 'Active'
                                    ? 'Apply Now'
                                    : 'Upcoming'}
                                </span>
                                <ArrowRight className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-slate-500">
                    No drives match the selected search or eligibility filter.
                  </p>
                )}
              </section>

              {/* My Applications */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <ClipboardList className="h-5 w-5 text-[#2563EB]" />
                    <h2 className="font-display text-lg font-bold text-[#0B1E3D]">
                      My Applications
                    </h2>
                  </div>
                  <span className="text-xs text-slate-500">
                    {myApplications.length} submitted
                  </span>
                </div>

                {myApplications.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    {myApplications.map((app) => (
                      <div
                        key={app.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-white p-4"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold text-[#0B1E3D]">
                              {app.company} — {app.role}
                            </p>
                            {app.ctc && (
                              <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-[#2563EB]">
                                {app.ctc}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-400">
                            Applied {app.appliedDate}
                          </p>
                        </div>

                        <div className="flex items-center gap-3">
                          <StatusBadge status={app.stage} />
                          {app.stage === 'Applied' && (
                            <button
                              type="button"
                              onClick={() => handleWithdraw(app.id)}
                              title="Withdraw application"
                              aria-label={`Withdraw application for ${app.company}`}
                              className="rounded-lg border border-slate-200 p-1.5 text-slate-400 hover:border-rose-200 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-xs text-slate-500">
                    This demo student has not applied to any drives yet. Click
                    Apply Now on an active eligible drive above.
                  </p>
                )}
              </section>
            </div>

            {/* Right: Student Skills & Saved Companies */}
            <aside className="space-y-6 lg:col-span-4">
              {/* Skills Editor */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#0B1E3D]">
                    My Skills
                  </h2>
                  {studentRecord && (
                    <StatusBadge status={studentRecord.status} />
                  )}
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {(studentRecord?.skills || []).map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-medium text-[#142B4D] ring-1 ring-blue-200/80"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => handleRemoveSkill(skill)}
                        aria-label={`Remove ${skill}`}
                        className="text-slate-400 hover:text-rose-600"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  ))}
                </div>

                <form onSubmit={handleAddSkill} className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    placeholder="Add skill (e.g. Docker)"
                    className="h-9 flex-1 rounded-xl border border-slate-200 px-3 text-xs outline-none focus:border-[#2563EB]"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#0B1E3D] px-3 text-xs font-semibold text-white hover:bg-[#2563EB]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add
                  </button>
                </form>
              </section>

              {/* Saved Companies */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-base font-bold text-[#0B1E3D]">
                    Saved Companies
                  </h2>
                  <Bookmark className="h-4 w-4 text-[#2563EB]" />
                </div>

                {savedCompaniesList.length > 0 ? (
                  <div className="mt-4 space-y-2.5">
                    {savedCompaniesList.map((company) => (
                      <div
                        key={company.slug}
                        className="flex items-center justify-between gap-2 rounded-xl border border-slate-200/70 bg-[#F4F7FB]/70 p-2.5"
                      >
                        <Link
                          to={`/companies/${company.slug}`}
                          className="flex min-w-0 items-center gap-2.5"
                        >
                          <CompanyLogo company={company} />
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-[#0B1E3D]">
                              {company.name}
                            </p>
                            <p className="truncate text-[11px] text-slate-500">
                              {company.companyType}
                            </p>
                          </div>
                        </Link>
                        <button
                          type="button"
                          onClick={() => toggleBookmark(company.slug)}
                          aria-label={`Remove ${company.name}`}
                          className="p-1 text-slate-400 hover:text-rose-600"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-slate-500">
                    No saved companies yet. Bookmark companies in the{' '}
                    <Link
                      to="/companies"
                      className="font-semibold text-[#2563EB] hover:underline"
                    >
                      Companies Explorer
                    </Link>
                    .
                  </p>
                )}
              </section>
            </aside>
          </div>
        )}
      </main>

      <Footer />
    </div>
  )
}
