/**
 * Renders crisp inline vector/monogram logos for supported companies
 * so cards never depend on external image URLs.
 */
export default function CompanyLogo({ company, size = 'md' }) {
  const sizeClasses =
    size === 'lg'
      ? 'h-14 w-14 rounded-2xl text-lg'
      : 'h-12 w-12 rounded-xl text-sm'

  const renderBrandMark = () => {
    switch (company.slug) {
      case 'microsoft':
        return (
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <rect x="2" y="2" width="9" height="9" rx="1.5" fill="#F25022" />
            <rect x="13" y="2" width="9" height="9" rx="1.5" fill="#7FBA00" />
            <rect x="2" y="13" width="9" height="9" rx="1.5" fill="#00A4EF" />
            <rect x="13" y="13" width="9" height="9" rx="1.5" fill="#FFB900" />
          </svg>
        )
      case 'google':
        return (
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M21.6 12.23c0-.7-.06-1.37-.18-2.02H12v3.83h5.38a4.6 4.6 0 0 1-2 3.02v2.5h3.23c1.89-1.74 2.99-4.3 2.99-7.33z"
            />
            <path
              fill="#34A853"
              d="M12 22c2.7 0 4.96-.9 6.61-2.44l-3.23-2.5c-.9.6-2.04.96-3.38.96-2.6 0-4.8-1.76-5.59-4.12H3.07v2.58A9.99 9.99 0 0 0 12 22z"
            />
            <path
              fill="#FBBC05"
              d="M6.41 13.9a5.99 5.99 0 0 1 0-3.8V7.52H3.07a10.01 10.01 0 0 0 0 8.96l3.34-2.58z"
            />
            <path
              fill="#EA4335"
              d="M12 5.98c1.47 0 2.79.5 3.83 1.5l2.87-2.87C16.95 2.99 14.7 2 12 2 8.09 2 4.71 4.24 3.07 7.52l3.34 2.58C7.2 7.74 9.4 5.98 12 5.98z"
            />
          </svg>
        )
      case 'adobe':
        return (
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <path
              fill="#E11D48"
              d="M14.5 3H21v18L14.5 3zM9.5 3H3v18L9.5 3zM12 9.6L16.2 21h-2.9l-1.3-3.5H9.1L12 9.6z"
            />
          </svg>
        )
      case 'amazon':
        return (
          <svg viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true">
            <text
              x="12"
              y="14"
              textAnchor="middle"
              fontSize="13"
              fontWeight="800"
              fill="#142B4D"
              fontFamily="sans-serif"
            >
              a
            </text>
            <path
              d="M5.5 16.5c3.8 2.6 9.2 2.6 13 0"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <path
              d="M17.2 15.6l1.7.8-.6 1.8"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )
      default:
        return (
          <span className="font-display font-extrabold tracking-tight">
            {company.brand.initials}
          </span>
        )
    }
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center ring-1 ${sizeClasses} ${company.brand.bg} ${company.brand.text} ${company.brand.ring}`}
      aria-hidden="true"
    >
      {renderBrandMark()}
    </div>
  )
}
