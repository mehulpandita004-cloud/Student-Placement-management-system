const SKILL_DICTIONARY = [
  'React',
  'JavaScript',
  'TypeScript',
  'Python',
  'Java',
  'C++',
  'Go',
  'Node.js',
  'Spring Boot',
  'SQL',
  'PostgreSQL',
  'MySQL',
  'MongoDB',
  'Data Structures',
  'Algorithms',
  'DSA',
  'System Design',
  'AWS',
  'Docker',
  'Linux',
  'Git',
  'REST API',
  'TensorFlow',
  'Machine Learning',
  'PowerBI',
  'AutoCAD',
  'Embedded C',
]

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Offline smart resume analyzer for the college demonstration build.
 * Evaluates resume keywords, projects, internships, and metrics without external APIs.
 */
export async function analyzeResumeWithAi({ resumeText, targetRole }) {
  await delay(350)

  const text = String(resumeText || '')
  const lower = text.toLowerCase()
  const detectedSkills = SKILL_DICTIONARY.filter((skill) =>
    lower.includes(skill.toLowerCase())
  )

  const hasInternship = /intern|internship|experience|worked at/i.test(text)
  const hasProjects = /project|built|developed|implemented|designed/i.test(text)
  const hasMetrics = /\d+%|\d+\+|\b\d+\s*(users|records|ms|lpa)/i.test(text)
  const hasCoreCs = /dsa|data structures|algorithms|sql|dbms|os|system design/i.test(
    text
  )

  const score = Math.min(
    95,
    Math.max(
      52,
      46 +
        detectedSkills.length * 4 +
        (hasInternship ? 12 : 0) +
        (hasProjects ? 10 : 0) +
        (hasMetrics ? 10 : 0) +
        (hasCoreCs ? 8 : 0)
    )
  )

  const strengths = []
  if (detectedSkills.length >= 4) {
    strengths.push(
      `Strong technical stack detected (${detectedSkills.slice(0, 5).join(', ')}).`
    )
  } else {
    strengths.push('Foundational technical keywords are present in the summary.')
  }

  if (hasProjects) {
    strengths.push(
      'Includes applied engineering projects showing practical implementation experience.'
    )
  }
  if (hasInternship) {
    strengths.push(
      'Prior internship or industry exposure strengthens recruiter shortlisting odds.'
    )
  }
  if (hasMetrics) {
    strengths.push(
      'Uses quantifiable impact metrics (percentages or scale numbers) in bullet points.'
    )
  }

  const skillGaps = []
  if (!hasCoreCs) {
    skillGaps.push(
      'Highlight core CS fundamentals (DSA, DBMS/SQL, OS) commonly tested in Round 1 assessments.'
    )
  }
  if (!hasMetrics) {
    skillGaps.push(
      'Quantify project outcomes (e.g., latency reduction %, users served, or accuracy gain).'
    )
  }
  if (!lower.includes('git') && !lower.includes('docker')) {
    skillGaps.push(
      'Consider adding version control or deployment tooling (Git, CI/CD, Docker) for engineering roles.'
    )
  }
  if (skillGaps.length === 0) {
    skillGaps.push(
      `Tailor top 2 project bullets directly toward ${targetRole || 'Software Engineering'} keywords and architecture trade-offs.`
    )
  }

  const recommendedRoles = [targetRole || 'Software Development Engineer']
  if (lower.includes('react') || lower.includes('javascript')) {
    recommendedRoles.push('Full-Stack Developer')
  }
  if (lower.includes('python') || lower.includes('sql')) {
    recommendedRoles.push('Data & Technology Analyst')
  }

  return {
    mode: 'demo-local',
    readinessScore: score,
    detectedSkills:
      detectedSkills.length > 0
        ? detectedSkills
        : ['Problem Solving', 'Core Programming'],
    strengths,
    skillGaps,
    recommendedRoles: Array.from(new Set(recommendedRoles)).slice(0, 3),
    summary: `Demo analysis completed offline based on ${detectedSkills.length} detected technical skills for ${targetRole || 'Software Engineering'}.`,
  }
}

/**
 * Offline smart company matcher scoring student skills, CGPA, branch, and interests.
 */
export async function matchCompaniesWithAi({ profile, companies }) {
  await delay(300)

  const skills = Array.isArray(profile?.skills) ? profile.skills : []
  const interests = Array.isArray(profile?.interests) ? profile.interests : []
  const branch = profile?.branch || 'CSE'
  const cgpa = Number(profile?.cgpa) || 7.5

  const matches = companies
    .map((company) => {
      const reqText = (company.requiredSkills || []).join(' ').toLowerCase()
      const matched = skills.filter((s) =>
        s
          .toLowerCase()
          .split(/[\s/&,+]+/)
          .filter((t) => t.length > 1)
          .some((t) => reqText.includes(t))
      )
      const interestHits = interests.filter((i) =>
        (company.interests || []).includes(i)
      )

      let score = 45 + Math.min(30, matched.length * 10) + interestHits.length * 8
      if (cgpa >= 8.0) score += 8
      else if (cgpa >= 7.0) score += 4

      if (branch === 'CSE' || branch === 'IT') score += 4

      const clamped = Math.min(97, Math.round(score))
      const reasonParts = []
      if (matched.length > 0) {
        reasonParts.push(`Matches skills: ${matched.slice(0, 3).join(', ')}`)
      }
      if (interestHits.length > 0) {
        reasonParts.push(`Aligned with ${interestHits[0]}`)
      }
      if (reasonParts.length === 0) {
        reasonParts.push(`${company.companyType} fit for ${branch} (${cgpa} CGPA)`)
      }

      return {
        slug: company.slug,
        score: clamped,
        reason: `${reasonParts.join(' · ')}.`,
      }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)

  return {
    mode: 'demo-local',
    matches,
  }
}

/**
 * Offline smart placement & career assistant for Student Portal and Admin Dashboard.
 */
export async function sendCareerChatMessage({ mode, message, userContext }) {
  await delay(350)

  const q = String(message || '').toLowerCase()
  const branch = userContext?.branch || 'Engineering'
  const cgpa = userContext?.cgpa ? `${userContext.cgpa} CGPA` : 'your academic profile'
  const skillsList = Array.isArray(userContext?.skills)
    ? userContext.skills
    : []

  if (mode === 'admin_insights') {
    return {
      mode: 'demo-local',
      reply:
        'For Placement Cell coordination, combine early CGPA/branch eligibility screening with targeted mock assessments two weeks before Tier-1 product drives.',
      keyPoints: [
        'Run mock coding + SQL screening 10–14 days prior to Microsoft, Google, and Amazon drives.',
        'Publish clear eligibility cutoffs (CGPA + zero active backlog rules) so students can self-verify early.',
        'Track shortlist-to-offer conversion by branch to spot where interview prep workshops add the most value.',
      ],
      followUpQuestions: [
        'How can we improve core-branch conversion rates?',
        'Suggest a 4-week campus placement readiness schedule.',
      ],
    }
  }

  if (mode === 'interview_prep' || q.includes('dsa') || q.includes('star') || q.includes('interview')) {
    return {
      mode: 'demo-local',
      reply:
        'Focus on structured problem-solving in technical rounds and concise STAR stories (Situation, Task, Action, Result) in HR interviews.',
      keyPoints: [
        'Technical Round: Master Arrays, Sliding Window, Trees/Graphs, Dynamic Programming, and SQL joins.',
        'CS Fundamentals: Revise OS process scheduling, DBMS normalization/indexing, and OOP principles.',
        'HR Round: Prepare 3 crisp project stories explaining challenges, architecture decisions, and measurable outcomes.',
      ],
      followUpQuestions: [
        'Give me sample HR behavioral questions to practice.',
        'What projects should I highlight for SDE interviews?',
      ],
    }
  }

  if (mode === 'skill_gap' || q.includes('gap') || q.includes('skill')) {
    const missing = ['DSA', 'System Design', 'SQL', 'Docker'].filter(
      (s) => !skillsList.some((userS) => userS.toLowerCase().includes(s.toLowerCase()))
    )
    return {
      mode: 'demo-local',
      reply: `Based on ${branch} (${cgpa})${skillsList.length ? ` and your current skills (${skillsList.join(', ')})` : ''}, strengthening system fundamentals and applied full-stack or cloud skills will maximize your drive eligibility.`,
      keyPoints: [
        `Priority skills to add next: ${(missing.length ? missing : ['Cloud Deployment', 'Unit Testing']).join(', ')}.`,
        'Build one end-to-end deployed project with authentication, REST/CRUD workflows, and clean documentation.',
        'Practice 2 timed coding problems daily to improve speed for Round 1 online tests.',
      ],
      followUpQuestions: [
        'Which campus drives fit my current skills best?',
        'How can I showcase projects effectively on my resume?',
      ],
    }
  }

  if (mode === 'job_recommendations' || q.includes('role') || q.includes('company') || q.includes('fit')) {
    return {
      mode: 'demo-local',
      reply: `With ${branch} (${cgpa}), you are well-positioned for Software Development Engineer (SDE), Full-Stack Developer, and Technology Consulting Analyst tracks.`,
      keyPoints: [
        'Product Tracks (30–42 LPA demo tier): Microsoft, Google, Amazon — focus heavily on DSA & system design.',
        'Cloud & Systems (14.5 LPA demo tier): IBM — emphasize Linux, OOP, SQL, and cloud fundamentals.',
        'Consulting & Digital (9–11.4 LPA demo tier): Deloitte, Infosys, TCS — strong aptitude, SQL, and communication.',
      ],
      followUpQuestions: [
        'What is the selection process for Deloitte and Infosys?',
        'How should I prepare differently for product vs consulting roles?',
      ],
    }
  }

  return {
    mode: 'demo-local',
    reply: `Here is a focused campus placement roadmap tailored for ${branch} (${cgpa}). Balancing daily coding practice, resume polish, and mock interviews gives the strongest results across campus drives.`,
    keyPoints: [
      'Weeks 1–2: Finalize a single-page resume and verify academic/skill details in the Student Portal.',
      'Weeks 3–4: Practice medium-level DSA, SQL queries, and 2–3 mock technical interviews.',
      'Ongoing: Check upcoming drives, apply early to eligible companies, and use the Resume Analyzer before each deadline.',
    ],
    followUpQuestions: [
      'Analyze skill gaps for a Full-Stack Engineer role.',
      'Which tech roles match my current profile?',
    ],
  }
}

export function isGeminiProxyConfigured() {
  return true
}
