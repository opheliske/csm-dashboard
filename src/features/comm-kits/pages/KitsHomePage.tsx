import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarRange } from 'lucide-react'
import { useCommKits } from '../hooks/useCommKits'
import { useCommKitsContext } from '../CommKitsContext'
import { HeroBanner } from '../components/HeroBanner'
import { SectionHeader } from '../components/SectionHeader'
import { KitCard } from '../components/KitCard'
import { AnnualCalendarGrid } from '../components/AnnualCalendarGrid'
import type { KitSection } from '../types'

const PREVIEW_LIMIT = 4

const SECTION_SUBTITLES: Record<KitSection, string> = {
  'lancement':  'Réussir vos premières communications.',
  'actualites': 'Relayez facilement les nouveautés Teale.',
  'theme-rh':   'Structurez vos priorités RH dans le temps.',
  'atelier':    "Communiquez autour de vos ateliers collectifs.",
}

export default function KitsHomePage() {
  const { kits, recent, bySection } = useCommKits()
  const { mode } = useCommKitsContext()

  const stats = useMemo(() => {
    const newCount = recent(30).length
    return [
      { label: 'kits disponibles', value: kits.length },
      { label: 'nouveaux ce mois', value: newCount },
    ]
  }, [kits, recent])

  return (
    <div className="animate-fade-in pb-10 space-y-10">
      <HeroBanner
        eyebrow="Bibliothèque Teale"
        title="Bibliothèque de communication"
        subtitle="Tout ce dont vous avez besoin pour communiquer sur Teale auprès de vos collaborateurs : kits de lancement, actualités, animation annuelle et ressources d'ateliers."
        stats={stats}
        emoji="💧"
      />

      {/* Section LANCEMENT */}
      <SectionPreview section="lancement" />

      {/* Section ACTUALITÉS */}
      <SectionPreview section="actualites" />

      {/* Section ANIMATION ANNUELLE */}
      <section>
        <SectionHeader
          section="theme-rh"
          subtitle={SECTION_SUBTITLES['theme-rh']}
          hrefSlug="animation-annuelle"
        />
        <AnnualCalendarGrid variant="compact" />
      </section>

      {/* Section ATELIERS — lien vers le catalogue ateliers */}
      <section>
        <SectionHeader
          section="atelier"
          subtitle={SECTION_SUBTITLES['atelier']}
          hrefSlug="../atelier"
          count={bySection('atelier').length}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {bySection('atelier').slice(0, PREVIEW_LIMIT).map((k) => (
            <KitCard key={k.id} kit={k} variant="compact" />
          ))}
        </div>
        {mode === 'csm' && (
          <Link
            to="/catalogue/ateliers"
            className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1A2433] hover:underline"
          >
            <CalendarRange className="h-4 w-4" />
            Catalogue d'interventions collectives
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        )}
      </section>
    </div>
  )
}

function SectionPreview({ section }: { section: KitSection }) {
  const { bySection } = useCommKits()
  const items = bySection(section).slice(0, PREVIEW_LIMIT)
  if (items.length === 0) return null
  return (
    <section>
      <SectionHeader section={section} subtitle={SECTION_SUBTITLES[section]} count={bySection(section).length} />
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {items.map((k) => <KitCard key={k.id} kit={k} variant="compact" />)}
      </div>
    </section>
  )
}
