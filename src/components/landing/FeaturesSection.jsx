import {
  BellRing,
  BrainCircuit,
  Building2,
  ChartNoAxesCombined,
  ClipboardCheck,
  Users,
} from 'lucide-react'

const FEATURES = [
  {
    title: 'Student Management',
    description:
      'Manage student profiles, academic records, skills, resumes and placement eligibility from one centralized platform.',
    icon: Users,
  },
  {
    title: 'Company Management',
    description:
      'Maintain company profiles, recruitment details, job descriptions, packages and hiring requirements.',
    icon: Building2,
  },
  {
    title: 'Automated Eligibility',
    description:
      'Automatically evaluate students against company requirements using CGPA, branch, backlogs and other eligibility criteria.',
    icon: ClipboardCheck,
  },
  {
    title: 'AI Resume Analysis',
    description:
      'Analyze student resumes, identify skills and provide insights to help students improve their placement readiness.',
    icon: BrainCircuit,
  },
  {
    title: 'Placement Analytics',
    description:
      'Monitor placement percentages, average packages, company recruitment and branch-wise performance through interactive analytics.',
    icon: ChartNoAxesCombined,
  },
  {
    title: 'Smart Notifications',
    description:
      'Keep students updated about new placement drives, application deadlines, interview schedules and recruitment results.',
    icon: BellRing,
  },
]

/**
 * Reusable Features Section for the PlaceMate AI public landing page.
 * Renders six informative capability cards in a responsive 1/2/3-column grid.
 */
export default function FeaturesSection({ features = FEATURES }) {
  return (
    <section
      id="features"
      aria-labelledby="features-heading"
      className="scroll-mt-16 border-t border-slate-200/70 bg-white py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Section Introduction */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#2563EB]">
            Platform Capabilities
          </p>
          <h2
            id="features-heading"
            className="font-display mt-2.5 text-2xl font-bold tracking-tight text-[#142B4D] sm:text-4xl"
          >
            Everything You Need for Smarter Placements
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            One intelligent platform to simplify recruitment, manage student
            opportunities and transform campus placement operations.
          </p>
        </div>

        {/* 6 Feature Cards Grid */}
        <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:mt-14 lg:grid-cols-3">
          {features.map(({ title, description, icon: Icon }) => (
            <article
              key={title}
              className="group flex flex-col rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg hover:shadow-[#142B4D]/6 sm:p-7"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-[#2563EB] ring-1 ring-blue-100 transition-all duration-200 group-hover:bg-[#2563EB] group-hover:text-white group-hover:ring-[#2563EB]">
                <Icon className="h-5.5 w-5.5" />
              </div>

              <h3 className="font-display mt-5 text-lg font-bold tracking-tight text-[#142B4D]">
                {title}
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
