import { ArrowRight, Bookmark } from 'lucide-react'
import { Link } from 'react-router-dom'
import { COMPANY_PACKAGE_DEMO } from '../../data/mockWorkspaceData'
import CompanyLogo from './CompanyLogo'

/**
 * Reusable card for the Companies Explorer grid.
 */
export default function CompanyCard({
  company,
  bookmarked,
  onToggleBookmark,
}) {
  const isProduct = company.companyType === 'Product-based'

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-[#142B4D]/6">
      {/* Top Row: Logo + Bookmark */}
      <div className="flex items-start justify-between gap-3">
        <CompanyLogo company={company} />

        <div className="flex items-center gap-2">
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
              isProduct
                ? 'bg-blue-50 text-[#2563EB] ring-blue-200'
                : 'bg-slate-100 text-[#142B4D] ring-slate-200'
            }`}
          >
            {company.companyType}
          </span>

          <button
            type="button"
            onClick={() => onToggleBookmark(company.slug)}
            aria-label={
              bookmarked
                ? `Remove ${company.name} from saved companies`
                : `Save ${company.name}`
            }
            aria-pressed={bookmarked}
            title={
              bookmarked ? 'Saved to your list' : 'Bookmark / Save company'
            }
            className={`flex h-8 w-8 items-center justify-center rounded-lg border transition-colors ${
              bookmarked
                ? 'border-blue-200 bg-blue-50 text-[#2563EB]'
                : 'border-slate-200 bg-white text-slate-400 hover:border-blue-200 hover:text-[#2563EB]'
            }`}
          >
            <Bookmark
              className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`}
            />
          </button>
        </div>
      </div>

      {/* Company Name, Industry & Demo Package */}
      <div className="mt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-display text-lg font-bold tracking-tight text-[#142B4D]">
            {company.name}
          </h3>
          {COMPANY_PACKAGE_DEMO[company.slug] && (
            <span className="rounded-md bg-[#F4F7FB] px-2 py-0.5 text-[11px] font-bold text-[#0B1E3D] ring-1 ring-slate-200/80">
              {COMPANY_PACKAGE_DEMO[company.slug]}
            </span>
          )}
        </div>
        <p className="mt-0.5 text-xs font-medium text-[#2563EB]">
          {company.industry}
        </p>
      </div>

      {/* Short Description */}
      <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
        {company.shortDescription}
      </p>

      {/* Action Footer */}
      <div className="mt-5 border-t border-slate-100 pt-4">
        <Link
          to={`/companies/${company.slug}`}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#F4F7FB] px-4 py-2.5 text-xs font-semibold text-[#142B4D] ring-1 ring-slate-200/80 transition-all duration-150 group-hover:bg-[#2563EB] group-hover:text-white group-hover:ring-[#2563EB]"
        >
          <span>Explore Details</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
        </Link>
      </div>
    </article>
  )
}
