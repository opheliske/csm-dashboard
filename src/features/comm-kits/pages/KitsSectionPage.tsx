import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Sparkles } from 'lucide-react'
import { useCommKits } from '../hooks/useCommKits'
import { useCommKitsContext } from '../CommKitsContext'
import { KitCard } from '../components/KitCard'
import { KitFilters, type KitFiltersValue } from '../components/KitFilters'
import { SECTION_META, type KitSection } from '../types'

interface KitsSectionPageProps {
  section: KitSection
  /** Texte d'introduction de la section. */
  intro?: string
}

export default function KitsSectionPage({ section, intro }: KitsSectionPageProps) {
  const { kits, filter } = useCommKits()
  const { basePath } = useCommKitsContext()
  const meta = SECTION_META[section]

  const [filters, setFilters] = useState<KitFiltersValue>({
    search: '',
    section,
    format: 'all',
    audience: 'all',
    thematique: 'all',
  })

  const thematiques = useMemo(
    () => Array.from(new Set(kits.filter((k) => k.section === section).map((k) => k.thematique))).sort(),
    [kits, section]
  )

  const filtered = useMemo(
    () => filter({
      section,
      formats: filters.format !== 'all' ? [filters.format] : undefined,
      audiences: filters.audience !== 'all' ? [filters.audience] : undefined,
      thematique: filters.thematique,
      search: filters.search,
    }),
    [filter, section, filters]
  )

  return (
    <div className="animate-fade-in pb-10 space-y-6">
      <Link
        to={basePath}
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-soft hover:text-[#1A2433]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Retour à la bibliothèque
      </Link>

      {/* Hero compact teinté section */}
      <section
        className="rounded-teale-lg p-6 md:p-8 relative overflow-hidden border border-teale-border"
        style={{ background: meta.gradient }}
      >
        <div className="relative">
          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#1A2433]/60 mb-1">
            Section {meta.label}
          </p>
          <h1 className="font-display font-semibold text-[28px] tracking-[-0.01em] text-[#1A2433] leading-tight flex items-center gap-2">
            <span aria-hidden>{meta.emoji}</span>
            {meta.label}
          </h1>
          {intro && (
            <p className="text-[13.5px] text-[#1A2433]/80 mt-2 max-w-3xl">{intro}</p>
          )}
        </div>
      </section>

      {/* Filtres */}
      <KitFilters
        value={filters}
        onChange={setFilters}
        thematiques={thematiques}
        hideSection
      />

      {/* Grille */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-teale-border rounded-teale p-10 text-center">
          <Sparkles className="h-10 w-10 mx-auto text-ink-muted mb-3" />
          <p className="font-display font-semibold text-lg text-[#1A2433]">
            Aucun kit ne correspond à votre recherche.
          </p>
          <p className="text-sm text-ink-muted mt-1">Essayez d'élargir les filtres.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((k) => <KitCard key={k.id} kit={k} variant="full" />)}
        </div>
      )}
    </div>
  )
}
