import { Info } from 'lucide-react'

/**
 * Reusable notice banner clarifying that metrics and records are illustrative sample data.
 */
export default function IllustrativeBanner({ title, description }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-blue-200/80 bg-blue-50/70 px-4 py-3 text-xs leading-relaxed text-[#142B4D]">
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#2563EB]" />
      <p>
        <strong>{title}:</strong> {description}
      </p>
    </div>
  )
}
