import {
  ArrowLeft,
  Bookmark,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Code2,
  ExternalLink,
  Info,
  Layers,
  MessageSquare,
} from 'lucide-react'
import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import CompanyLogo from '../components/companies/CompanyLogo'
import Footer from '../components/landing/Footer'
import Navbar from '../components/landing/Navbar'
import { COMPANIES_DATA } from '../data/companiesData'
import { COMPANY_PACKAGE_DEMO } from '../data/mockWorkspaceData'
import { useBookmarkedCompanies } from '../hooks/useBookmarkedCompanies'

export default function CompanyProfilePage() {
  const { slug } = useParams()
  const { isBookmarked, toggleBookmark, bookmarkError } =
    useBookmarkedCompanies()

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [slug])

  const company = COMPANIES_DATA.find((item) => item.slug === slug)

  if (!company) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F4F7FB] text-slate-900">
        <Navbar />
        <main className="mx-auto flex w-full max-w-4xl flex-1 items-center justify-center px-4 py-16">
          <div className="w-full rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <h1 className="font-display text-2xl font-bold text-[#142B4D]">
              Company Profile Not Found
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              The requested company profile does not exist in the PlaceMate AI
              explorer directory.
            </p>
            <Link
              to="/companies"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#142B4D]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Companies Explorer
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    )
  }

  const saved = isBookmarked(company.slug)
  const isProduct = company.companyType === 'Product-based'

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FB] text-slate-900">
      <Navbar />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          {/* Back Breadcrumb */}
          <div>
            <Link
              to="/companies"
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 transition hover:text-[#2563EB]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Companies Explorer
            </Link>
          </div>

          {bookmarkError && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
              {bookmarkError}
            </div>
          )}

          {/* Company Header Card */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs sm:p-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
              <div className="flex items-start gap-4 sm:items-center">
                <CompanyLogo company={company} size="lg" />
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="font-display text-2xl font-extrabold tracking-tight text-[#142B4D] sm:text-3xl">
                      {company.name}
                    </h1>
                    <span
                      className={`rounded-full px-3 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                        isProduct
                          ? 'bg-blue-50 text-[#2563EB] ring-blue-200'
                          : 'bg-slate-100 text-[#142B4D] ring-slate-200'
                      }`}
                    >
                      {company.companyType}
                    </span>
                    {COMPANY_PACKAGE_DEMO[company.slug] && (
                      <span className="rounded-full bg-[#0B1E3D] px-3 py-0.5 text-xs font-semibold text-white">
                        Demo Package: {COMPANY_PACKAGE_DEMO[company.slug]}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#2563EB]">
                    {company.industry}
                  </p>
                  <p className="mt-2 max-w-2xl text-sm text-slate-600">
                    {company.shortDescription}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => toggleBookmark(company.slug)}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-semibold transition ${
                    saved
                      ? 'border-blue-200 bg-blue-50 text-[#2563EB]'
                      : 'border-slate-200 bg-white text-[#142B4D] hover:border-blue-200 hover:bg-blue-50/40'
                  }`}
                >
                  <Bookmark
                    className={`h-4 w-4 ${saved ? 'fill-current' : ''}`}
                  />
                  <span>{saved ? 'Saved' : 'Save Company'}</span>
                </button>

                <a
                  href={company.careersUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-blue-600/20 transition hover:bg-[#142B4D]"
                >
                  <span>Official Careers Website</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            {/* Disclaimer Banner */}
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-blue-200/80 bg-blue-50/60 px-4 py-3 text-xs leading-relaxed text-[#142B4D]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
              <p>
                <strong>Illustrative Preparation Guide:</strong> The roles,
                rounds, and preparation topics below reflect general campus
                placement patterns and are not verified live openings or
                official compensation figures. Always verify current roles on
                the official careers portal linked above.
              </p>
            </div>
          </section>

          {/* Main Details Grid */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left Primary Content */}
            <div className="space-y-6 lg:col-span-8">
              {/* Company Overview */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <BookOpen className="h-5 w-5 text-[#2563EB]" />
                  <h2 className="font-display text-lg font-bold text-[#142B4D]">
                    Company Overview
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {company.overview}
                </p>
              </section>

              {/* Common Interview Rounds */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <Layers className="h-5 w-5 text-[#2563EB]" />
                  <h2 className="font-display text-lg font-bold text-[#142B4D]">
                    Common Interview Rounds
                  </h2>
                </div>
                <div className="mt-4 space-y-3.5">
                  {company.interviewRounds.map((round, index) => (
                    <div
                      key={round.stage}
                      className="flex items-start gap-3.5 rounded-xl border border-slate-200/80 bg-[#F4F7FB]/70 p-4"
                    >
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#142B4D] font-display text-xs font-bold text-white">
                        0{index + 1}
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-[#142B4D]">
                          {round.stage}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">
                          {round.detail}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Technical & HR Interview Preparation */}
              <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
                  <div className="flex items-center gap-2.5">
                    <Code2 className="h-5 w-5 text-[#2563EB]" />
                    <h2 className="font-display text-base font-bold text-[#142B4D]">
                      Technical Preparation
                    </h2>
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {company.preparation.technical.map((tip) => (
                      <li
                        key={tip}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
                  <div className="flex items-center gap-2.5">
                    <MessageSquare className="h-5 w-5 text-[#2563EB]" />
                    <h2 className="font-display text-base font-bold text-[#142B4D]">
                      HR Interview Preparation
                    </h2>
                  </div>
                  <ul className="mt-4 space-y-2.5">
                    {company.preparation.hr.map((tip) => (
                      <li
                        key={tip}
                        className="flex items-start gap-2.5 text-xs leading-relaxed text-slate-600"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        <span>{tip}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>
            </div>

            {/* Right Sidebar Details */}
            <aside className="space-y-6 lg:col-span-4">
              {/* Popular Fresher Job Roles */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <Briefcase className="h-5 w-5 text-[#2563EB]" />
                  <h2 className="font-display text-base font-bold text-[#142B4D]">
                    Popular Fresher Job Roles
                  </h2>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">
                  Illustrative university graduate role titles
                </p>
                <ul className="mt-4 space-y-2">
                  {company.popularRoles.map((role) => (
                    <li
                      key={role}
                      className="rounded-xl border border-slate-200/70 bg-[#F4F7FB]/80 px-3.5 py-2.5 text-xs font-semibold text-[#142B4D]"
                    >
                      {role}
                    </li>
                  ))}
                </ul>
              </section>

              {/* Required Technical Skills */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <Code2 className="h-5 w-5 text-[#2563EB]" />
                  <h2 className="font-display text-base font-bold text-[#142B4D]">
                    Required Technical Skills
                  </h2>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {company.requiredSkills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-medium text-[#142B4D] ring-1 ring-blue-200/80"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </section>

              {/* Eligibility Criteria */}
              <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-2xs">
                <div className="flex items-center gap-2.5">
                  <ClipboardCheck className="h-5 w-5 text-[#2563EB]" />
                  <h2 className="font-display text-base font-bold text-[#142B4D]">
                    Eligibility Criteria
                  </h2>
                </div>
                <p className="mt-3 text-xs leading-relaxed text-slate-600">
                  {company.eligibilityNote}
                </p>
                <div className="mt-4 border-t border-slate-100 pt-3">
                  <a
                    href={company.careersUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2563EB] hover:underline"
                  >
                    <span>Verify on Official Careers Site</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </section>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  )
}
