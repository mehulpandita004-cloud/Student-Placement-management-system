import { isSupabaseConfigured, supabase } from '../lib/supabase'

function mapDbStudentToUi(row) {
  return {
    id: row.id,
    rollNo: row.roll_no,
    name: row.name,
    email: row.email,
    branch: row.branch,
    semester: row.semester,
    cgpa: Number(row.cgpa),
    backlogs: row.backlogs,
    skills: Array.isArray(row.skills) ? row.skills : [],
    status: row.status,
    companyTrack: row.company_track || 'Campus Track',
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

export async function fetchStudentsFromBackend() {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview', data: null }
  }

  const { data, error } = await supabase
    .from('students')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) {
    return { mode: 'preview', data: null, error }
  }

  return {
    mode: 'supabase',
    data: (data || []).map(mapDbStudentToUi),
  }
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

  if (error) {
    return { mode: 'supabase', error }
  }

  return { mode: 'supabase', data: mapDbStudentToUi(data) }
}

export async function updateStudentInBackend(student) {
  if (!isSupabaseConfigured || !supabase) {
    return { mode: 'preview', data: student }
  }

  const { data, error } = await supabase
    .from('students')
    .update(mapUiStudentToDb(student))
    .eq('id', student.id)
    .select()
    .single()

  if (error) {
    return { mode: 'supabase', error }
  }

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

  if (error) {
    return { mode: 'supabase', error }
  }

  return { mode: 'supabase', data: (data || []).map(mapDbStudentToUi) }
}
