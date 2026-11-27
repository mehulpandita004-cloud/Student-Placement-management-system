import { COMPANIES_DATA } from '../data/companiesData'
import {
  branchPlacementData as BASE_BRANCH_DATA,
  monthlyPlacementTrend as BASE_MONTHLY_TREND,
  recentActivities as BASE_ACTIVITIES,
} from '../data/mockDashboardData'
import {
  APPLICATION_STAGES,
  DEFAULT_SETTINGS,
  SAMPLE_APPLICATIONS,
  SAMPLE_DRIVES,
  SAMPLE_STUDENTS,
} from '../data/mockWorkspaceData'

const KEYS = {
  students: 'placemate_demo_v1_students',
  drives: 'placemate_demo_v1_drives',
  applications: 'placemate_demo_v1_applications',
  settings: 'placemate_demo_v1_settings',
  bookmarks: 'placemate_demo_v1_bookmarks',
  activeStudentId: 'placemate_demo_v1_active_student',
}

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    return parsed ?? fallback
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota errors in restricted browsers
  }
}

function parseLpa(ctcText) {
  const match = String(ctcText || '').match(/([\d.]+)/)
  return match ? Number(match[1]) : 0
}

// -----------------------------------------------------------------------------
// Students CRUD (localStorage)
// -----------------------------------------------------------------------------

export function getDemoStudents() {
  const stored = readJson(KEYS.students, null)
  if (Array.isArray(stored) && stored.length > 0) {
    return stored
  }
  writeJson(KEYS.students, SAMPLE_STUDENTS)
  return SAMPLE_STUDENTS
}

export function saveDemoStudents(students) {
  writeJson(KEYS.students, students)
  return students
}

export function createDemoStudent(student) {
  const current = getDemoStudents()
  const newStudent = {
    ...student,
    id: student.id || `STU-${Date.now().toString().slice(-4)}`,
  }
  const next = [newStudent, ...current]
  saveDemoStudents(next)
  return newStudent
}

export function updateDemoStudent(updatedStudent) {
  const current = getDemoStudents()
  const next = current.map((s) =>
    s.id === updatedStudent.id ? { ...s, ...updatedStudent } : s
  )
  saveDemoStudents(next)
  return updatedStudent
}

export function deleteDemoStudent(id) {
  const current = getDemoStudents()
  const next = current.filter((s) => s.id !== id)
  saveDemoStudents(next)
  return next
}

export function bulkImportDemoStudents(importedList) {
  const current = getDemoStudents()
  const byRoll = new Map(current.map((s) => [s.rollNo, s]))
  importedList.forEach((item) => {
    byRoll.set(item.rollNo, {
      ...item,
      id: item.id || `STU-${Date.now().toString().slice(-4)}`,
    })
  })
  const merged = Array.from(byRoll.values())
  saveDemoStudents(merged)
  return merged
}

export function getActiveDemoStudentId() {
  const students = getDemoStudents()
  const savedId = readJson(KEYS.activeStudentId, null)
  if (savedId && students.some((s) => s.id === savedId)) {
    return savedId
  }
  // Default to Ananya Verma (STU-02) for a rich interactive student experience
  const fallback = students.find((s) => s.id === 'STU-02') || students[0]
  return fallback?.id || null
}

export function setActiveDemoStudentId(studentId) {
  writeJson(KEYS.activeStudentId, studentId)
}

// -----------------------------------------------------------------------------
// Placement Drives CRUD (localStorage)
// -----------------------------------------------------------------------------

export function getDemoDrives() {
  const stored = readJson(KEYS.drives, null)
  const drives =
    Array.isArray(stored) && stored.length > 0 ? stored : SAMPLE_DRIVES
  if (!stored) {
    writeJson(KEYS.drives, SAMPLE_DRIVES)
  }

  const apps = readJson(KEYS.applications, SAMPLE_APPLICATIONS)
  const appCountsByDrive = new Map()
  apps.forEach((app) => {
    if (!app.driveId) return
    const prev = appCountsByDrive.get(app.driveId) || { total: 0, shortlisted: 0 }
    prev.total += 1
    if (app.stage && app.stage !== 'Applied') {
      prev.shortlisted += 1
    }
    appCountsByDrive.set(app.driveId, prev)
  })

  return drives.map((drive) => {
    const liveCounts = appCountsByDrive.get(drive.id)
    return {
      ...drive,
      applicantsCount:
        typeof drive.applicantsCount === 'number'
          ? Math.max(drive.applicantsCount, liveCounts?.total || 0)
          : liveCounts?.total || 0,
      shortlistedCount:
        typeof drive.shortlistedCount === 'number'
          ? Math.max(drive.shortlistedCount, liveCounts?.shortlisted || 0)
          : liveCounts?.shortlisted || 0,
    }
  })
}

export function createDemoDrive(drive) {
  const stored = readJson(KEYS.drives, SAMPLE_DRIVES)
  const newDrive = {
    ...drive,
    id: drive.id || `DRV-${Date.now().toString().slice(-3)}`,
    ctc: drive.ctc || '10.0 LPA',
  }
  writeJson(KEYS.drives, [newDrive, ...stored])
  return newDrive
}

export function updateDemoDrive(updatedDrive) {
  const stored = readJson(KEYS.drives, SAMPLE_DRIVES)
  const next = stored.map((d) =>
    d.id === updatedDrive.id ? { ...d, ...updatedDrive } : d
  )
  writeJson(KEYS.drives, next)
  return updatedDrive
}

export function deleteDemoDrive(driveId) {
  const stored = readJson(KEYS.drives, SAMPLE_DRIVES)
  const next = stored.filter((d) => d.id !== driveId)
  writeJson(KEYS.drives, next)
  return next
}

// -----------------------------------------------------------------------------
// Applications CRUD (localStorage)
// -----------------------------------------------------------------------------

export function getDemoApplications() {
  const stored = readJson(KEYS.applications, null)
  if (Array.isArray(stored)) {
    return stored
  }
  writeJson(KEYS.applications, SAMPLE_APPLICATIONS)
  return SAMPLE_APPLICATIONS
}

export function applyToDemoDrive({ drive, student }) {
  const apps = getDemoApplications()
  const duplicate = apps.find(
    (a) => a.driveId === drive.id && a.studentId === student.id
  )
  if (duplicate) {
    return { error: 'You have already applied to this placement drive.' }
  }

  const newApp = {
    id: `APP-${Date.now().toString().slice(-4)}`,
    driveId: drive.id,
    studentId: student.id,
    studentName: student.name,
    rollNo: student.rollNo,
    branch: student.branch,
    cgpa: student.cgpa,
    company: drive.companyName,
    companySlug: drive.companySlug,
    role: drive.role,
    ctc: drive.ctc || '10.0 LPA',
    appliedDate: new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    }),
    stage: 'Applied',
    eligibilityMatch: 'Eligible',
  }

  const nextApps = [newApp, ...apps]
  writeJson(KEYS.applications, nextApps)

  // Increment drive applicant counter cleanly
  const drives = readJson(KEYS.drives, SAMPLE_DRIVES)
  writeJson(
    KEYS.drives,
    drives.map((d) =>
      d.id === drive.id
        ? { ...d, applicantsCount: (d.applicantsCount || 0) + 1 }
        : d
    )
  )

  return { data: newApp }
}

export function updateDemoApplicationStage(appId, nextStage) {
  const apps = getDemoApplications()
  let targetApp = null
  const nextApps = apps.map((app) => {
    if (app.id === appId) {
      targetApp = { ...app, stage: nextStage }
      return targetApp
    }
    return app
  })
  writeJson(KEYS.applications, nextApps)

  // If moved to Offer, also reflect Placed status on the matching student record
  if (nextStage === 'Offer' && targetApp?.studentId) {
    const students = getDemoStudents()
    const updatedStudents = students.map((s) =>
      s.id === targetApp.studentId
        ? {
            ...s,
            status: 'Placed',
            companyTrack: `${targetApp.company} · ${targetApp.role}`,
            offerCtc: targetApp.ctc || s.offerCtc || '12.0 LPA',
          }
        : s
    )
    saveDemoStudents(updatedStudents)
  }

  return nextApps
}

export function deleteDemoApplication(appId) {
  const apps = getDemoApplications()
  const next = apps.filter((a) => a.id !== appId)
  writeJson(KEYS.applications, next)
  return next
}

// -----------------------------------------------------------------------------
// Settings & Full Demo Reset (localStorage)
// -----------------------------------------------------------------------------

export function getDemoSettings() {
  const stored = readJson(KEYS.settings, null)
  if (!stored) {
    writeJson(KEYS.settings, DEFAULT_SETTINGS)
    return DEFAULT_SETTINGS
  }
  return {
    policy: { ...DEFAULT_SETTINGS.policy, ...(stored.policy || {}) },
    aiAssistant: {
      ...DEFAULT_SETTINGS.aiAssistant,
      ...(stored.aiAssistant || {}),
    },
    templates: { ...DEFAULT_SETTINGS.templates, ...(stored.templates || {}) },
  }
}

export function saveDemoSettings(settings) {
  writeJson(KEYS.settings, settings)
  return settings
}

export function resetAllDemoData() {
  writeJson(KEYS.students, SAMPLE_STUDENTS)
  writeJson(KEYS.drives, SAMPLE_DRIVES)
  writeJson(KEYS.applications, SAMPLE_APPLICATIONS)
  writeJson(KEYS.settings, DEFAULT_SETTINGS)
  writeJson(KEYS.bookmarks, ['google', 'microsoft', 'adobe'])
  writeJson(KEYS.activeStudentId, 'STU-02')
}

export function getDemoBookmarks() {
  const stored = readJson(KEYS.bookmarks, null)
  if (Array.isArray(stored)) return stored
  const initial = ['google', 'microsoft', 'adobe']
  writeJson(KEYS.bookmarks, initial)
  return initial
}

export function saveDemoBookmarks(slugs) {
  writeJson(KEYS.bookmarks, slugs)
}

// -----------------------------------------------------------------------------
// Live Computed Dashboard & Analytics Summaries (from localStorage Demo Data)
// -----------------------------------------------------------------------------

export function computeDemoDashboardSummary() {
  const students = getDemoStudents()
  const drives = getDemoDrives()
  const apps = getDemoApplications()

  const totalStudents = students.length
  const placedStudents = students.filter((s) => s.status === 'Placed')
  const placedCount = placedStudents.length
  const placementPct =
    totalStudents > 0 ? ((placedCount / totalStudents) * 100).toFixed(1) : '0.0'

  const activeDrives = drives.filter(
    (d) => d.status === 'Active' || d.status === 'Upcoming'
  )
  const openDrivesCount = drives.filter((d) => d.status === 'Active').length

  const ctcValues = placedStudents
    .map((s) => parseLpa(s.offerCtc))
    .filter((v) => v > 0)
  const avgCtc =
    ctcValues.length > 0
      ? (ctcValues.reduce((sum, v) => sum + v, 0) / ctcValues.length).toFixed(1)
      : '18.5'
  const highestCtc =
    ctcValues.length > 0 ? Math.max(...ctcValues).toFixed(1) : '42.0'

  const kpis = [
    {
      id: 'registered',
      label: 'Registered Students',
      value: String(totalStudents),
      change: 'Demo Cohort',
      trend: 'up',
      subtitle: 'Sample 2026–27 engineering batch',
      icon: 'Users',
      accent: 'blue',
    },
    {
      id: 'placed',
      label: 'Placed Students',
      value: String(placedCount),
      change: `Avg ${avgCtc} LPA`,
      trend: 'up',
      subtitle: `Highest package: ${highestCtc} LPA`,
      icon: 'Award',
      accent: 'navy',
    },
    {
      id: 'companies',
      label: 'Partner Companies',
      value: String(COMPANIES_DATA.length),
      change: 'Product & Service',
      trend: 'up',
      subtitle: `${drives.length} campus recruitment drives`,
      icon: 'Building2',
      accent: 'indigo',
    },
    {
      id: 'drives',
      label: 'Open Campus Drives',
      value: String(openDrivesCount),
      change: `${activeDrives.length} active/upcoming`,
      trend: 'neutral',
      subtitle: 'Across 6 engineering branches',
      icon: 'Briefcase',
      accent: 'sky',
    },
    {
      id: 'percentage',
      label: 'Placement Rate',
      value: `${placementPct}%`,
      change: `${placedCount}/${totalStudents} placed`,
      trend: 'up',
      subtitle: 'Updates live with student records',
      icon: 'TrendingUp',
      accent: 'emerald',
    },
  ]

  // Branch breakdown computed from current students in localStorage
  const branches = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL']
  const branchPlacement = branches.map((branch) => {
    const inBranch = students.filter((s) => s.branch === branch)
    const placedInBranch = inBranch.filter((s) => s.status === 'Placed').length
    const total = inBranch.length
    const rate = total > 0 ? Number(((placedInBranch / total) * 100).toFixed(1)) : 0
    return {
      branch,
      placed: placedInBranch,
      total,
      rate,
    }
  })

  // Recent activities blending live applications with realistic placement events
  const liveAppActivities = apps.slice(0, 4).map((app) => ({
    id: app.id,
    studentOrCompany: `${app.studentName} (${app.branch} · ${app.rollNo})`,
    detail: `${app.stage} — ${app.company} · ${app.role}`,
    category: app.stage === 'Offer' ? 'Offer Accepted' : app.stage,
    status: app.stage === 'Offer' ? 'Placed' : app.stage,
    timestamp: app.appliedDate || 'Recent',
    packageInfo: app.ctc || 'Package TBD',
  }))

  const recentActivities =
    liveAppActivities.length >= 4
      ? [...liveAppActivities, ...BASE_ACTIVITIES.slice(0, 2)]
      : BASE_ACTIVITIES

  const upcomingDrives = activeDrives.slice(0, 4).map((d) => ({
    id: d.id,
    company: d.companyName,
    role: d.role,
    ctc: d.ctc || '12.0 LPA',
    deadline: d.driveDate,
    eligibleCount: Math.max(d.applicantsCount + 30, 80),
    appliedCount: d.applicantsCount || 0,
    branches: d.branches || [],
  }))

  return {
    kpis,
    monthlyTrend: BASE_MONTHLY_TREND,
    branchPlacement: branchPlacement.some((b) => b.total > 0)
      ? branchPlacement
      : BASE_BRANCH_DATA,
    recentActivities,
    upcomingDrives,
  }
}

export function computeDemoAnalyticsSummary() {
  const students = getDemoStudents()
  const drives = getDemoDrives()
  const apps = getDemoApplications()

  const totalStudents = students.length
  const placedStudents = students.filter((s) => s.status === 'Placed')
  const placedCount = placedStudents.length
  const placementRate =
    totalStudents > 0 ? ((placedCount / totalStudents) * 100).toFixed(1) : '0.0'

  const ctcValues = placedStudents
    .map((s) => parseLpa(s.offerCtc))
    .filter((v) => v > 0)
  const avgCtc =
    ctcValues.length > 0
      ? (ctcValues.reduce((sum, v) => sum + v, 0) / ctcValues.length).toFixed(1)
      : '20.8'
  const highestCtc =
    ctcValues.length > 0 ? Math.max(...ctcValues).toFixed(1) : '42.0'

  const offerCount = apps.filter((a) => a.stage === 'Offer').length
  const shortlistedPlus = apps.filter((a) => a.stage !== 'Applied').length
  const shortlistToOffer =
    shortlistedPlus > 0
      ? ((offerCount / shortlistedPlus) * 100).toFixed(1)
      : '0.0'

  const kpis = [
    {
      id: 'ana-rate',
      label: 'Cohort Placement Rate',
      value: `${placementRate}%`,
      change: `${placedCount} / ${totalStudents} placed`,
      trend: 'up',
      subtitle: 'Computed live from demo students',
      icon: 'TrendingUp',
      accent: 'blue',
    },
    {
      id: 'ana-avg-ctc',
      label: 'Average Package (CTC)',
      value: `${avgCtc} LPA`,
      change: `Highest ${highestCtc} LPA`,
      trend: 'up',
      subtitle: 'Across placed demonstration offers',
      icon: 'Award',
      accent: 'navy',
    },
    {
      id: 'ana-conversion',
      label: 'Shortlist-to-Offer Ratio',
      value: `${shortlistToOffer}%`,
      change: `${offerCount} offers`,
      trend: 'up',
      subtitle: 'Application pipeline conversion',
      icon: 'Users',
      accent: 'emerald',
    },
    {
      id: 'ana-companies',
      label: 'Partner Recruiters',
      value: String(COMPANIES_DATA.length),
      change: `${drives.length} drives`,
      trend: 'neutral',
      subtitle: 'Product & service-based companies',
      icon: 'Building2',
      accent: 'indigo',
    },
  ]

  const branches = ['CSE', 'IT', 'ECE', 'EEE', 'MECH', 'CIVIL']
  const branchPlacement = branches.map((branch) => {
    const inBranch = students.filter((s) => s.branch === branch)
    const placedInBranch = inBranch.filter((s) => s.status === 'Placed').length
    const total = inBranch.length
    const rate = total > 0 ? Number(((placedInBranch / total) * 100).toFixed(1)) : 0
    return { branch, placed: placedInBranch, total, rate }
  })

  const productDrives = drives.filter((d) => d.companyType === 'Product-based')
  const serviceDrives = drives.filter((d) => d.companyType !== 'Product-based')

  const driveDistribution = [
    {
      category: 'Product-based',
      drives: productDrives.length,
      applicants: productDrives.reduce(
        (sum, d) => sum + (d.applicantsCount || 0),
        0
      ),
    },
    {
      category: 'Service-based',
      drives: serviceDrives.length,
      applicants: serviceDrives.reduce(
        (sum, d) => sum + (d.applicantsCount || 0),
        0
      ),
    },
    {
      category: 'Active Drives',
      drives: drives.filter((d) => d.status === 'Active').length,
      applicants: drives
        .filter((d) => d.status === 'Active')
        .reduce((sum, d) => sum + (d.applicantsCount || 0), 0),
    },
    {
      category: 'Upcoming Drives',
      drives: drives.filter((d) => d.status === 'Upcoming').length,
      applicants: drives
        .filter((d) => d.status === 'Upcoming')
        .reduce((sum, d) => sum + (d.applicantsCount || 0), 0),
    },
  ]

  const totalApps = Math.max(apps.length, 1)
  const stageFunnel = APPLICATION_STAGES.map((stage, idx) => {
    const reachedCount = apps.filter(
      (app) => APPLICATION_STAGES.indexOf(app.stage) >= idx
    ).length
    return {
      stage,
      count: reachedCount,
      rate: Number(((reachedCount / totalApps) * 100).toFixed(1)),
    }
  })

  return {
    kpis,
    branchPlacement,
    driveDistribution,
    stageFunnel,
  }
}

export function searchDemoWorkspace(query) {
  const q = String(query || '').trim().toLowerCase()
  if (!q) return { students: [], drives: [], companies: [] }

  const students = getDemoStudents()
    .filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q) ||
        s.branch.toLowerCase().includes(q)
    )
    .slice(0, 4)

  const drives = getDemoDrives()
    .filter(
      (d) =>
        d.companyName.toLowerCase().includes(q) ||
        d.role.toLowerCase().includes(q)
    )
    .slice(0, 4)

  const companies = COMPANIES_DATA.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.industry.toLowerCase().includes(q)
  ).slice(0, 4)

  return { students, drives, companies }
}
