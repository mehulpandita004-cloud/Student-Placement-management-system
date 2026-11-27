import { BrainCircuit, GraduationCap, Search, UserPlus } from 'lucide-react'

const STEPS = [
  {
    number: '01',
    title: 'Student Registration',
    description:
      'Students register on the platform and complete their profiles with academic details, skills, achievements and resumes.',
    icon: UserPlus,
  },
  {
    number: '02',
    title: 'Explore Opportunities',
    description:
      'Discover available companies, job openings and placement drives that match your career interests.',
    icon: Search,
  },
  {
    number: '03',
    title: 'Automated Eligibility',
    description:
      'Our intelligent system checks CGPA, academic branch, backlogs and company requirements to identify eligible students.',
    icon: BrainCircuit,
  },
  {
    number: '04',
    title: 'Selection & Placement',
    description:
      'Track applications, interview schedules, shortlisting updates and final placement results from one dashboard.',
    icon: GraduationCap,
  },
]

/**
 * Reusable "How It Works" process section for the PlaceMate AI landing page.
 * Displays a 4-step workflow with desktop connectors, 2-column tablet grid, and mobile vertical timeline.
 */
export default function HowItWorks({ steps = STEPS }) {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="scroll-mt-16 border-t border-slate-200/70 bg-[#F4F7FB] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
            Simple Process
          </p>
          <h2
            id="how-it-works-heading"
            className="font-display mt-2.5 text-2xl font-bold tracking-tight text-[#142B4D] sm:text-4xl"
          >
            How PlaceMate AI Works
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            From registration to recruitment, experience a smarter and simpler
            placement journey.
          </p>
        </div>

        {/* 4-Step Process Grid */}
        <div className="relative mt-12 lg:mt-14">
          {/* Desktop Horizontal Connecting Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-13 right-[12%] left-[12%] hidden h-0.5 bg-gradient-to-r from-blue-200 via-[#2563EB]/40 to-blue-200 lg:block"
          />

          {/* Mobile Vertical Timeline Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-6 bottom-6 left-5 w-0.5 bg-gradient-to-b from-blue-200 via-[#2563EB]/40 to-blue-200 sm:hidden"
          />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ number, title, description, icon: Icon }, index) => (
              <div
                key={number}
                className="relative pl-12 sm:pl-0"
                style={{ animationDelay: `${index * 60}ms` }}
              >
                {/* Mobile Timeline Step Dot */}
                <div
                  aria-hidden="true"
                  className="absolute top-6 left-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#2563EB] text-[10px] font-bold text-white ring-4 ring-[#F4F7FB] sm:hidden"
                >
                  {number}
                </div>

                <article className="animate-fade-slide-up group relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-[#142B4D]/6">
                  {/* Top Row: Icon + Numbered Badge */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] ring-1 ring-blue-100 transition-all duration-200 group-hover:bg-[#2563EB] group-hover:text-white group-hover:ring-[#2563EB]">
                      <Icon className="h-5.5 w-5.5" />
                    </div>

                    <span className="inline-flex items-center rounded-full bg-[#142B4D]/6 px-3 py-1 font-display text-xs font-bold tracking-wider text-[#142B4D] ring-1 ring-[#142B4D]/10 transition-colors duration-200 group-hover:bg-blue-50 group-hover:text-[#2563EB] group-hover:ring-blue-200">
                      {number}
                    </span>
                  </div>

                  {/* Step Title & Description */}
                  <h3 className="font-display mt-5 text-lg font-bold tracking-tight text-[#142B4D]">
                    {title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                    {description}
                  </p>
                </article>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
