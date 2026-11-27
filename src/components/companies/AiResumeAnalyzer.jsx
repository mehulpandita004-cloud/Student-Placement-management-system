import {
  AlertCircle,
  CheckCircle2,
  FileText,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import {
  analyzeResumeWithAi,
  isGeminiProxyConfigured,
} from '../../services/geminiService'

const SAMPLE_RESUME = `Ananya Verma | B.Tech CSE (CGPA: 8.72)
Skills: React, JavaScript, Python, SQL, Data Structures, Algorithms, Git, REST API
Projects:
- Campus Placement Tracker: Built a full-stack web portal with React and PostgreSQL serving 450+ test records and reducing eligibility filtering time by 60%.
- Smart Resume Parser: Implemented Python NLP skill extraction with 88% tag accuracy.
Internship: Software Engineering Intern at FinTech Labs (May–Jul 2026).`

export default function AiResumeAnalyzer() {
  const [targetRole, setTargetRole] = useState('Software Development Engineer')
  const [resumeText, setResumeText] = useState('')
  const [analyzing, setAnalyzing] = useState(false)
  const [analysis, setAnalysis] = useState(null)

  const handleAnalyze = async (e) => {
    e.preventDefault()
    if (!resumeText.trim()) return
    setAnalyzing(true)
    const result = await analyzeResumeWithAi({ resumeText, targetRole })
    setAnalysis(result)
    setAnalyzing(false)
  }

  return (
    <section
      aria-labelledby="resume-analyzer-heading"
      className="rounded-2xl border border-blue-200/80 bg-white p-5 shadow-sm sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB] ring-1 ring-blue-200/80">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              AI Resume Analyzer ·{' '}
              {isGeminiProxyConfigured()
                ? 'Gemini Proxy Ready'
                : 'Preview Heuristic Mode'}
            </span>
          </div>
          <h2
            id="resume-analyzer-heading"
            className="font-display mt-2.5 text-xl font-bold tracking-tight text-[#142B4D] sm:text-2xl"
          >
            Analyze Resume Readiness &amp; Skill Gaps
          </h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">
            Paste resume text to inspect detected technical skills, strengths,
            and placement readiness suggestions. API keys remain strictly
            server-side in the Gemini Edge Function.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setResumeText(SAMPLE_RESUME)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F4F7FB] px-3.5 py-2 text-xs font-semibold text-[#142B4D] transition hover:border-blue-200 hover:bg-blue-50"
        >
          <FileText className="h-3.5 w-3.5 text-[#2563EB]" />
          Load Sample Resume
        </button>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        <form onSubmit={handleAnalyze} className="space-y-4 lg:col-span-6">
          <div>
            <label
              htmlFor="target-role-input"
              className="block text-xs font-semibold uppercase tracking-wider text-[#142B4D]"
            >
              Target Placement Role
            </label>
            <input
              id="target-role-input"
              type="text"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-[#F4F7FB]/70 px-3.5 text-sm text-[#142B4D] outline-none focus:border-[#2563EB] focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="resume-textarea"
              className="block text-xs font-semibold uppercase tracking-wider text-[#142B4D]"
            >
              Resume Text
            </label>
            <textarea
              id="resume-textarea"
              rows={7}
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste student resume summary, skills, projects, and internship details..."
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F4F7FB]/70 p-3.5 text-xs leading-relaxed text-[#142B4D] outline-none focus:border-[#2563EB] focus:bg-white"
            />
          </div>

          <button
            type="submit"
            disabled={analyzing || !resumeText.trim()}
            className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#142B4D] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            <span>{analyzing ? 'Analyzing...' : 'Analyze Resume'}</span>
          </button>
        </form>

        <div className="rounded-2xl border border-slate-200/80 bg-[#F4F7FB]/80 p-5 lg:col-span-6">
          {analysis ? (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Readiness Score ({analysis.mode === 'gemini' ? 'Gemini AI' : 'Preview'})
                  </p>
                  <p className="font-display text-3xl font-extrabold text-[#142B4D]">
                    {analysis.readinessScore}%
                  </p>
                </div>
                <span className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-semibold text-[#2563EB] ring-1 ring-blue-200">
                  {analysis.recommendedRoles?.[0] || targetRole}
                </span>
              </div>

              {analysis.detectedSkills?.length > 0 && (
                <div>
                  <p className="text-xs font-semibold text-[#142B4D]">
                    Detected Skills
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {analysis.detectedSkills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-medium text-[#142B4D] ring-1 ring-slate-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold text-[#142B4D]">Strengths</p>
                <ul className="mt-1.5 space-y-1.5">
                  {analysis.strengths?.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-xs text-slate-600"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="text-xs font-semibold text-[#142B4D]">
                  Suggested Improvements
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {analysis.skillGaps?.map((gap) => (
                    <li
                      key={gap}
                      className="flex items-start gap-2 text-xs text-slate-600"
                    >
                      <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span>{gap}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="border-t border-slate-200/80 pt-3 text-[11px] text-slate-500">
                {analysis.summary}
              </p>
            </div>
          ) : (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center text-center">
              <Sparkles className="h-8 w-8 text-blue-300" />
              <p className="font-display mt-3 text-sm font-bold text-[#142B4D]">
                Ready for Resume Analysis
              </p>
              <p className="mt-1 max-w-xs text-xs text-slate-500">
                Paste resume content on the left or click &ldquo;Load Sample
                Resume&rdquo; to preview skill detection and readiness feedback.
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
