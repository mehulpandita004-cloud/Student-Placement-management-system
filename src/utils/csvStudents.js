const CSV_HEADERS = [
  'name',
  'rollNo',
  'email',
  'branch',
  'semester',
  'cgpa',
  'backlogs',
  'skills',
  'status',
  'companyTrack',
]

function parseCsvLine(line) {
  const result = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i += 1
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  result.push(current.trim())
  return result
}

function escapeCsvField(value) {
  const str = String(value ?? '')
  if (/[",\n\r]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`
  }
  return str
}

/**
 * Parses CSV text into validated student records.
 */
export function parseStudentsCsv(csvText) {
  const lines = String(csvText || '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .filter((line) => line.trim().length > 0)

  if (lines.length < 2) {
    return {
      students: [],
      errors: ['CSV file must contain a header row and at least one data row.'],
    }
  }

  const headers = parseCsvLine(lines[0]).map((h) =>
    h.toLowerCase().replace(/[^a-z0-9]/g, '')
  )

  const colIndex = {
    name: headers.findIndex((h) => h === 'name' || h === 'studentname'),
    rollNo: headers.findIndex(
      (h) => h === 'rollno' || h === 'rollnumber' || h === 'roll'
    ),
    email: headers.findIndex((h) => h === 'email' || h === 'emailid'),
    branch: headers.findIndex((h) => h === 'branch' || h === 'department'),
    semester: headers.findIndex((h) => h === 'semester' || h === 'sem'),
    cgpa: headers.findIndex((h) => h === 'cgpa'),
    backlogs: headers.findIndex((h) => h === 'backlogs' || h === 'backlog'),
    skills: headers.findIndex((h) => h === 'skills'),
    status: headers.findIndex((h) => h === 'status' || h === 'placementstatus'),
    companyTrack: headers.findIndex(
      (h) => h === 'companytrack' || h === 'company' || h === 'track'
    ),
  }

  if (colIndex.name === -1 || colIndex.rollNo === -1 || colIndex.email === -1) {
    return {
      students: [],
      errors: [
        'Missing required CSV columns: name, rollNo, and email must be present in the header row.',
      ],
    }
  }

  const students = []
  const errors = []

  for (let i = 1; i < lines.length; i += 1) {
    const row = parseCsvLine(lines[i])
    const name = row[colIndex.name]?.trim() || ''
    const rollNo = (row[colIndex.rollNo]?.trim() || '').toUpperCase()
    const email = row[colIndex.email]?.trim() || ''

    if (!name || !rollNo || !email) {
      errors.push(`Row ${i + 1}: Missing name, roll number, or email.`)
      continue
    }

    const rawCgpa = Number(row[colIndex.cgpa] ?? 7.0)
    const cgpa =
      !Number.isNaN(rawCgpa) && rawCgpa >= 0 && rawCgpa <= 10
        ? Number(rawCgpa.toFixed(2))
        : 7.0

    const rawSem = Number(row[colIndex.semester] ?? 7)
    const semester =
      !Number.isNaN(rawSem) && rawSem >= 1 && rawSem <= 8 ? rawSem : 7

    const rawBacklogs = Number(row[colIndex.backlogs] ?? 0)
    const backlogs =
      !Number.isNaN(rawBacklogs) && rawBacklogs >= 0 ? rawBacklogs : 0

    const rawSkills =
      colIndex.skills !== -1 ? row[colIndex.skills] || '' : ''
    const skills = rawSkills
      .split(/[;|]/)
      .map((s) => s.trim())
      .filter(Boolean)

    const validStatuses = ['Placed', 'Shortlisted', 'Eligible', 'Opted Out']
    const rawStatus = colIndex.status !== -1 ? row[colIndex.status] : 'Eligible'
    const status = validStatuses.includes(rawStatus) ? rawStatus : 'Eligible'

    students.push({
      id: `STU-CSV-${Date.now().toString().slice(-4)}-${i}`,
      name,
      rollNo,
      email,
      branch:
        (colIndex.branch !== -1 && row[colIndex.branch]?.toUpperCase()) ||
        'CSE',
      semester,
      cgpa,
      backlogs,
      skills,
      status,
      companyTrack:
        (colIndex.companyTrack !== -1 && row[colIndex.companyTrack]) ||
        'Imported Sample Record',
    })
  }

  return { students, errors }
}

function triggerCsvDownload(filename, content) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

export function exportStudentsToCsv(students) {
  const rows = [
    CSV_HEADERS.join(','),
    ...students.map((s) =>
      [
        s.name,
        s.rollNo,
        s.email,
        s.branch,
        s.semester,
        s.cgpa.toFixed(2),
        s.backlogs,
        (s.skills || []).join('; '),
        s.status,
        s.companyTrack,
      ]
        .map(escapeCsvField)
        .join(',')
    ),
  ]
  triggerCsvDownload('placemate-students-export.csv', rows.join('\n'))
}

export function downloadSampleStudentsCsv() {
  const sampleRows = [
    CSV_HEADERS.join(','),
    'Ishaan Gupta,23CS105,ishaan.gupta@campus-sample.edu,CSE,7,8.45,0,"React; TypeScript; SQL",Eligible,Sample CSV Import',
    'Neha Kulkarni,23IT088,neha.k@campus-sample.edu,IT,7,8.10,0,"Python; Django; PostgreSQL",Shortlisted,Sample CSV Import',
  ]
  triggerCsvDownload('placemate-students-template.csv', sampleRows.join('\n'))
}
