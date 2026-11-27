import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Plus,
  Sparkles,
  X,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { BRANCH_OPTIONS, INTEREST_OPTIONS } from '../../data/companiesData'
import { matchCompaniesWithAi } from '../../services/geminiService'
import CompanyLogo from './CompanyLogo'

const QUICK_SKILLS = [
  'Data Structures & Algorithms',
  'Java',
  'Python',
  'C++',
  'SQL',
  'React / JavaScript',
  'Cloud & Linux',
  'Communication',
]

function computeMatchScore(company, { skills, cgpa, branch, interests }) {
  const normalizedSkills = skills.map((s) => s.toLowerCase())
  const companySkillsText = company.requiredSkills.join(' ').toLowerCase()

  const matchedSkills = skills.filter((skill) => {
    const tokens = skill
      .toLowerCase()
      .split(/[\s/&,+]+/)
      .filter((t) => t.length > 1)
    return tokens.some((token) => companySkillsText.includes(token))
  })

  const skillRatio =
    normalizedSkills.length > 0
      ? matchedSkills.length / Math.min(normalizedSkills.length, 4)
      : 0
  const skillScore = Math.min(1, skillRatio) * 45
  const branchScore = company.preferredBranches.includes(branch) ? 20 : 8
  const matchedInterests = interests.filter((i) =>
    company.interests.includes(i)
  )
  const interestScore =
    interests.length > 0
      ? (matchedInterests.length / interests.length) * 25
      : 12

  const parsedCgpa = Number(cgpa)
  const cgpaScore =
    !Number.isNaN(parsedCgpa) && parsedCgpa >= company.suggestedMinCgpa
      ? 10
      : !Number.isNaN(parsedCgpa) && parsedCgpa >= company.suggestedMinCgpa - 0.8
        ? 5
        : 2

  const totalScore = Math.round(
    Math.min(98, skillScore + branchScore + interestScore + cgpaScore)
  )

  return {
    company,
    score: totalScore,
    matchedSkills,
    matchedInterests,
  }
}

export default function AiCompanyMatcher({ companies }) {
  const [selectedSkills, setSelectedSkills] = useState([
    'Data Structures & Algorithms',
    'Python',
    'SQL',
  ])
  const [customSkill, setCustomSkill] = useState('')
  const [cgpa, setCgpa] = useState('8.2')
  const [branch, setBranch] = useState('CSE')
  const [selectedInterests, setSelectedInterests] = useState([
    'Software Engineering',
    'Data & AI',
  ])

  const [aiMatches, setAiMatches] = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [aiError, setAiError] = useState('')

  const toggleSkill = (skill) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    )
  }

  const handleAddCustomSkill = (e) => {
    e.preventDefault()
    const trimmed = customSkill.trim()
    if (!trimmed) return
    if (!selectedSkills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setSelectedSkills((prev) => [...prev, trimmed])
    }
    setCustomSkill('')
  }

  const toggleInterest = (interest) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((item) => item !== interest)
        : [...prev, interest]
    )
  }

  const fallbackRecommendations = useMemo(() => {
    return companies
      .map((company) =>
        computeMatchScore(company, {
          skills: selectedSkills,
          cgpa,
          branch,
          interests: selectedInterests,
        })
      )
      .sort((a, b) => b.score - a.score)
      .slice(0, 4)
  }, [companies, selectedSkills, cgpa, branch, selectedInterests])

  const handleRunGeminiMatch = async () => {
    setAiLoading(true)
    setAiError('')

    const res = await matchCompaniesWithAi({
      profile: {
        skills: selectedSkills,
        cgpa,
        branch,
        interests: selectedInterests,
      },
      companies: companies.map((c) => ({
        slug: c.slug,
        name: c.name,
        industry: c.industry,
        companyType: c.companyType,
        requiredSkills: c.requiredSkills,
        interests: c.interests,
      })),
    })

    setAiLoading(false)

    if (res.error) {
      setAiError(res.error)
      return
    }

    const companyMap = new Map(companies.map((c) => [c.slug, c]))
    const mapped = res.matches
      .map((item) => {
        const company = companyMap.get(item.slug)
        if (!company) return null
        return {
          company,
          score: Number(item.score) || 0,
          reason: item.reason || '',
          matchedSkills: [],
        }
      })
      .filter(Boolean)
      .slice(0, 4)

    setAiMatches(mapped)
  }

  const displayedMatches = aiMatches || fallbackRecommendations

  return (
    <section
      aria-labelledby="ai-matcher-heading"
      className="rounded-2xl border border-blue-200/80 bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB] ring-1 ring-blue-200/80">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              AI Company Matcher · {aiMatches ? 'Smart Match Ranked' : 'Profile Filter'}
            </span>
          </div>
          <h2
            id="ai-matcher-heading"
            className="font-display mt-2.5 text-xl font-bold tracking-tight text-[#142B4D] sm:text-2xl"
          >
            Match Your Profile with Suitable Companies
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Select your skills, CGPA, branch, and interests, then click{' '}
            <strong>Generate Smart Matches</strong> for tailored demo recommendations.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRunGeminiMatch}
          disabled={aiLoading}
          className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#142B4D] disabled:opacity-60"
        >
          <Sparkles className="h-4 w-4" />
          <span>{aiLoading ? 'Computing Matches...' : 'Generate Smart Matches'}</span>
        </button>
      </div>

      {aiError && (
        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
          <span>{aiError}</span>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Inputs */}
        <div className="space-y-5 lg:col-span-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="matcher-cgpa"
                className="block text-xs font-semibold uppercase tracking-wider text-[#142B4D]"
              >
                Current CGPA (0–10)
              </label>
              <input
                id="matcher-cgpa"
                type="number"
                min="0"
                max="10"
                step="0.1"
                value={cgpa}
                onChange={(e) => setCgpa(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-[#F4F7FB]/70 px-3.5 text-sm font-medium text-[#142B4D] outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-blue-500/15"
              />
            </div>

            <div>
              <label
                htmlFor="matcher-branch"
                className="block text-xs font-semibold uppercase tracking-wider text-[#142B4D]"
              >
                Academic Branch
              </label>
              <select
                id="matcher-branch"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-[#F4F7FB]/70 px-3.5 text-sm font-medium text-[#142B4D] outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-blue-500/15"
              >
                {BRANCH_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#142B4D]">
              Technical &amp; Soft Skills
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {QUICK_SKILLS.map((skill) => {
                const active = selectedSkills.includes(skill)
                return (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-[#2563EB] text-white shadow-2xs'
                        : 'bg-[#F4F7FB] text-slate-600 ring-1 ring-slate-200 hover:border-blue-200 hover:text-[#142B4D]'
                    }`}
                  >
                    {skill}
                  </button>
                )
              })}
            </div>

            <form
              onSubmit={handleAddCustomSkill}
              className="mt-2.5 flex items-center gap-2"
            >
              <input
                type="text"
                value={customSkill}
                onChange={(e) => setCustomSkill(e.target.value)}
                placeholder="Add another skill (e.g. Docker, TypeScript)"
                className="h-9 flex-1 rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-700 placeholder-slate-400 outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15"
              />
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1 rounded-xl bg-[#142B4D] px-3 text-xs font-semibold text-white transition hover:bg-[#2563EB]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add
              </button>
            </form>

            {selectedSkills.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {selectedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-medium text-[#142B4D] ring-1 ring-blue-200"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      aria-label={`Remove ${skill}`}
                      className="text-slate-400 hover:text-slate-700"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#142B4D]">
              Career Interests
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((interest) => {
                const active = selectedInterests.includes(interest)
                return (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleInterest(interest)}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'bg-[#142B4D] text-white'
                        : 'bg-[#F4F7FB] text-slate-600 ring-1 ring-slate-200 hover:text-[#142B4D]'
                    }`}
                  >
                    {interest}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Right Ranked Matches */}
        <div className="rounded-2xl border border-slate-200/80 bg-[#F4F7FB]/80 p-4 sm:p-5 lg:col-span-6">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-sm font-bold text-[#142B4D]">
              {aiMatches ? 'Smart Match Recommendations' : 'Profile Overlap Preview'}
            </h3>
            {aiMatches && (
              <button
                type="button"
                onClick={() => setAiMatches(null)}
                className="text-[11px] font-semibold text-[#2563EB] hover:underline"
              >
                Reset to filter view
              </button>
            )}
          </div>

          <div className="mt-3.5 space-y-3">
            {displayedMatches.map(({ company, score, matchedSkills, reason }) => (
              <div
                key={company.slug}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-white p-3.5 transition hover:border-blue-200 hover:shadow-xs"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <CompanyLogo company={company} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-display text-sm font-bold text-[#142B4D]">
                        {company.name}
                      </p>
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-[#2563EB]">
                        {score}% Match
                      </span>
                    </div>
                    <p className="truncate text-xs text-slate-500">
                      {company.industry}
                    </p>
                    {reason ? (
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {reason}
                      </p>
                    ) : matchedSkills.length > 0 ? (
                      <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                        <CheckCircle2 className="h-3 w-3 shrink-0" />
                        Matches: {matchedSkills.slice(0, 3).join(', ')}
                      </p>
                    ) : null}
                  </div>
                </div>

                <Link
                  to={`/companies/${company.slug}`}
                  className="inline-flex items-center gap-1 rounded-lg bg-[#F4F7FB] px-3 py-1.5 text-xs font-semibold text-[#142B4D] ring-1 ring-slate-200 transition hover:bg-[#2563EB] hover:text-white hover:ring-[#2563EB]"
                >
                  Profile
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
