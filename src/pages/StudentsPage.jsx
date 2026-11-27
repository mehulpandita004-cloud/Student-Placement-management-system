import {
  Award,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  UserPlus,
  Users,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import IllustrativeBanner from '../components/common/IllustrativeBanner'
import StatusBadge from '../components/common/StatusBadge'
import { BRANCH_OPTIONS } from '../data/companiesData'
import { SAMPLE_STUDENTS } from '../data/mockWorkspaceData'
import { isSupabaseConfigured } from '../lib/supabase'
import {
  bulkImportStudentsInBackend,
  createStudentInBackend,
  deleteStudentInBackend,
  fetchStudentsFromBackend,
  updateStudentInBackend,
} from '../services/placementService'
import {
  downloadSampleStudentsCsv,
  exportStudentsToCsv,
  parseStudentsCsv,
} from '../utils/csvStudents'

const CGPA_THRESHOLDS = [
  { label: 'All CGPA', value: '0' },
  { label: '6.0+ CGPA', value: '6' },
  { label: '7.0+ CGPA', value: '7' },
  { label: '7.5+ CGPA', value: '7.5' },
  { label: '8.0+ CGPA', value: '8' },
  { label: '8.5+ CGPA', value: '8.5' },
]

const STATUS_OPTIONS = ['All', 'Placed', 'Shortlisted', 'Eligible', 'Opted Out']

const EMPTY_FORM = {
  id: null,
  name: '',
  rollNo: '',
  email: '',
  branch: 'CSE',
  semester: '7',
  cgpa: '8.0',
  backlogs: '0',
  skills: 'React, Python, SQL',
  status: 'Eligible',
  companyTrack: 'Sample Cohort Entry',
}

export default function StudentsPage() {
  const [students, setStudents] = useState(
    isSupabaseConfigured ? [] : SAMPLE_STUDENTS
  )
  const [backendMode, setBackendMode] = useState(
    isSupabaseConfigured ? 'supabase' : 'preview'
  )
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [backendError, setBackendError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedBranch, setSelectedBranch] = useState('All')
  const [minCgpa, setMinCgpa] = useState('0')
  const [selectedStatus, setSelectedStatus] = useState('All')

  // Add / Edit Modal state
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formData, setFormData] = useState(EMPTY_FORM)
  const [formError, setFormError] = useState('')

  // Delete Confirmation state
  const [studentToDelete, setStudentToDelete] = useState(null)

  // Bulk CSV Import Modal state
  const [isImportOpen, setIsImportOpen] = useState(false)
  const [csvPreview, setCsvPreview] = useState({ students: [], errors: [] })
  const [importNotice, setImportNotice] = useState('')

  useEffect(() => {
    if (!isSupabaseConfigured) return
    let active = true
    fetchStudentsFromBackend().then((result) => {
      if (!active) return
      if (result.error) {
        setBackendError(result.error.message)
      } else if (Array.isArray(result.data)) {
        setBackendMode('supabase')
        setStudents(result.data)
      }
      setLoading(false)
    })
    return () => {
      active = false
    }
  }, [])

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const cgpaCutoff = Number(minCgpa)

    return students.filter((student) => {
      const matchesSearch =
        !q ||
        student.name.toLowerCase().includes(q) ||
        student.rollNo.toLowerCase().includes(q) ||
        student.email.toLowerCase().includes(q)

      const matchesBranch =
        selectedBranch === 'All' || student.branch === selectedBranch

      const matchesCgpa = student.cgpa >= cgpaCutoff

      const matchesStatus =
        selectedStatus === 'All' || student.status === selectedStatus

      return matchesSearch && matchesBranch && matchesCgpa && matchesStatus
    })
  }, [students, searchQuery, selectedBranch, minCgpa, selectedStatus])

  const summary = useMemo(() => {
    const placedCount = students.filter((s) => s.status === 'Placed').length
    const eligibleOrShortlisted = students.filter(
      (s) => s.status === 'Eligible' || s.status === 'Shortlisted'
    ).length
    const avgCgpa =
      students.length > 0
        ? (
            students.reduce((sum, s) => sum + s.cgpa, 0) / students.length
          ).toFixed(2)
        : '0.00'

    return {
      total: students.length,
      placedCount,
      eligibleOrShortlisted,
      avgCgpa,
    }
  }, [students])

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedBranch !== 'All' ||
    minCgpa !== '0' ||
    selectedStatus !== 'All'

  const resetFilters = () => {
    setSearchQuery('')
    setSelectedBranch('All')
    setMinCgpa('0')
    setSelectedStatus('All')
  }

  const openAddModal = () => {
    setEditingId(null)
    setFormData(EMPTY_FORM)
    setFormError('')
    setIsFormOpen(true)
  }

  const openEditModal = (student) => {
    setEditingId(student.id)
    setFormData({
      id: student.id,
      name: student.name,
      rollNo: student.rollNo,
      email: student.email,
      branch: student.branch,
      semester: String(student.semester),
      cgpa: String(student.cgpa),
      backlogs: String(student.backlogs),
      skills: (student.skills || []).join(', '),
      status: student.status,
      companyTrack: student.companyTrack || '',
    })
    setFormError('')
    setIsFormOpen(true)
  }

  const handleSaveStudent = async (e) => {
    e.preventDefault()
    const name = formData.name.trim()
    const rollNo = formData.rollNo.trim().toUpperCase()
    const email = formData.email.trim()
    const cgpa = Number(formData.cgpa)
    const backlogs = Number(formData.backlogs)
    const semester = Number(formData.semester)

    if (!name || !rollNo || !email) {
      setFormError('Please provide student name, roll number, and email.')
      return
    }
    if (Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
      setFormError('CGPA must be between 0.0 and 10.0.')
      return
    }

    const payload = {
      id: editingId || `STU-${Date.now().toString().slice(-4)}`,
      name,
      rollNo,
      email,
      branch: formData.branch,
      semester: Number.isNaN(semester) ? 7 : semester,
      cgpa: Number(cgpa.toFixed(2)),
      backlogs: Number.isNaN(backlogs) ? 0 : Math.max(0, backlogs),
      skills: formData.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      status: formData.status,
      companyTrack: formData.companyTrack.trim() || 'Sample Cohort Entry',
    }

    if (editingId) {
      const res = await updateStudentInBackend(payload)
      if (res.error) {
        setFormError(res.error.message)
        return
      }
      const updated = res.data || payload
      setStudents((prev) =>
        prev.map((item) => (item.id === editingId ? updated : item))
      )
    } else {
      const res = await createStudentInBackend(payload)
      if (res.error) {
        setFormError(res.error.message)
        return
      }
      const created = res.data || payload
      setStudents((prev) => [created, ...prev])
    }

    setFormData(EMPTY_FORM)
    setEditingId(null)
    setFormError('')
    setIsFormOpen(false)
  }

  const handleConfirmDelete = async () => {
    if (!studentToDelete) return
    const res = await deleteStudentInBackend(studentToDelete.id)
    if (res?.error) {
      setBackendError(res.error.message)
      setStudentToDelete(null)
      return
    }
    setStudents((prev) => prev.filter((s) => s.id !== studentToDelete.id))
    setStudentToDelete(null)
  }

  const handleCsvFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const text = await file.text()
    const parsed = parseStudentsCsv(text)
    setCsvPreview(parsed)
    setImportNotice('')
  }

  const handleConfirmCsvImport = async () => {
    if (csvPreview.students.length === 0) return
    const res = await bulkImportStudentsInBackend(csvPreview.students)
    if (res.error) {
      setCsvPreview((prev) => ({
        ...prev,
        errors: [res.error.message],
      }))
      return
    }
    const imported = res.data || csvPreview.students

    setStudents((prev) => {
      const existingByRoll = new Map(prev.map((s) => [s.rollNo, s]))
      imported.forEach((item) => existingByRoll.set(item.rollNo, item))
      return Array.from(existingByRoll.values())
    })

    setImportNotice(
      `Imported ${imported.length} student record${imported.length === 1 ? '' : 's'} (${res.mode === 'supabase' ? 'Supabase synced' : 'local preview state'}).`
    )
    setCsvPreview({ students: [], errors: [] })
  }

  return (
    <div className="animate-fade-slide-up space-y-6">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1E3D]">
            Student Registry (2026–27 Batch)
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Search, filter, import/export CSV, and manage student profiles for
            placement readiness and eligibility tracking.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setCsvPreview({ students: [], errors: [] })
              setImportNotice('')
              setIsImportOpen(true)
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0B1E3D] shadow-2xs transition hover:border-blue-200 hover:bg-blue-50/60"
          >
            <Upload className="h-4 w-4 text-[#2563EB]" />
            Import CSV
          </button>

          <button
            type="button"
            onClick={() => exportStudentsToCsv(filteredStudents)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-[#0B1E3D] shadow-2xs transition hover:border-blue-200 hover:bg-blue-50/60"
          >
            <Download className="h-4 w-4 text-[#2563EB]" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#0B1E3D]"
          >
            <Plus className="h-4 w-4" />
            Add Student
          </button>
        </div>
      </div>

      <IllustrativeBanner
        title={
          backendMode === 'supabase'
            ? 'Supabase Connected'
            : 'Illustrative Sample Data'
        }
        description={
          backendMode === 'supabase'
            ? 'Student CRUD and bulk CSV imports are synced with your Supabase PostgreSQL database.'
            : 'Student profiles, CGPA records, and placement tracks below are sample 2026–27 batch records in local dev mode.'
        }
      />

      {backendError && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          {backendError}
        </div>
      )}

      {loading && (
        <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-500">
          Loading students from Supabase...
        </div>
      )}

      {/* Summary KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Registry Cohort Size
            </span>
            <Users className="h-4 w-4 text-[#2563EB]" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-[#0B1E3D]">
            {summary.total}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            2026–27 records
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Placed (Sample)
            </span>
            <Award className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-[#0B1E3D]">
            {summary.placedCount}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Illustrative offer status
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Active / Shortlisted
            </span>
            <CheckCircle2 className="h-4 w-4 text-sky-600" />
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-[#0B1E3D]">
            {summary.eligibleOrShortlisted}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Participating in drives
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">
              Mean Sample CGPA
            </span>
            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-[#2563EB]">
              Scale 10
            </span>
          </div>
          <p className="font-display mt-2 text-2xl font-bold text-[#0B1E3D]">
            {summary.avgCgpa}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-400">
            Across registry cohort
          </p>
        </div>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, roll number, or email..."
              aria-label="Search students"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 pr-3 pl-10 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-blue-500/15"
            />
          </div>

          <div className="md:col-span-2">
            <select
              value={selectedBranch}
              onChange={(e) => setSelectedBranch(e.target.value)}
              aria-label="Filter by branch"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-sm font-medium text-slate-700 outline-none focus:border-[#2563EB] focus:bg-white"
            >
              <option value="All">All Branches</option>
              {BRANCH_OPTIONS.map((branch) => (
                <option key={branch} value={branch}>
                  {branch}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              value={minCgpa}
              onChange={(e) => setMinCgpa(e.target.value)}
              aria-label="Filter by minimum CGPA"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-sm font-medium text-slate-700 outline-none focus:border-[#2563EB] focus:bg-white"
            >
              {CGPA_THRESHOLDS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              aria-label="Filter by placement status"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-3 text-sm font-medium text-slate-700 outline-none focus:border-[#2563EB] focus:bg-white"
            >
              {STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status === 'All' ? 'All Statuses' : status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
          <span>
            Showing{' '}
            <strong className="text-[#0B1E3D]">{filteredStudents.length}</strong>{' '}
            of {students.length} student records
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Student Registry Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
        {filteredStudents.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3.5">Student</th>
                  <th className="px-4 py-3.5">Roll No &amp; Branch</th>
                  <th className="px-4 py-3.5">CGPA</th>
                  <th className="px-4 py-3.5">Backlogs</th>
                  <th className="px-4 py-3.5">Skills</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Sample Track</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.map((student) => (
                  <tr
                    key={student.id}
                    className="transition-colors hover:bg-blue-50/35"
                  >
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-[#0B1E3D]">
                        {student.name}
                      </p>
                      <p className="text-xs text-slate-400">{student.email}</p>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs font-semibold text-slate-700">
                        {student.rollNo}
                      </p>
                      <p className="text-xs text-slate-500">
                        {student.branch} · Sem {student.semester}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 font-display text-sm font-bold text-[#0B1E3D]">
                      {student.cgpa.toFixed(2)}
                    </td>
                    <td className="px-4 py-3.5 text-xs font-medium text-slate-600">
                      {student.backlogs}
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex max-w-[200px] flex-wrap gap-1">
                        {(student.skills || []).slice(0, 3).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={student.status} />
                    </td>
                    <td className="max-w-[190px] truncate px-4 py-3.5 text-xs text-slate-600">
                      {student.companyTrack}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(student)}
                          aria-label={`Edit ${student.name}`}
                          title="Edit student"
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-[#2563EB]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setStudentToDelete(student)}
                          aria-label={`Delete ${student.name}`}
                          title="Delete student"
                          className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-10 text-center">
            <Users className="mx-auto h-9 w-9 text-slate-300" />
            <p className="font-display mt-3 text-base font-bold text-[#0B1E3D]">
              No matching students
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Try clearing your search or lowering the CGPA threshold.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B1E3D]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Student Modal */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-form-title"
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#0B1E3D] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <UserPlus className="h-5 w-5 text-blue-300" />
                <h2
                  id="student-form-title"
                  className="font-display text-base font-bold"
                >
                  {editingId ? 'Edit Student Record' : 'Add Student Record'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsFormOpen(false)
                  setFormError('')
                }}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStudent} className="space-y-4 p-6">
              {formError && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="e.g. Ishaan Gupta"
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Roll Number *
                  </label>
                  <input
                    type="text"
                    value={formData.rollNo}
                    onChange={(e) =>
                      setFormData({ ...formData, rollNo: e.target.value })
                    }
                    placeholder="e.g. 23CS104"
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Email *
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="student@campus-sample.edu"
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#2563EB]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Branch
                  </label>
                  <select
                    value={formData.branch}
                    onChange={(e) =>
                      setFormData({ ...formData, branch: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-sm outline-none focus:border-[#2563EB]"
                  >
                    {BRANCH_OPTIONS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Semester
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="8"
                    value={formData.semester}
                    onChange={(e) =>
                      setFormData({ ...formData, semester: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-sm outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    CGPA
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.01"
                    value={formData.cgpa}
                    onChange={(e) =>
                      setFormData({ ...formData, cgpa: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-sm outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Backlogs
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={formData.backlogs}
                    onChange={(e) =>
                      setFormData({ ...formData, backlogs: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-sm outline-none focus:border-[#2563EB]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={formData.skills}
                    onChange={(e) =>
                      setFormData({ ...formData, skills: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#2563EB]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Placement Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#2563EB]"
                  >
                    {STATUS_OPTIONS.filter((s) => s !== 'All').map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setIsFormOpen(false)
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
                  {editingId ? 'Save Changes' : 'Add Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {studentToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-student-title"
        >
          <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h2
              id="delete-student-title"
              className="font-display text-lg font-bold text-[#0B1E3D]"
            >
              Remove Student Record?
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              Are you sure you want to remove{' '}
              <strong>{studentToDelete.name}</strong> ({studentToDelete.rollNo})
              from the registry?
            </p>
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setStudentToDelete(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
              >
                Delete Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk CSV Import Modal */}
      {isImportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="csv-import-title"
        >
          <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 bg-[#0B1E3D] px-6 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <FileSpreadsheet className="h-5 w-5 text-blue-300" />
                <h2
                  id="csv-import-title"
                  className="font-display text-base font-bold"
                >
                  Bulk Import Students (CSV / Excel Export)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsImportOpen(false)}
                aria-label="Close CSV import modal"
                className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-xs text-[#142B4D]">
                <span>
                  Required columns: <code>name</code>, <code>rollNo</code>,{' '}
                  <code>email</code>. Separate skills with <code>;</code>.
                </span>
                <button
                  type="button"
                  onClick={downloadSampleStudentsCsv}
                  className="font-semibold text-[#2563EB] hover:underline"
                >
                  Download Sample CSV
                </button>
              </div>

              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-[#F4F7FB]/60 p-6 text-center transition hover:border-[#2563EB] hover:bg-blue-50/30">
                <Upload className="h-7 w-7 text-[#2563EB]" />
                <span className="mt-2 text-xs font-semibold text-[#0B1E3D]">
                  Choose a .csv file to preview &amp; import
                </span>
                <span className="mt-1 text-[11px] text-slate-500">
                  Works with Excel &ldquo;CSV UTF-8&rdquo; exports
                </span>
                <input
                  type="file"
                  accept=".csv,text/csv"
                  onChange={handleCsvFileChange}
                  className="hidden"
                />
              </label>

              {csvPreview.errors.length > 0 && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  {csvPreview.errors.slice(0, 3).map((err) => (
                    <p key={err}>{err}</p>
                  ))}
                </div>
              )}

              {csvPreview.students.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                  <p className="text-xs font-semibold text-[#0B1E3D]">
                    Ready to import {csvPreview.students.length} student
                    record{csvPreview.students.length === 1 ? '' : 's'}:
                  </p>
                  <ul className="mt-2 max-h-32 space-y-1 overflow-y-auto text-xs text-slate-600">
                    {csvPreview.students.map((s) => (
                      <li key={s.rollNo}>
                        • <strong>{s.name}</strong> ({s.rollNo}) · {s.branch} ·{' '}
                        {s.cgpa} CGPA
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {importNotice && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{importNotice}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setIsImportOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={csvPreview.students.length === 0}
                  onClick={handleConfirmCsvImport}
                  className="rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0B1E3D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Import {csvPreview.students.length || ''} Records
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
