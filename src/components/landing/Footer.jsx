import { GraduationCap, Mail, MapPin } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'

const QUICK_LINKS = [
  { label: 'Home', targetId: 'home' },
  { label: 'Features', targetId: 'features' },
  { label: 'How It Works', targetId: 'how-it-works' },
  { label: 'About', targetId: 'about' },
]

const PLATFORM_LINKS = [
  { label: 'Student Portal', to: '/portal' },
  { label: 'Placement Cell Dashboard', to: '/admin' },
  { label: 'Student Management', to: '/students' },
  { label: 'Placement Drives', to: '/drives' },
  { label: 'Companies Explorer', to: '/companies' },
  { label: 'Analytics', to: '/analytics' },
]

/**
 * Reusable full-width footer for the PlaceMate AI public landing page.
 */
export default function Footer() {
  const { pathname } = useLocation()
  const navigate = useNavigate()

  const handleSectionScroll = (e, targetId) => {
    e.preventDefault()

    const scrollToTarget = () => {
      const targetEl = document.getElementById(targetId)
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } else if (targetId === 'home') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }

    if (pathname !== '/') {
      navigate('/')
      setTimeout(scrollToTarget, 60)
      return
    }

    scrollToTarget()
  }

  return (
    <footer className="border-t border-slate-200/80 bg-[#0B1E3D] text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Brand & Description */}
          <div className="lg:col-span-4">
            <a
              href="#home"
              onClick={(e) => handleSectionScroll(e, 'home')}
              className="inline-flex items-center gap-3 focus:outline-none"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 shadow-sm ring-1 ring-white/20">
                <GraduationCap className="h-5 w-5 text-white" />
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-display text-lg font-bold tracking-tight text-white">
                  PlaceMate
                </span>
                <span className="rounded-md bg-blue-500/20 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-blue-200 ring-1 ring-blue-400/30">
                  AI
                </span>
              </div>
            </a>

            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              An intelligent campus placement management platform connecting
              students, institutions and recruiters.
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {QUICK_LINKS.map(({ label, targetId }) => (
                <li key={targetId}>
                  <a
                    href={`#${targetId}`}
                    onClick={(e) => handleSectionScroll(e, targetId)}
                    className="text-slate-400 transition-colors duration-150 hover:text-white"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Platform */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {PLATFORM_LINKS.map(({ label, to }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className="text-slate-400 transition-colors duration-150 hover:text-white"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Contact */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-white">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-slate-400">
              <li className="font-semibold text-slate-200">
                Placement &amp; Career Cell
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <span>Contact information placeholder</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
                <span>Email placeholder</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 PlaceMate AI. All rights reserved.</p>
          <p className="text-slate-400">
            Designed to make campus placements smarter.
          </p>
        </div>
      </div>
    </footer>
  )
}
