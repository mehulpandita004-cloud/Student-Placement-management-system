import {
  BarChart3,
  Compass,
  Database,
  Target,
  Workflow,
} from 'lucide-react'
import AboutIllustration from './AboutIllustration'

const KEY_BENEFITS = [
  {
    label: 'Centralized Student Management',
    icon: Database,
  },
  {
    label: 'Automated Placement Workflows',
    icon: Workflow,
  },
  {
    label: 'Data-Driven Recruitment Insights',
    icon: BarChart3,
  },
]

const MISSION_VISION = [
  {
    label: 'OUR MISSION',
    description:
      'To simplify campus recruitment through intelligent automation and create better opportunities for every student.',
    icon: Target,
  },
  {
    label: 'OUR VISION',
    description:
      'To build a smarter placement ecosystem where students, institutions and recruiters connect seamlessly.',
    icon: Compass,
  },
]

/**
 * Reusable About section for the PlaceMate AI public landing page.
 * Features a two-column overview, illustrative platform snapshot, and Mission & Vision cards.
 */
export default function AboutSection() {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-16 border-t border-slate-200/70 bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
            About PlaceMate AI
          </p>
          <h2
            id="about-heading"
            className="font-display mt-2.5 text-2xl font-bold tracking-tight text-[#142B4D] sm:text-4xl"
          >
            Transforming Campus Placements with Intelligence
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            PlaceMate AI is designed to simplify campus recruitment by bringing
            students, placement officers and recruiters together on one
            intelligent platform.
          </p>
        </div>

        {/* Two-Column About Content */}
        <div className="mt-12 grid grid-cols-1 items-center gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12">
          {/* Left Side: Narrative & Key Benefits */}
          <div className="animate-fade-slide-up lg:col-span-6">
            <h3 className="font-display text-xl font-bold tracking-tight text-[#142B4D] sm:text-2xl">
              Making Campus Recruitment Smarter and Simpler
            </h3>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              Our mission is to make campus placements more transparent,
              organized and accessible. PlaceMate AI helps institutions manage
              student information, automate eligibility checks, coordinate
              recruitment drives and monitor placement outcomes.
            </p>

            <ul className="mt-7 space-y-3.5">
              {KEY_BENEFITS.map(({ label, icon: Icon }) => (
                <li
                  key={label}
                  className="group flex items-center gap-3.5 rounded-xl border border-slate-200/80 bg-gradient-to-r from-[#F4F7FB]/80 to-white px-4 py-3 transition-all duration-200 hover:border-blue-200 hover:shadow-xs"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#2563EB] ring-1 ring-blue-100 transition-colors duration-200 group-hover:bg-[#2563EB] group-hover:text-white">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <span className="text-sm font-semibold text-[#142B4D]">
                    {label}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          {/* Right Side: Visual Illustration */}
          <div className="animate-fade-slide-up lg:col-span-6">
            <AboutIllustration />
          </div>
        </div>

        {/* Mission & Vision Cards */}
        <div className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:mt-16">
          {MISSION_VISION.map(({ label, description, icon: Icon }) => (
            <article
              key={label}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white via-white to-blue-50/50 p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-[#142B4D]/6 sm:p-8"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] ring-1 ring-blue-100 transition-all duration-200 group-hover:bg-[#2563EB] group-hover:text-white group-hover:ring-[#2563EB]">
                  <Icon className="h-5 w-5" />
                </div>
                <p className="font-display text-xs font-bold uppercase tracking-widest text-[#2563EB]">
                  {label}
                </p>
              </div>
              <p className="mt-4 text-base leading-relaxed text-slate-700">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
