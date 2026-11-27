import AiCareerAssistant from '../components/ai/AiCareerAssistant'
import {
  ArrowRight,
  Bookmark,
  Briefcase,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import StatusBadge from '../components/common/StatusBadge'
import CompanyLogo from '../components/companies/CompanyLogo'
import Footer from '../components/landing/Footer'
import Navbar from '../components/landing/Navbar'
import { useAuth } from '../context/useAuth'
import { COMPANIES_DATA } from '../data/companiesData'
import { SAMPLE_DRIVES } from '../data/mockWorkspaceData'
import { useBookmarkedCompanies } from '../hooks/useBookmarkedCompanies'
import {
  applyToDriveInBackend,
  deleteApplicationInBackend,
  fetchDrivesFromBackend,
  fetchMyApplicationsFromBackend,
  fetchMyStudentRecord,
  updateMyStudentProfile,
} from '../services/placementService'

export default function StudentPortalPage() {
  const { user, profile, isSupabaseConfigured } = useAuth()
  const { savedSlugs, toggleBookmark } = useBookmarkedCompanies()

  const [studentRecord, setStudentRecord] = useState(null)
  const [drives, setDrives] = useState([])
  const [myApplications, setMyApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState('')
  const [actionMsg, setActionMsg] = useState('')
  const [newSkill, setNewSkill] = useState('')
  const [activeTab, setActiveTab] = useState('workspace')

  useEffect(() => {
    let active = true

    async function loadStudentPortal() {
      if (!isSupabaseConfigured || !user) {
        if (!active) return
        setStudentRecord({
          id: 'demo-student-record',
          name: profile?.full_name || user?.user_metadata?.full_name || 'Student',
          rollNo: profile?.roll_no || '23CS018',
          email: user?.email || 'student@campus-sample.edu',
          branch: profile?.branch || 'CSE',
          semester: 7,
          cgpa: 8.5,
          backlogs: 0,
          skills: ['React', 'Python', 'SQL'],
          status: 'Eligible',
        })
        setDrives(SAMPLE_DRIVES)
        setMyApplications([])
        setLoading(false)
        return
      }

      setLoading(true)
      const [studentRes, drivesRes] = await Promise.all([
        fetchMyStudentRecord(user.id, user.email),
        fetchDrivesFromBackend(),
      ])

      if (!active) return

      if (studentRes.error) setErrorMsg(studentRes.error.message)
      if (drivesRes.error) setErrorMsg(drivesRes.error.message)

      const loadedStudent = studentRes.data
      setStudentRecord(loadedStudent)
      setDrives(drivesRes.data || [])

      if (loadedStudent?.id) {
        const appsRes = await fetchMyApplicationsFromBackend(loadedStudent.id)
        if (active) {
          if (appsRes.error) setErrorMsg(appsRes.error.message)
          setMyApplications(appsRes.data || [])
        }
      }

      setLoading(false)
    }

    loadStudentPortal()
    return () => {
      active = false
    }
  }, [isSupabaseConfigured, user, profile])

  const appliedDriveIds = useMemo(
    () => new Set(myApplications.map((app) => app.driveId)),
    [myApplications]
  )

  const savedCompaniesList = useMemo(
    () => COMPANIES_DATA.filter((c) => savedSlugs.includes(c.slug)),
    [savedSlugs]
  )

  const isEligibleForDrive = (drive) => {
    if (!studentRecord) return false
    const branchOk =
      !drive.branches?.length || drive.branches.includes(studentRecord.branch)
    const cgpaOk = Number(studentRecord.cgpa ?? 0) >= Number(drive.minCgpa ?? 0)
    const backlogOk =
      Number(studentRecord.backlogs ?? 0) <= Number(drive.maxBacklogs ?? 0)
    return branchOk && cgpaOk && backlogOk
  }

  const handleApply = async (drive) => {
    if (!studentRecord?.id) return
    setErrorMsg('')
    setActionMsg('')

    const eligible = isEligibleForDrive(drive)
    if (!eligible) {
      setErrorMsg(
        `You do not currently meet the criteria for ${drive.companyName} (${drive.eligibilitySummary}).`
      )
      return
    }

    if (!isSupabaseConfigured) {
      setMyApplications((prev) => [
        {
          id: `APP-LOCAL-${Date.now()}`,
          driveId: drive.id,
          company: drive.companyName,
          role: drive.role,
          stage: 'Applied',
          appliedDate: 'Today',
        },
        ...prev,
      ])
      setActionMsg(`Applied to ${drive.companyName} — ${drive.role}.`)
      return
    }

    const res = await applyToDriveInBackend({
      driveId: drive.id,
      studentId: studentRecord.id,
      eligibilityMatch: 'Eligible',
    })

    if (res.error) {
      setErrorMsg(res.error.message)
      return
    }

    if (res.data) {
      setMyApplications((prev) => [res.data, ...prev])
      setActionMsg(`Successfully applied to ${drive.companyName}.`)
    }
  }

  const handleWithdraw = async (appId) => {
    setErrorMsg('')
    setActionMsg('')
    if (isSupabaseConfigured) {
      const res = await deleteApplicationInBackend(appId)
      if (res.error) {
        setErrorMsg(res.error.message)
        return
      }
    }
    setMyApplications((prev) => prev.filter((a) => a.id !== appId))
    setActionMsg('Application withdrawn.')
  }

  const handleAddSkill = async (e) => {
    e.preventDefault()
    const trimmed = newSkill.trim()
    if (!trimmed || !studentRecord) return
    if (studentRecord.skills.includes(trimmed)) {
      setNewSkill('')
      return
    }
    const updatedSkills = [...studentRecord.skills, trimmed]
    setStudentRecord({ ...studentRecord, skills: updatedSkills })
    setNewSkill('')

    if (isSupabaseConfigured && studentRecord.id) {
      const res = await updateMyStudentProfile(studentRecord.id, {
        skills: updatedSkills,
        companyTrack: studentRecord.companyTrack,
      })
      if (res.error) setErrorMsg(res.error.message)
    }
  }

  const handleRemoveSkill = async (skillToRemove) => {
    if (!studentRecord) return
    const updatedSkills = studentRecord.skills.filter((s) => s !== skillToRemove)
    setStudentRecord({ ...studentRecord, skills: updatedSkills })

    if (isSupabaseConfigured && studentRecord.id) {
      const res = await updateMyStudentProfile(studentRecord.id, {
        skills: updatedSkills,
        companyTrack: studentRecord.companyTrack,
      })
      if (res.error) setErrorMsg(res.error.message)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FB] text-slate-900">
      <Navbar />

      <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        {/* Welcome Banner */}
        <section className="rounded-2xl bg-gradient-to-r from-[#071329] via-[#0B1E3D] to-[#1D3E73] p-6 text-white shadow-md sm:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
                <GraduationCap className="h-3.5 w-3.5 text-blue-300" />
                <span>Student Placement Portal</span>
              </div>
              <h1 className="font-display mt-3 text-2xl font-bold tracking-tight">
                Welcome, {studentRecord?.name || profile?.full_name || 'Student'}
              </h1>
              <p className="mt-1 text-xs text-blue-100/85">
                {studentRecord
                  ? `${studentRecord.rollNo} · ${studentRecord.branch} · CGPA ${studentRecord.cgpa.toFixed(2)} · Backlogs ${studentRecord.backlogs}`
                  : 'Loading your student placement profile...'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setActiveTab('assistant')}
                className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2.5 text-xs font-semibold text-white ring-1 ring-white/25 transition hover:bg-white/25"
              >
                <Sparkles className="h-4 w-4 text-blue-200" />
                AI Career Assistant
              </button>
              <Link
                to="/companies"
                className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-blue-500"
              >
                <Sparkles className="h-4 w-4" />
                Explore Companies &amp; AI Tools
              </Link>
            </div>
          </div>
        </section>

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

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading your placement dashboard...
          </div>
        ) : activeTab === 'assistant' ? (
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
            subtitle="Get personalized Gemini AI help for resume analysis, interview preparation, career guidance, skill gap planning, and company matches."
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Open Drives & My Applications */}
            <div className="space-y-6 lg:col-span-8">
              {/* Available Placement Drives */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2.5">
                    <Briefcase className="h-5 w-5 text-[#2563EB]" />
                    <h2 className="font-display text-lg font-bold text-[#0B1E3D]">
                      Placement Drives
                    </h2>
                  </div>
                  <span className="text-xs text-slate-500">
                    {drives.filter((d) => d.status !== 'Completed').length} open
                  </span>
                </div>

                {drives.length > 0 ? (
                  <div className="mt-4 space-y-3.5">
                    {drives.map((drive) => {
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
                    No placement drives have been published yet.
                  </p>
                )}
              </section>

              {/* My Applications */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
                <div className="flex items-center gap-2.5 border-b border-slate-100 pb-4">
                  <ClipboardList className="h-5 w-5 text-[#2563EB]" />
                  <h2 className="font-display text-lg font-bold text-[#0B1E3D]">
                    My Applications
                  </h2>
                </div>

                {myApplications.length > 0 ? (
                  <div className="mt-4 space-y-3">
                    {myApplications.map((app) => (
                      <div
                        key={app.id}
                        className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-white p-4"
                      >
                        <div>
                          <p className="font-semibold text-[#0B1E3D]">
                            {app.company} — {app.role}
                          </p>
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
                    You have not applied to any drives yet.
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
