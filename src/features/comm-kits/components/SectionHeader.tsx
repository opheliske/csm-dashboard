import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useCommKitsContext } from '../CommKitsContext'
import { SECTION_META, type KitSection } from '../types'

interface SectionHeaderProps {
  section: KitSection
  subtitle?: string
  /** Slug d'URL pour le "Voir tout" (par défaut : section) */
  hrefSlug?: string
  count?: number
}

export function SectionHeader({ section, subtitle, hrefSlug, count }: SectionHeaderProps) {
  const meta = SECTION_META[section]
  const { basePath } = useCommKitsContext()
  const target = hrefSlug ?? section

  return (
    <div className="flex items-end justify-between gap-3 flex-wrap mb-4">
      <div className="flex items-start gap-3">
        <div
          className="w-10 h-10 rounded-2xl grid place-items-center text-xl flex-shrink-0"
          style={{ background: `${meta.color}1F`, color: meta.color }}
        >
          {meta.emoji}
        </div>
        <div>
          <div className="flex items-baseline gap-2 flex-wrap">
            <h2 className="font-display font-semibold text-[20px] tracking-[-0.005em] text-[#1A2433]">
              {meta.label}
            </h2>
            {count != null && (
              <span className="text-[12.5px] text-ink-muted">· {count}</span>
            )}
          </div>
          {subtitle && <p className="text-[13px] text-ink-soft mt-0.5">{subtitle}</p>}
        </div>
      </div>
      <Link
        to={`${basePath}/${target}`}
        className="text-ink-soft text-[12.5px] font-medium hover:text-[#1A2433] inline-flex items-center gap-1"
      >
        Voir tout
        <ArrowRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  )
}
