import {
  BellRing,
  CheckCircle2,
  Database,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import IllustrativeBanner from '../components/common/IllustrativeBanner'
import { DEFAULT_SETTINGS } from '../data/mockWorkspaceData'
import {
  getDemoSettings,
  resetAllDemoData,
  saveDemoSettings,
} from '../services/placementService'

const TEMPLATE_LABELS = {
  newDrive: 'New Drive Announcement',
  shortlistUpdate: 'Shortlist Update',
  interviewSchedule: 'Interview Schedule Reminder',
}

export default function SettingsPage() {
  const [settings, setSettings] = useState(() => getDemoSettings())
  const [activeTemplateKey, setActiveTemplateKey] = useState('newDrive')
  const [saveMessage, setSaveMessage] = useState('')

  const handleSaveSettings = (e) => {
    e.preventDefault()
    saveDemoSettings(settings)
    setSaveMessage(
      'Placement cell settings and notification templates saved in browser localStorage.'
    )
  }

  const handleReset = () => {
    resetAllDemoData()
    setSettings(DEFAULT_SETTINGS)
    setSaveMessage(
      'All demonstration records (students, drives, applications, bookmarks, and settings) have been restored to defaults.'
    )
  }

  const previewTemplateText = settings.templates[activeTemplateKey]
    .replaceAll('{{student_name}}', 'Ananya Verma')
    .replaceAll('{{company_name}}', 'Microsoft')
    .replaceAll('{{role}}', 'Software Engineer')
    .replaceAll('{{round_name}}', 'Technical Round 2')
    .replaceAll('{{drive_date}}', 'Dec 04, 2026')

  return (
    <form
      onSubmit={handleSaveSettings}
      className="animate-fade-slide-up space-y-6"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B1E3D]">
            Platform Settings &amp; Demo Controls
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Configure placement policy defaults, manage notification templates,
            and reset demonstration records anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset All Demo Data
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#0B1E3D]"
          >
            <Save className="h-3.5 w-3.5" />
            Save Settings
          </button>
        </div>
      </div>

      <IllustrativeBanner
        title="Browser Demonstration Persistence"
        description="All settings, students, placement drives, applications, and saved companies persist locally in browser localStorage with zero external configuration."
      />

      {saveMessage && (
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{saveMessage}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Placement Policy Defaults */}
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs lg:col-span-6">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#2563EB]" />
            <h2 className="font-display text-base font-bold text-[#0B1E3D]">
              Placement Policy Defaults
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Institutional baseline rules applied as defaults when drafting new
            placement drives.
          </p>

          <div className="mt-5 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Academic Cycle
                </label>
                <input
                  type="text"
                  value={settings.policy.batchLabel}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      policy: {
                        ...settings.policy,
                        batchLabel: e.target.value,
                      },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Default Min CGPA
                </label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  step="0.1"
                  value={settings.policy.minCgpa}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      policy: { ...settings.policy, minCgpa: e.target.value },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#2563EB]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Max Active Backlogs
                </label>
                <select
                  value={settings.policy.maxActiveBacklogs}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      policy: {
                        ...settings.policy,
                        maxActiveBacklogs: e.target.value,
                      },
                    })
                  }
                  className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#2563EB]"
                >
                  <option value="0">0 Backlogs</option>
                  <option value="1">Up to 1 Backlog</option>
                  <option value="2">Up to 2 Backlogs</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-100 pt-4">
              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-[#F4F7FB]/70 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-[#0B1E3D]">
                    Allow Dream / Multiple Offer Upgrades
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Permit placed students to apply for higher-tier drives
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.policy.allowMultipleOffers}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      policy: {
                        ...settings.policy,
                        allowMultipleOffers: e.target.checked,
                      },
                    })
                  }
                  className="h-4 w-4 accent-[#2563EB]"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200/80 bg-[#F4F7FB]/70 px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-[#0B1E3D]">
                    Require TPO Resume Verification
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Verify student academic records before drive registration
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={settings.policy.requireResumeApproval}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      policy: {
                        ...settings.policy,
                        requireResumeApproval: e.target.checked,
                      },
                    })
                  }
                  className="h-4 w-4 accent-[#2563EB]"
                />
              </label>
            </div>
          </div>
        </section>

        {/* Demo Storage & Smart Tools */}
        <section className="space-y-6 lg:col-span-6">
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Database className="h-5 w-5 text-[#2563EB]" />
                <h2 className="font-display text-base font-bold text-[#0B1E3D]">
                  Local Demonstration Storage
                </h2>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                Active (localStorage)
              </span>
            </div>

            <p className="mt-3 text-xs leading-relaxed text-slate-600">
              PlaceMate AI runs 100% client-side for seamless college
              demonstrations. Students, drives, applications, bookmarks, and
              policies are persisted directly in browser storage.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-5 w-5 text-[#2563EB]" />
                <h2 className="font-display text-base font-bold text-[#0B1E3D]">
                  Built-in Smart Assistant Modules
                </h2>
              </div>
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#2563EB]">
                Offline Demo Engine
              </span>
            </div>

            <div className="mt-4 space-y-2.5">
              {[
                {
                  key: 'enableMatcherPreview',
                  label: 'AI Company Matching',
                  desc: 'Skill, branch, and CGPA compatibility scoring on Companies Explorer',
                },
                {
                  key: 'enableResumeInsightsPreview',
                  label: 'AI Resume Readiness Analyzer',
                  desc: 'Local keyword and project skill-gap evaluation without APIs',
                },
                {
                  key: 'enableEligibilitySummaries',
                  label: 'Automated Eligibility Checks',
                  desc: 'Instant student-to-drive cutoff validation across portals',
                },
              ].map(({ key, label, desc }) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border border-slate-200/70 bg-[#F4F7FB]/60 px-3.5 py-2.5"
                >
                  <div>
                    <p className="text-xs font-semibold text-[#0B1E3D]">
                      {label}
                    </p>
                    <p className="text-[11px] text-slate-500">{desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.aiAssistant[key]}
                    onChange={(e) =>
                      setSettings({
                        ...settings,
                        aiAssistant: {
                          ...settings.aiAssistant,
                          [key]: e.target.checked,
                        },
                      })
                    }
                    className="h-4 w-4 accent-[#2563EB]"
                  />
                </label>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Notification Templates */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <BellRing className="h-5 w-5 text-[#2563EB]" />
            <div>
              <h2 className="font-display text-base font-bold text-[#0B1E3D]">
                Notification Templates
              </h2>
              <p className="text-xs text-slate-500">
                Customize message drafts with tokens like{' '}
                <code>{'{{student_name}}'}</code>,{' '}
                <code>{'{{company_name}}'}</code>, and{' '}
                <code>{'{{drive_date}}'}</code>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {Object.entries(TEMPLATE_LABELS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTemplateKey(key)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTemplateKey === key
                    ? 'bg-[#0B1E3D] text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Template Draft ({TEMPLATE_LABELS[activeTemplateKey]})
            </label>
            <textarea
              rows={4}
              value={settings.templates[activeTemplateKey]}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  templates: {
                    ...settings.templates,
                    [activeTemplateKey]: e.target.value,
                  },
                })
              }
              className="mt-1.5 w-full rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-xs leading-relaxed text-slate-800 outline-none focus:border-[#2563EB] focus:bg-white"
            />
          </div>

          <div className="rounded-xl border border-blue-100 bg-[#F4F7FB] p-4">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#2563EB]">
              Rendered Sample Preview
            </p>
            <p className="mt-2 text-xs leading-relaxed text-[#0B1E3D]">
              {previewTemplateText}
            </p>
          </div>
        </div>
      </section>
    </form>
  )
}
