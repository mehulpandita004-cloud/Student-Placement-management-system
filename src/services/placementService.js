import { isSupabaseConfigured, supabase } from '../lib/supabase'

// -----------------------------------------------------------------------------
// Row Mappers
// -----------------------------------------------------------------------------

function mapDbStudentToUi(row) {
  return {
    id: row.id,
    userId: row.user_id || null,
    rollNo: row.roll_no,
    name: row.name,
    email: row.email,
    branch: row.branch,
    semester: row.semester ?? 7,
    cgpa: Number(row.cgpa ?? 0),
    backlogs: row.backlogs ?? 0,
    skills: Array.isArray(row.skills) ? row.skills : [],
    status: row.status || 'Eligible',
    companyTrack: row.company_track || '',
    createdAt: row.created_at,
  }
}

function mapUiStudentToDb(student) {
  return {
    roll_no: student.rollNo,
    name: student.name,
    email: student.email,
    branch: student.branch,
    semester: student.semester,
    cgpa: student.cgpa,
    backlogs: student.backlogs,
    skills: student.skills,
    status: student.status,
    company_track: student.companyTrack || '',
  }
}

function mapDbDriveToUi(row, appCounts = { total: 0, shortlisted: 0 }) {
  return {
    id: row.id,
    companySlug: row.company_slug,
    companyName: row.company_name,
    companyType: row.company_type,
    role: row.role,
    driveDate: row.drive_date,
    status: row.status,
    minCgpa: Number(row.min_cgpa ?? 6.5),
    maxBacklogs: row.max_backlogs ?? 0,
    branches: Array.isArray(row.branches) ? row.branches : [],
    eligibilitySummary:
      row.eligibility_summary ||
      `${(row.branches || []).join(', ')} · Min ${Number(row.min_cgpa ?? 6.5)} CGPA · Max ${row.max_backlogs ?? 0} Backlogs`,
    overview: row.overview || '',
    rounds: Array.isArray(row.rounds) ? row.rounds : [],
    applicantsCount: appCounts.total,
    shortlistedCount: appCounts.shortlisted,
    createdAt: row.created_at,
  }
}

function mapUiDriveToDb(drive) {
  return {
    company_slug: drive.companySlug,
    company_name: drive.companyName,
    company_type: drive.companyType,
    role: drive.role,
    drive_date: drive.driveDate,
    status: drive.status,
    min_cgpa: drive.minCgpa,
    max_backlogs: drive.maxBacklogs,
    branches: drive.branches,
    eligibility_summary: drive.eligibilitySummary,
    overview: drive.overview,
    rounds: drive.rounds,
  }
}

function mapDbApplicationToUi(row) {
  const student = row.students || {}
  const drive = row.placement_drives || {}
  return {
    id: row.id,
    driveId: row.drive_id,
    studentId: row.student_id,
    studentName: student.name || 'Student',
    rollNo: student.roll_no || '—',
    branch: student.branch || '—',
    cgpa: Number(student.cgpa ?? 0),
    company: drive.company_name || 'Company',
    companySlug: drive.company_slug || '',
    role: drive.role || 'Role',
    appliedDate: row.applied_date
      ? new Date(row.applied_date).toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        })
      : '—',
    rawAppliedDate: row.applied_date,
    stage: row.stage || 'Applied',
    eligibilityMatch: row.eligibility_match || 'Eligible',
  }
}

// -----------------------------------------------------------------------------
// Students CRUD
// -----------------------------------------------------------------------------

export async function fetchStudentsFromBackend() {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview', data: null }
  }

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    return { mode: 'supabase', data: null, error }
  }

  return {
    mode: 'supabase',
    data: (data || []).map(mapDbStudentToUi),
  }
}

export async function fetchMyStudentRecord(userId, email) {
  if (!isSupabaseConfigured || !supabase || !userId) {
    return { mode: 'preview', data: null }
  }

  let query = supabase.from('students').select('*').eq('user_id', userId)
  let { data, error } = await query.maybeSingle()

  if (!data && email) {
    const fallback = await supabase
      .from('students')
      .select('*')
      .ilike('email', email)
      .maybeSingle()
    data = fallback.data
    error = fallback.error
  }

  if (error) {
    return { mode: 'supabase', data: null, error }
  }

  return {
    mode: 'supabase',
    data: data ? mapDbStudentToUi(data) : null,
  }
}

export async function updateMyStudentProfile(studentId, updates) {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview', data: null }
  }

  const { data, error } = await supabase
    .from('students')
    .update({
      skills: updates.skills,
      company_track: updates.companyTrack,
      updated_at: new Date().toISOString(),
    })
    .eq('id', studentId)
    .select()
    .single()

  if (error) return { mode: 'supabase', error }
  return { mode: 'supabase', data: mapDbStudentToUi(data) }
}

export async function createStudentInBackend(student) {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview', data: student }
  }

  const { data, error } = await supabase
    .from('students')
    .insert(mapUiStudentToDb(student))
    .select()
    .single()

  if (error) return { mode: 'supabase', error }
  return { mode: 'supabase', data: mapDbStudentToUi(data) }
}

export async function updateStudentInBackend(student) {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview', data: student }
  }

  const { data, error } = await supabase
    .from('students')
    .update({
      ...mapUiStudentToDb(student),
      updated_at: new Date().toISOString(),
    })
    .eq('id', student.id)
    .select()
    .single()

  if (error) return { mode: 'supabase', error }
  return { mode: 'supabase', data: mapDbStudentToUi(data) }
}

export async function deleteStudentInBackend(id) {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview' }
  }

  const { error } = await supabase.from('students').delete().eq('id', id)
  return { mode: 'supabase', error }
}

export async function bulkImportStudentsInBackend(students) {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview', data: students }
  }

  const { data, error } = await supabase
    .from('students')
    .upsert(students.map(mapUiStudentToDb), { onConflict: 'roll_no' })
    .select()

  if (error) return { mode: 'supabase', error }
  return { mode: 'supabase', data: (data || []).map(mapDbStudentToUi) }
}

// -----------------------------------------------------------------------------
// Placement Drives CRUD
// -----------------------------------------------------------------------------

export async function fetchDrivesFromBackend() {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview', data: null }
  }

  const [drivesRes, appsRes] = await Promise.all([
    supabase
      .from('placement_drives')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase.from('applications').select('drive_id, stage'),
  ])

  if (drivesRes.error) {
    return { mode: 'supabase', data: null, error: drivesRes.error }
  }

  const countsMap = new Map()
  if (!appsRes.error && Array.isArray(appsRes.data)) {
    appsRes.data.forEach((app) => {
      const current = countsMap.get(app.drive_id) || {
        total: 0,
        shortlisted: 0,
      }
      current.total += 1
      if (app.stage !== 'Applied') {
        current.shortlisted += 1
      }
      countsMap.set(app.drive_id, current)
    })
  }

  return {
    mode: 'supabase',
    data: (drivesRes.data || []).map((row) =>
      mapDbDriveToUi(row, countsMap.get(row.id) || { total: 0, shortlisted: 0 })
    ),
  }
}

export async function createDriveInBackend(drive) {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview', data: drive }
  }

  const { data, error } = await supabase
    .from('placement_drives')
    .insert(mapUiDriveToDb(drive))
    .select()
    .single()

  if (error) return { mode: 'supabase', error }
  return {
    mode: 'supabase',
    data: mapDbDriveToUi(data, { total: 0, shortlisted: 0 }),
  }
}

export async function updateDriveInBackend(drive) {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview', data: drive }
  }

  const { data, error } = await supabase
    .from('placement_drives')
    .update(mapUiDriveToDb(drive))
    .eq('id', drive.id)
    .select()
    .single()

  if (error) return { mode: 'supabase', error }
  return {
    mode: 'supabase',
    data: mapDbDriveToUi(data, {
      total: drive.applicantsCount ?? 0,
      shortlisted: drive.shortlistedCount ?? 0,
    }),
  }
}

export async function deleteDriveInBackend(id) {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview' }
  }

  const { error } = await supabase
    .from('placement_drives')
    .delete()
    .eq('id', id)
  return { mode: 'supabase', error }
}

// -----------------------------------------------------------------------------
// Applications CRUD
// -----------------------------------------------------------------------------

export async function fetchApplicationsFromBackend() {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview', data: null }
  }

  const { data, error } = await supabase
    .from('applications')
    .select(
      `
      id,
      drive_id,
      student_id,
      stage,
      eligibility_match,
      applied_date,
      students ( id, name, roll_no, branch, cgpa ),
      placement_drives ( id, company_name, company_slug, role )
    `
    )
    .order('applied_date', { ascending: false })

  if (error) {
    return { mode: 'supabase', data: null, error }
  }

  return {
    mode: 'supabase',
    data: (data || []).map(mapDbApplicationToUi),
  }
}

export async function fetchMyApplicationsFromBackend(studentId) {
  if (!isSupabaseConfigured || !supabase || !studentId) {
    return { mode: 'preview', data: [] }
  }

  const { data, error } = await supabase
    .from('applications')
    .select(
      `
      id,
      drive_id,
      student_id,
      stage,
      eligibility_match,
      applied_date,
      placement_drives ( id, company_name, company_slug, role, drive_date, status )
    `
    )
    .eq('student_id', studentId)
    .order('applied_date', { ascending: false })

  if (error) {
    return { mode: 'supabase', data: [], error }
  }

  return {
    mode: 'supabase',
    data: (data || []).map(mapDbApplicationToUi),
  }
}

export async function applyToDriveInBackend({
  driveId,
  studentId,
  eligibilityMatch,
}) {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview' }
  }

  const { data, error } = await supabase
    .from('applications')
    .insert({
      drive_id: driveId,
      student_id: studentId,
      stage: 'Applied',
      eligibility_match: eligibilityMatch || 'Eligible',
    })
    .select(
      `
      id,
      drive_id,
      student_id,
      stage,
      eligibility_match,
      applied_date,
      placement_drives ( id, company_name, company_slug, role )
    `
    )
    .single()

  if (error) return { mode: 'supabase', error }
  return { mode: 'supabase', data: mapDbApplicationToUi(data) }
}

export async function updateApplicationStageInBackend(id, stage) {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview' }
  }

  const { error } = await supabase
    .from('applications')
    .update({ stage })
    .eq('id', id)

  return { mode: 'supabase', error }
}

export async function deleteApplicationInBackend(id) {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview' }
  }

  const { error } = await supabase.from('applications').delete().eq('id', id)
  return { mode: 'supabase', error }
}

// -----------------------------------------------------------------------------
// Dashboard & Analytics Live Aggregations
// -----------------------------------------------------------------------------

function formatRelativeTime(isoDate) {
  if (!isoDate) return 'Recently'
  const diffMs = Date.now() - new Date(isoDate).getTime()
  const mins = Math.max(1, Math.floor(diffMs / 60000))
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  return days === 1 ? 'Yesterday' : `${days}d ago`
}

export async function fetchDashboardSummaryFromBackend() {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview', data: null }
  }

  const [studentsRes, drivesRes, appsRes] = await Promise.all([
    supabase.from('students').select('*'),
    supabase
      .from('placement_drives')
      .select('*')
      .order('created_at', { ascending: false }),
    supabase
      .from('applications')
      .select(
        `
        id,
        drive_id,
        student_id,
        stage,
        applied_date,
        students ( name, roll_no, branch ),
        placement_drives ( company_name, role )
      `
      )
      .order('applied_date', { ascending: false }),
  ])

  const firstError = studentsRes.error || drivesRes.error || appsRes.error
  if (firstError) {
    return { mode: 'supabase', data: null, error: firstError }
  }

  const students = studentsRes.data || []
  const drives = drivesRes.data || []
  const applications = appsRes.data || []

  const totalStudents = students.length
  const placedStudents = students.filter((s) => s.status === 'Placed').length
  const shortlistedStudents = students.filter(
    (s) => s.status === 'Shortlisted'
  ).length
  const distinctCompanies = new Set(
    drives.map((d) => (d.company_slug || d.company_name || '').toLowerCase()).filter(Boolean)
  ).size
  const activeDrives = drives.filter((d) => d.status === 'Active').length
  const upcomingDrivesCount = drives.filter((d) => d.status === 'Upcoming').length
  const placementRate =
    totalStudents > 0 ? ((placedStudents / totalStudents) * 100).toFixed(1) : '0.0'

  const kpis = [
    {
      id: 'registered',
      label: 'Total Registered Students',
      value: totalStudents.toLocaleString(),
      change: `${shortlistedStudents} shortlisted`,
      trend: totalStudents > 0 ? 'up' : 'neutral',
      subtitle: 'Live Supabase student registry',
      icon: 'Users',
      accent: 'blue',
    },
    {
      id: 'placed',
      label: 'Total Placed Students',
      value: placedStudents.toLocaleString(),
      change: `${applications.filter((a) => a.stage === 'Offer').length} offers`,
      trend: placedStudents > 0 ? 'up' : 'neutral',
      subtitle: 'Verified from student statuses',
      icon: 'Award',
      accent: 'navy',
    },
    {
      id: 'companies',
      label: 'Active Companies',
      value: distinctCompanies.toLocaleString(),
      change: `${drives.length} total drives`,
      trend: 'up',
      subtitle: 'Distinct recruiters with drives',
      icon: 'Building2',
      accent: 'indigo',
    },
    {
      id: 'drives',
      label: 'Active Placement Drives',
      value: activeDrives.toLocaleString(),
      change: `${upcomingDrivesCount} upcoming`,
      trend: 'neutral',
      subtitle: 'Open campus recruitment drives',
      icon: 'Briefcase',
      accent: 'sky',
    },
    {
      id: 'percentage',
      label: 'Placement Percentage',
      value: `${placementRate}%`,
      change: `${placedStudents}/${totalStudents || 0}`,
      trend: Number(placementRate) > 0 ? 'up' : 'neutral',
      subtitle: 'Computed from live cohort',
      icon: 'TrendingUp',
      accent: 'emerald',
    },
  ]

  // Branch-wise aggregation
  const branchMap = new Map()
  students.forEach((s) => {
    const key = s.branch || 'Other'
    const entry = branchMap.get(key) || { branch: key, placed: 0, total: 0 }
    entry.total += 1
    if (s.status === 'Placed') entry.placed += 1
    branchMap.set(key, entry)
  })
  const branchPlacement = Array.from(branchMap.values()).map((entry) => ({
    ...entry,
    rate: entry.total > 0 ? Number(((entry.placed / entry.total) * 100).toFixed(1)) : 0,
  }))

  // Monthly application vs offer trend
  const monthBuckets = new Map()
  applications.forEach((app) => {
    const dt = app.applied_date ? new Date(app.applied_date) : new Date()
    const label = dt.toLocaleDateString('en-US', { month: 'short' })
    const bucket = monthBuckets.get(label) || { month: label, offers: 0, placed: 0 }
    bucket.offers += 1
    if (app.stage === 'Offer') bucket.placed += 1
    monthBuckets.set(label, bucket)
  })
  const monthlyTrend =
    monthBuckets.size > 0
      ? Array.from(monthBuckets.values())
      : [{ month: new Date().toLocaleDateString('en-US', { month: 'short' }), offers: 0, placed: 0 }]

  // Recent activities from latest applications + drives
  const appActivities = applications.slice(0, 5).map((app) => ({
    id: `ACT-APP-${app.id}`,
    studentOrCompany: `${app.students?.name || 'Candidate'} (${app.students?.roll_no || '—'})`,
    detail: `${app.placement_drives?.company_name || 'Recruiter'} · ${app.placement_drives?.role || 'Campus Drive'}`,
    category: 'Application',
    status: app.stage,
    timestamp: formatRelativeTime(app.applied_date),
    packageInfo: app.students?.branch || '—',
  }))

  const driveActivities = drives.slice(0, 3).map((drv) => ({
    id: `ACT-DRV-${drv.id}`,
    studentOrCompany: drv.company_name,
    detail: `${drv.role} (${drv.company_type})`,
    category: 'Drive',
    status: drv.status,
    timestamp: formatRelativeTime(drv.created_at),
    packageInfo: (drv.branches || []).slice(0, 3).join(', ') || 'All',
  }))

  const recentActivities = [...appActivities, ...driveActivities].slice(0, 6)

  // Upcoming / Active drives card
  const appCountByDrive = new Map()
  applications.forEach((app) => {
    appCountByDrive.set(app.drive_id, (appCountByDrive.get(app.drive_id) || 0) + 1)
  })

  const upcomingDrives = drives
    .filter((d) => d.status === 'Active' || d.status === 'Upcoming')
    .slice(0, 4)
    .map((d) => {
      const driveBranches = Array.isArray(d.branches) ? d.branches : []
      const eligibleCount = students.filter(
        (s) =>
          (driveBranches.length === 0 || driveBranches.includes(s.branch)) &&
          Number(s.cgpa ?? 0) >= Number(d.min_cgpa ?? 0) &&
          Number(s.backlogs ?? 0) <= Number(d.max_backlogs ?? 0)
      ).length

      return {
        id: d.id,
        company: d.company_name,
        role: d.role,
        ctc: d.company_type,
        deadline: d.drive_date,
        eligibleCount: Math.max(eligibleCount, 1),
        appliedCount: appCountByDrive.get(d.id) || 0,
        branches: driveBranches,
      }
    })

  return {
    mode: 'supabase',
    data: {
      kpis,
      branchPlacement,
      monthlyTrend,
      recentActivities,
      upcomingDrives,
    },
  }
}

export async function fetchAnalyticsSummaryFromBackend() {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview', data: null }
  }

  const [studentsRes, drivesRes, appsRes] = await Promise.all([
    supabase.from('students').select('branch, status'),
    supabase.from('placement_drives').select('id, company_slug, company_type'),
    supabase.from('applications').select('drive_id, stage'),
  ])

  const firstError = studentsRes.error || drivesRes.error || appsRes.error
  if (firstError) {
    return { mode: 'supabase', data: null, error: firstError }
  }

  const students = studentsRes.data || []
  const drives = drivesRes.data || []
  const applications = appsRes.data || []

  const totalStudents = students.length
  const placedCount = students.filter((s) => s.status === 'Placed').length
  const placementRate =
    totalStudents > 0 ? ((placedCount / totalStudents) * 100).toFixed(1) : '0.0'

  const offersCount = applications.filter((a) => a.stage === 'Offer').length
  const shortlistedOrAbove = applications.filter(
    (a) => a.stage !== 'Applied'
  ).length
  const conversionRatio =
    shortlistedOrAbove > 0
      ? ((offersCount / shortlistedOrAbove) * 100).toFixed(1)
      : '0.0'

  const distinctRecruiters = new Set(
    drives.map((d) => d.company_slug).filter(Boolean)
  ).size

  const kpis = [
    {
      id: 'ana-rate',
      label: 'Placement Rate',
      value: `${placementRate}%`,
      change: `${placedCount} placed`,
      trend: Number(placementRate) > 0 ? 'up' : 'neutral',
      subtitle: 'Live cohort conversion',
      icon: 'TrendingUp',
      accent: 'blue',
    },
    {
      id: 'ana-placed',
      label: 'Placed Students',
      value: `${placedCount} / ${totalStudents}`,
      change: 'Live DB',
      trend: 'neutral',
      subtitle: 'Across registered departments',
      icon: 'Award',
      accent: 'navy',
    },
    {
      id: 'ana-conversion',
      label: 'Shortlist-to-Offer Ratio',
      value: `${conversionRatio}%`,
      change: `${offersCount} offers`,
      trend: offersCount > 0 ? 'up' : 'neutral',
      subtitle: 'Interview stage conversion',
      icon: 'Users',
      accent: 'emerald',
    },
    {
      id: 'ana-companies',
      label: 'Recruiters with Drives',
      value: String(distinctRecruiters),
      change: `${drives.length} drives`,
      trend: 'neutral',
      subtitle: 'Product & service drives',
      icon: 'Building2',
      accent: 'indigo',
    },
  ]

  const branchMap = new Map()
  students.forEach((s) => {
    const b = s.branch || 'Other'
    const cur = branchMap.get(b) || { branch: b, placed: 0, total: 0 }
    cur.total += 1
    if (s.status === 'Placed') cur.placed += 1
    branchMap.set(b, cur)
  })
  const branchPlacement = Array.from(branchMap.values()).map((row) => ({
    ...row,
    rate: row.total > 0 ? Number(((row.placed / row.total) * 100).toFixed(1)) : 0,
  }))

  const typeMap = new Map([
    ['Product-based', { category: 'Product-based', drives: 0, applicants: 0 }],
    ['Service-based', { category: 'Service-based', drives: 0, applicants: 0 }],
  ])
  const driveTypeById = new Map()
  drives.forEach((d) => {
    const type = d.company_type || 'Product-based'
    driveTypeById.set(d.id, type)
    const entry = typeMap.get(type) || { category: type, drives: 0, applicants: 0 }
    entry.drives += 1
    typeMap.set(type, entry)
  })
  applications.forEach((a) => {
    const type = driveTypeById.get(a.drive_id)
    if (type && typeMap.has(type)) {
      typeMap.get(type).applicants += 1
    }
  })
  const driveDistribution = Array.from(typeMap.values())

  const totalApps = applications.length
  const stages = [
    'Applied',
    'Shortlisted',
    'Technical Round',
    'HR Round',
    'Offer',
  ]
  const stageFunnel = stages.map((stage, idx) => {
    // Cumulative reach: candidates currently at this stage or later
    const reached = applications.filter(
      (a) => stages.indexOf(a.stage) >= idx
    ).length
    return {
      stage,
      count: reached,
      rate: totalApps > 0 ? Number(((reached / totalApps) * 100).toFixed(1)) : 0,
    }
  })

  return {
    mode: 'supabase',
    data: {
      kpis,
      branchPlacement,
      driveDistribution,
      stageFunnel,
    },
  }
}

// -----------------------------------------------------------------------------
// Platform Settings
// -----------------------------------------------------------------------------

export async function fetchSettingsFromBackend() {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview', data: null }
  }

  const { data, error } = await supabase
    .from('platform_settings')
    .select('*')
    .eq('id', 1)
    .maybeSingle()

  if (error) {
    return { mode: 'supabase', data: null, error }
  }
  if (!data) {
    return { mode: 'supabase', data: null }
  }

  return {
    mode: 'supabase',
    data: {
      policy: {
        batchLabel: data.batch_label || '2026–27',
        minCgpa: String(data.min_cgpa ?? '6.5'),
        maxActiveBacklogs: String(data.max_active_backlogs ?? '0'),
        allowMultipleOffers: Boolean(data.allow_multiple_offers),
        requireResumeApproval: Boolean(data.require_resume_approval),
      },
      geminiAi: {
        enableMatcherPreview: Boolean(data.gemini_matcher_enabled),
        enableResumeInsightsPreview: Boolean(data.gemini_resume_enabled),
        enableEligibilitySummaries: Boolean(data.gemini_eligibility_enabled),
      },
      templates: data.templates && Object.keys(data.templates).length > 0 ? data.templates : null,
    },
  }
}

export async function saveSettingsInBackend(settings) {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview' }
  }

  const { error } = await supabase.from('platform_settings').upsert({
    id: 1,
    batch_label: settings.policy.batchLabel,
    min_cgpa: Number(settings.policy.minCgpa) || 6.5,
    max_active_backlogs: Number(settings.policy.maxActiveBacklogs) || 0,
    allow_multiple_offers: Boolean(settings.policy.allowMultipleOffers),
    require_resume_approval: Boolean(settings.policy.requireResumeApproval),
    gemini_matcher_enabled: Boolean(settings.geminiAi.enableMatcherPreview),
    gemini_resume_enabled: Boolean(settings.geminiAi.enableResumeInsightsPreview),
    gemini_eligibility_enabled: Boolean(settings.geminiAi.enableEligibilitySummaries),
    templates: settings.templates,
    updated_at: new Date().toISOString(),
  })

  return { mode: 'supabase', error }
}
