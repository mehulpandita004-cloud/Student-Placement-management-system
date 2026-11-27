import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Cpu,
  Layers,
  Sparkles,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import HeroDashboardPreview from './HeroDashboardPreview'

const TRUST_INDICATORS = [
  { label: 'Smart Recruitment', icon: Layers },
  { label: 'AI-Powered Matching', icon: Cpu },
  { label: 'Seamless Placement Tracking', icon: CheckCircle2 },
]

/**
 * Public landing page Hero Section for PlaceMate AI.
 * Displays value proposition, primary CTAs, trust indicators, and SaaS dashboard preview.
 */
export default function HeroSection({ getStartedTo = null }) {
  const scrollToSection = (sectionId) => {
    const target = document.getElementById(sectionId)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  const handleExploreClick = () => {
    const featuresEl = document.getElementById('features')
    if (featuresEl) {
      featuresEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    scrollToSection('hero-preview')
  }

  const ctaPrimaryClasses =
    'inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-blue-600/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#142B4D] hover:shadow-lg sm:w-auto'

  return (
    <section
      id="home"
      className="relative overflow-hidden bg-gradient-to-b from-[#F4F7FB] via-white/60 to-[#F4F7FB] scroll-mt-16"
    >
      {/* Decorative Corporate Blue & Navy Background Shapes */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 -left-24 h-80 w-80 rounded-full bg-[#2563EB]/10 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-16 -right-24 h-96 w-96 rounded-full bg-[#142B4D]/8 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent"
      />

      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
          {/* Left Column: Copy, CTAs & Trust Indicators */}
          <div className="animate-fade-slide-up lg:col-span-6">
            {/* Announcement Badge */}
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200/90 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#142B4D] shadow-2xs">
              <Sparkles className="h-3.5 w-3.5 text-[#2563EB]" />
              <span>AI-Powered Campus Placement Platform</span>
            </div>

            {/* Main Heading */}
            <h1 className="font-display mt-5 text-3xl font-extrabold tracking-tight text-[#142B4D] sm:text-5xl sm:leading-[1.12]">
              Your <span className="text-[#2563EB]">Career Journey</span> Starts
              Here.
            </h1>

            {/* Description */}
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Empowering students, connecting recruiters, and simplifying campus
              placements through intelligent automation and AI-powered insights.
            </p>

            {/* Primary & Secondary CTAs */}
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              {getStartedTo ? (
                <Link to={getStartedTo} className={ctaPrimaryClasses}>
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleExploreClick}
                  className={ctaPrimaryClasses}
                >
                  <span>Get Started</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={handleExploreClick}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-[#142B4D] shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:bg-blue-50/50 hover:text-[#2563EB] sm:w-auto"
              >
                <Compass className="h-4 w-4 text-[#2563EB]" />
                <span>Explore Platform</span>
              </button>
            </div>

            {/* Compact Trust Indicators */}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-slate-200/80 pt-6">
              {TRUST_INDICATORS.map(({ label, icon: Icon }) => (
                <div
                  key={label}
                  className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 sm:text-sm"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB]">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Column: Floating SaaS Dashboard Preview */}
          <div className="animate-fade-slide-up lg:col-span-6">
            <HeroDashboardPreview />
          </div>
        </div>
      </div>
    </section>
  )
}
