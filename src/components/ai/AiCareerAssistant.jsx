import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  Compass,
  FileText,
  GraduationCap,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { sendCareerChatMessage } from '../../services/geminiService'
import AiResumeAnalyzer from '../companies/AiResumeAnalyzer'

const FOCUS_MODES = [
  {
    id: 'career_guidance',
    label: 'Career Guidance',
    icon: Compass,
    studentPrompts: [
      'How should I structure my final-year placement preparation timeline?',
      'Should I target product-based or service-based roles first?',
    ],
    adminPrompts: [
      'How can our placement cell improve core-branch student readiness?',
      'Design a 4-week campus placement readiness bootcamp outline.',
    ],
  },
  {
    id: 'interview_prep',
    label: 'Interview Prep',
    icon: MessageSquare,
    studentPrompts: [
      'Give me top DSA and system design topics for software interviews.',
      'How do I answer behavioral STAR questions for HR rounds?',
    ],
    adminPrompts: [
      'What mock interview rubrics work best for campus technical panels?',
      'List top HR evaluation criteria recruiters test in freshers.',
    ],
  },
  {
    id: 'skill_gap',
    label: 'Skill Gap Analysis',
    icon: Target,
    studentPrompts: [
      'Analyze skill gaps for a Full-Stack Engineer role based on my profile.',
      'What SQL and cloud skills do consulting & tech companies look for?',
    ],
    adminPrompts: [
      'What common technical gaps hold back non-CS branches in coding tests?',
      'Suggest targeted upskilling tracks for students below 7.5 CGPA.',
    ],
  },
  {
    id: 'job_recommendations',
    label: 'Job Recommendations',
    icon: Briefcase,
    studentPrompts: [
      'Which tech and consulting job roles fit my current branch and skills?',
      'Compare SDE-I, Cloud Support, and Technology Analyst career paths.',
    ],
    adminPrompts: [
      'Which emerging job roles should we invite recruiters for this season?',
      'Suggest role positioning tips for multidisciplinary engineering grads.',
    ],
  },
  {
    id: 'resume_analysis',
    label: 'Resume Analyzer',
    icon: FileText,
    studentPrompts: [],
    adminPrompts: [],
  },
]

const ADMIN_INSIGHTS_MODE = {
  id: 'admin_insights',
  label: 'TPO Strategy',
  icon: GraduationCap,
  studentPrompts: [],
  adminPrompts: [
    'Draft a pre-placement talk checklist for visiting campus recruiters.',
    'How can we optimize shortlisting criteria without excluding strong talent?',
  ],
}

/**
 * Reusable PlaceMate AI Career & Placement Assistant powered by the `gemini-assistant`
 * Supabase Edge Function. Supports multi-turn conversation history, suggested prompts,
 * loading animation, real error handling, and embedded Resume Analyzer.
 */
export default function AiCareerAssistant({
  role = 'student',
  userContext = null,
  title = 'PlaceMate AI Career Assistant',
  subtitle = 'Get live Gemini AI guidance on resume readiness, interview prep, skill gaps, and job recommendations.',
}) {
  const isAdmin = role === 'admin'
  const availableModes = isAdmin
    ? [...FOCUS_MODES, ADMIN_INSIGHTS_MODE]
    : FOCUS_MODES

  const [activeMode, setActiveMode] = useState('career_guidance')
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [lastFailedPrompt, setLastFailedPrompt] = useState('')

  const chatEndRef = useRef(null)

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const currentModeObj =
    availableModes.find((m) => m.id === activeMode) || availableModes[0]

  const suggestedQuestions = isAdmin
    ? currentModeObj.adminPrompts
    : currentModeObj.studentPrompts

  const handleSendMessage = async (promptText) => {
    const trimmed = String(promptText ?? input).trim()
    if (!trimmed || loading) return

    setErrorMsg('')
    setLastFailedPrompt('')

    const userMsg = {
      id: `usr-${Date.now()}`,
      role: 'user',
      content: trimmed,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }

    const updatedHistory = [...messages, userMsg]
    setMessages(updatedHistory)
    setInput('')
    setLoading(true)

    const result = await sendCareerChatMessage({
      mode: activeMode,
      message: trimmed,
      history: updatedHistory.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      userContext,
    })

    setLoading(false)

    if (result.error) {
      setErrorMsg(result.error)
      setLastFailedPrompt(trimmed)
      return
    }

    const assistantMsg = {
      id: `ast-${Date.now()}`,
      role: 'assistant',
      content: result.reply,
      keyPoints: result.keyPoints,
      followUpQuestions: result.followUpQuestions,
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    }

    setMessages((prev) => [...prev, assistantMsg])
  }

  const handleRetry = () => {
    if (!lastFailedPrompt || loading) return
    // Remove the failed duplicate user bubble before retrying
    setMessages((prev) => prev.slice(0, -1))
    handleSendMessage(lastFailedPrompt)
  }

  return (
    <div className="space-y-5">
      {/* Header & Mode Selector */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-2xs sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-[#2563EB] ring-1 ring-blue-200/80">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Powered by Gemini AI · Edge Function</span>
            </div>
            <h2 className="font-display mt-2.5 text-xl font-bold tracking-tight text-[#0B1E3D] sm:text-2xl">
              {title}
            </h2>
            <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          </div>

          {activeMode !== 'resume_analysis' && messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([])
                setErrorMsg('')
                setLastFailedPrompt('')
              }}
              className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-rose-600"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Chat
            </button>
          )}
        </div>

        {/* Mode Pills */}
        <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {availableModes.map(({ id, label, icon: Icon }) => {
            const active = activeMode === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveMode(id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? 'bg-[#0B1E3D] text-white shadow-xs'
                    : 'bg-[#F4F7FB] text-slate-600 ring-1 ring-slate-200/80 hover:bg-blue-50 hover:text-[#2563EB]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Embedded Resume Analyzer Tab OR Chat Interface */}
      {activeMode === 'resume_analysis' ? (
        <AiResumeAnalyzer />
      ) : (
        <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-2xs">
          {/* Conversation History Area */}
          <div className="h-[420px] space-y-4 overflow-y-auto bg-[#F4F7FB]/50 p-4 sm:p-6">
            {messages.length === 0 && !loading && (
              <div className="flex h-full flex-col items-center justify-center text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-[#2563EB] ring-1 ring-blue-200">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h3 className="font-display mt-3 text-base font-bold text-[#0B1E3D]">
                  Start a {currentModeObj.label} Session
                </h3>
                <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
                  Ask any question below or pick a suggested prompt to get
                  tailored guidance from Gemini AI.
                </p>

                {suggestedQuestions.length > 0 && (
                  <div className="mt-5 flex max-w-xl flex-wrap justify-center gap-2">
                    {suggestedQuestions.map((q) => (
                      <button
                        key={q}
                        type="button"
                        onClick={() => handleSendMessage(q)}
                        className="rounded-xl border border-blue-200/80 bg-white px-3.5 py-2 text-left text-xs font-medium text-[#142B4D] shadow-2xs transition hover:border-[#2563EB] hover:bg-blue-50/50 hover:text-[#2563EB]"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.role === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-4 py-3.5 sm:max-w-[78%] ${
                    msg.role === 'user'
                      ? 'bg-[#2563EB] text-white shadow-sm shadow-blue-600/20'
                      : 'border border-slate-200/90 bg-white text-slate-800 shadow-2xs'
                  }`}
                >
                  {msg.role === 'assistant' && (
                    <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[#2563EB]">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>PlaceMate AI</span>
                      <span className="font-normal text-slate-400">
                        · {msg.timestamp}
                      </span>
                    </div>
                  )}

                  <p className="whitespace-pre-line text-xs leading-relaxed sm:text-sm">
                    {msg.content}
                  </p>

                  {msg.keyPoints?.length > 0 && (
                    <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5">
                      {msg.keyPoints.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2 text-xs text-slate-600"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {msg.followUpQuestions?.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-2.5">
                      {msg.followUpQuestions.map((fq) => (
                        <button
                          key={fq}
                          type="button"
                          onClick={() => handleSendMessage(fq)}
                          className="rounded-lg bg-[#F4F7FB] px-2.5 py-1 text-[11px] font-medium text-[#142B4D] ring-1 ring-slate-200 transition hover:bg-blue-50 hover:text-[#2563EB]"
                        >
                          {fq}
                        </button>
                      ))}
                    </div>
                  )}

                  {msg.role === 'user' && (
                    <p className="mt-1 text-right text-[10px] text-blue-100">
                      {msg.timestamp}
                    </p>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs">
                  <div className="flex items-center gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#2563EB]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#2563EB] [animation-delay:0.15s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-[#2563EB] [animation-delay:0.3s]" />
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    PlaceMate AI is thinking...
                  </span>
                </div>
              </div>
            )}

            <div ref={chatEndRef} />
          </div>

          {/* Error Banner (No Fake AI Fallback) */}
          {errorMsg && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800 sm:px-6">
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                <span>{errorMsg}</span>
              </div>
              {lastFailedPrompt && (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100"
                >
                  <RotateCcw className="h-3 w-3" />
                  Retry
                </button>
              )}
            </div>
          )}

          {/* Suggested Chips Bar when conversation already started */}
          {messages.length > 0 && suggestedQuestions.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 sm:px-6">
              <span className="text-[11px] font-semibold text-slate-400">
                Quick prompts:
              </span>
              {suggestedQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={loading}
                  onClick={() => handleSendMessage(q)}
                  className="truncate rounded-lg bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 ring-1 ring-slate-200 transition hover:border-blue-200 hover:text-[#2563EB] disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSendMessage()
            }}
            className="flex items-center gap-2.5 border-t border-slate-200/80 bg-white p-3 sm:px-5 sm:py-3.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              placeholder={`Ask about ${currentModeObj.label.toLowerCase()}...`}
              aria-label="Message PlaceMate AI Assistant"
              className="h-10 flex-1 rounded-xl border border-slate-200 bg-[#F4F7FB]/80 px-4 text-sm text-[#0B1E3D] placeholder-slate-400 outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-blue-500/15 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[#2563EB] px-4 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#0B1E3D] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
