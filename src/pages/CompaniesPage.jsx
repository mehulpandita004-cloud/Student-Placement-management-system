import {
  Bookmark,
  Building2,
  FileText,
  Info,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import AiCompanyMatcher from '../components/companies/AiCompanyMatcher'
import AiResumeAnalyzer from '../components/companies/AiResumeAnalyzer'
import CompanyCard from '../components/companies/CompanyCard'
import Footer from '../components/landing/Footer'
import Navbar from '../components/landing/Navbar'
import { COMPANIES_DATA, COMPANY_TYPES } from '../data/companiesData'
import { useBookmarkedCompanies } from '../hooks/useBookmarkedCompanies'

export default function CompaniesPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedIndustry, setSelectedIndustry] = useState('All')
  const [selectedType, setSelectedType] = useState('All')
  const [savedOnly, setSavedOnly] = useState(false)
  const [activeAiTool, setActiveAiTool] = useState(null)

  const { savedSlugs, toggleBookmark, isBookmarked, bookmarkError, storageMode } =
    useBookmarkedCompanies()

  const industryOptions = useMemo(() => {
    const unique = Array.from(
      new Set(COMPANIES_DATA.map((company) => company.industry))
    ).sort()
    return ['All', ...unique]
  }, [])

  const filteredCompanies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return COMPANIES_DATA.filter((company) => {
      const matchesSearch =
        !q ||
        company.name.toLowerCase().includes(q) ||
        company.industry.toLowerCase().includes(q) ||
        company.shortDescription.toLowerCase().includes(q)

      const matchesIndustry =
        selectedIndustry === 'All' || company.industry === selectedIndustry

      const matchesType =
        selectedType === 'All' || company.companyType === selectedType

      const matchesSaved = !savedOnly || isBookmarked(company.slug)

      return matchesSearch && matchesIndustry && matchesType && matchesSaved
    })
  }, [searchQuery, selectedIndustry, selectedType, savedOnly, isBookmarked])

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedIndustry !== 'All' ||
    selectedType !== 'All' ||
    savedOnly

  const resetFilters = () => {
    setSearchQuery('')
    setSelectedIndustry('All')
    setSelectedType('All')
    setSavedOnly(false)
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F4F7FB] text-slate-900">
      <Navbar />

      <main className="flex-1">
        {/* Page Header */}
        <section className="border-b border-slate-200/80 bg-gradient-to-b from-white to-[#F4F7FB]">
          <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50/80 px-3.5 py-1 text-xs font-semibold text-[#142B4D]">
                  <Building2 className="h-3.5 w-3.5 text-[#2563EB]" />
                  <span>Companies Explorer</span>
                </div>
                <h1 className="font-display mt-3.5 text-3xl font-extrabold tracking-tight text-[#142B4D] sm:text-4xl">
                  Explore Campus Recruiters &amp; Prep Guides
                </h1>
                <p className="mt-3 text-base leading-relaxed text-slate-600">
                  Browse leading technology and consulting companies, review
                  typical fresher hiring patterns, and match your academic
                  profile with suitable opportunities.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setActiveAiTool((prev) =>
                      prev === 'matcher' ? null : 'matcher'
                    )
                  }
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-150 ${
                    activeAiTool === 'matcher'
                      ? 'bg-[#142B4D] text-white shadow-sm'
                      : 'bg-[#2563EB] text-white shadow-sm shadow-blue-600/20 hover:bg-[#1D4ED8]'
                  }`}
                >
                  <Sparkles className="h-4 w-4" />
                  <span>
                    {activeAiTool === 'matcher'
                      ? 'Hide AI Matcher'
                      : 'AI Company Matcher'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    setActiveAiTool((prev) =>
                      prev === 'resume' ? null : 'resume'
                    )
                  }
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-all duration-150 ${
                    activeAiTool === 'resume'
                      ? 'border-[#142B4D] bg-[#142B4D] text-white shadow-sm'
                      : 'border-slate-200 bg-white text-[#142B4D] hover:border-blue-200 hover:bg-blue-50/50'
                  }`}
                >
                  <FileText className="h-4 w-4 text-[#2563EB]" />
                  <span>
                    {activeAiTool === 'resume'
                      ? 'Hide Resume Analyzer'
                      : 'AI Resume Analyzer'}
                  </span>
                </button>
              </div>
            </div>

            {/* Sample Reference Disclaimer */}
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-blue-200/80 bg-blue-50/60 px-4 py-3 text-xs leading-relaxed text-[#142B4D]">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
              <p>
                <strong>Illustrative Reference Data:</strong> Company profiles,
                typical fresher roles, and preparation guides shown here are
                general placement resources—not verified live vacancies, salary
                packages, or active drive cutoffs. Always check each
                company&apos;s official careers website or your Placement Cell
                for active openings.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          {bookmarkError && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-800">
              {bookmarkError}
            </div>
          )}

          {/* AI Tools: Company Matcher & Resume Analyzer */}
          {activeAiTool === 'matcher' && (
            <AiCompanyMatcher companies={COMPANIES_DATA} />
          )}
          {activeAiTool === 'resume' && <AiResumeAnalyzer />}

          {/* Search & Filters Toolbar */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-2xs sm:p-5">
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-12 md:items-center">
              {/* Search Input */}
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by company name or industry..."
                  aria-label="Search companies"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#F4F7FB]/70 pr-9 pl-10 text-sm text-[#142B4D] placeholder-slate-400 outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-blue-500/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              {/* Industry Filter */}
              <div className="md:col-span-4">
                <select
                  value={selectedIndustry}
                  onChange={(e) => setSelectedIndustry(e.target.value)}
                  aria-label="Filter by industry"
                  className="h-10 w-full rounded-xl border border-slate-200 bg-[#F4F7FB]/70 px-3.5 text-sm font-medium text-[#142B4D] outline-none transition focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-blue-500/15"
                >
                  {industryOptions.map((industry) => (
                    <option key={industry} value={industry}>
                      {industry === 'All' ? 'All Industries' : industry}
                    </option>
                  ))}
                </select>
              </div>

              {/* Saved Filter */}
              <div className="flex items-center justify-end md:col-span-3">
                <button
                  type="button"
                  onClick={() => setSavedOnly((prev) => !prev)}
                  className={`inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border px-3.5 text-xs font-semibold transition ${
                    savedOnly
                      ? 'border-[#2563EB] bg-blue-50 text-[#2563EB]'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-[#142B4D]'
                  }`}
                >
                  <Bookmark
                    className={`h-3.5 w-3.5 ${savedOnly ? 'fill-current' : ''}`}
                  />
                  <span>Saved ({savedSlugs.length})</span>
                </button>
              </div>
            </div>

            {/* Company Type Filter Pills & Status Row */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-500">
                  Type:
                </span>
                {COMPANY_TYPES.map((type) => {
                  const active = selectedType === type
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setSelectedType(type)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'bg-[#142B4D] text-white'
                          : 'bg-[#F4F7FB] text-slate-600 hover:bg-slate-200/70 hover:text-[#142B4D]'
                      }`}
                    >
                      {type}
                    </button>
                  )
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                <span>
                  Showing{' '}
                  <strong className="text-[#142B4D]">
                    {filteredCompanies.length}
                  </strong>{' '}
                  of {COMPANIES_DATA.length} companies
                </span>
                <span className="hidden text-slate-300 sm:inline">•</span>
                <span className="text-[11px] text-slate-400">
                  {storageMode === 'supabase'
                    ? 'Bookmarks synced'
                    : 'Bookmarks saved locally in browser'}
                </span>
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" />
                    Reset
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Companies Grid */}
          {filteredCompanies.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredCompanies.map((company) => (
                <CompanyCard
                  key={company.slug}
                  company={company}
                  bookmarked={isBookmarked(company.slug)}
                  onToggleBookmark={toggleBookmark}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <Building2 className="mx-auto h-10 w-10 text-slate-300" />
              <h2 className="font-display mt-3 text-lg font-bold text-[#142B4D]">
                No matching companies found
              </h2>
              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                Try adjusting your search keywords, industry selection, or type
                filters to view more companies.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#142B4D]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset All Filters
              </button>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  )
}
