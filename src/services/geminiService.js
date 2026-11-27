import { isSupabaseConfigured, supabase } from '../lib/supabase'

const SKILL_DICTIONARY = [
  'React',
  'TypeScript',
  'JavaScript',
  'Node.js',
  'Python',
  'Java',
  'C++',
  'C#',
  'Go',
  'SQL',
  'MySQL',
  'PostgreSQL',
  'MongoDB',
  'AWS',
  'Docker',
  'Kubernetes',
  'Linux',
  'Git',
  'Data Structures',
  'Algorithms',
  'System Design',
  'Machine Learning',
  'TensorFlow',
  'REST API',
  'Tailwind CSS',
  'Communication',
]

function runLocalResumeHeuristic(resumeText, targetRole) {
  const lower = resumeText.toLowerCase()
  const detectedSkills = SKILL_DICTIONARY.filter((skill) =>
    lower.includes(skill.toLowerCase())
  )

  const hasProjects = /project|built|developed|implemented|architected/i.test(
    resumeText
  )
  const hasMetrics = /\d+%|\d+x|\d+\s*(users|ms|records|requests)/i.test(
    resumeText
  )
  const hasInternship = /intern|experience|worked|contributed/i.test(
    resumeText
  )
  const wordCount = resumeText.trim().split(/\s+/).filter(Boolean).length

  let score = 42
  score += Math.min(28, detectedSkills.length * 4)
  if (hasProjects) score += 10
  if (hasMetrics) score += 8
  if (hasInternship) score += 7
  if (wordCount >= 80) score += 5

  const strengths = []
  if (detectedSkills.length >= 4) {
    strengths.push(
      `Solid technical breadth detected across ${detectedSkills.slice(0, 5).join(', ')}.`
    )
  }
  if (hasProjects) {
    strengths.push('Includes hands-on project implementation signals.')
  }
  if (hasMetrics) {
    strengths.push('Quantified impact or performance outcomes are present.')
  }
  if (strengths.length === 0) {
    strengths.push('Clear starting draft ready for structured skill expansion.')
  }

  const skillGaps = []
  if (!lower.includes('data structures') && !lower.includes('dsa')) {
    skillGaps.push(
      'Explicitly highlight Data Structures & Algorithms problem-solving experience.'
    )
  }
  if (!lower.includes('sql') && !lower.includes('database')) {
    skillGaps.push('Add database / SQL modeling skills for campus assessments.')
  }
  if (!hasMetrics) {
    skillGaps.push(
      'Quantify project outcomes (e.g., latency reduced, users served, accuracy gained).'
    )
  }
  if (!hasInternship) {
    skillGaps.push(
      'Include internships, open-source work, or hackathon contributions if available.'
    )
  }

  const recommendedRoles = []
  if (detectedSkills.some((s) => ['React', 'JavaScript', 'TypeScript'].includes(s))) {
    recommendedRoles.push('Frontend / Full-Stack Engineer')
  }
  if (detectedSkills.some((s) => ['Python', 'Machine Learning', 'TensorFlow', 'SQL'].includes(s))) {
    recommendedRoles.push('Data & AI / Business Intelligence Analyst')
  }
  if (detectedSkills.some((s) => ['Java', 'C++', 'Data Structures', 'Algorithms'].includes(s))) {
    recommendedRoles.push('Software Development Engineer (SDE-I)')
  }
  if (recommendedRoles.length === 0) {
    recommendedRoles.push(targetRole || 'Associate Software Engineer')
  }

  return {
    mode: 'preview',
    readinessScore: Math.min(95, score),
    detectedSkills,
    strengths,
    skillGaps,
    recommendedRoles,
    summary:
      'Generated using local heuristic preview rules. Deploy the Gemini Edge Function with a server-side GEMINI_API_KEY for live Gemini AI critique.',
  }
}

/**
 * Analyzes resume text via server-side Gemini proxy / Supabase Edge Function when configured,
 * or falls back cleanly to local heuristic preview without exposing any API keys in frontend code.
 */
export async function analyzeResumeWithAi({ resumeText, targetRole }) {
  const proxyUrl = import.meta.env.VITE_GEMINI_PROXY_URL

  if (proxyUrl) {
    try {
      const response = await fetch(proxyUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'analyze_resume',
          payload: { resumeText, targetRole },
        }),
      })
      if (response.ok) {
        const data = await response.json()
        return { mode: 'gemini', ...data }
      }
    } catch {
      // Fall back cleanly to local preview on proxy failure
    }
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase.functions.invoke(
        'gemini-assistant',
        {
          body: {
            action: 'analyze_resume',
            payload: { resumeText, targetRole },
          },
        }
      )
      if (!error && data && !data.error) {
        return { mode: 'gemini', ...data }
      }
    } catch {
      // Fall back cleanly to local preview when Edge Function isn't deployed yet
    }
  }

  return runLocalResumeHeuristic(resumeText, targetRole)
}

export function isGeminiProxyConfigured() {
  return Boolean(import.meta.env.VITE_GEMINI_PROXY_URL || isSupabaseConfigured)
}
