import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, LayoutGrid, Columns3 } from 'lucide-react'
import { useAnnualThemes } from '../hooks/useAnnualThemes'
import { useCommKitsContext } from '../CommKitsContext'
import { AnnualCalendarGrid } from '../components/AnnualCalendarGrid'
import { cn } from '../../../lib/utils'
import { MONTH_NAMES_FR, type AnnualTheme } from '../types'

type ViewMode = 'calendar' | 'kanban'

export default function AnnualPlanningPage() {
  const { themes } = useAnnualThemes()
  const { basePath } = useCommKitsContext()
  const [view, setView] = useState<ViewMode>('calendar')

  return (
    <div className="animate-fade-in pb-10 space-y-6">
      <Link
        to={basePath}
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-soft hover:text-[#1A2433]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Retour à la bibliothèque
      </Link>

      {/* Hero teinté violet */}
      <section
        className="rounded-teale-lg p-6 md:p-8 relative overflow-hidden border border-teale-border"
        style={{ background: 'linear-gradient(135deg, #B650E8, #E68FB6)' }}
      >
        <div className="relative">
          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/80 mb-1">
            Animation annuelle
          </p>
          <h1 className="font-display font-semibold text-[28px] tracking-[-0.01em] text-white leading-tight flex items-center gap-2">
            <span aria-hidden>📅</span>
            Calendrier RH annuel
          </h1>
          <p className="text-[13.5px] text-white/85 mt-2 max-w-3xl">
            Structurez vos priorités RH dans le temps : les temps forts à anticiper et les kits suggérés
            pour chaque mois.
          </p>
        </div>
      </section>

      {/* Toggle vue */}
      <div className="flex items-center gap-2">
        <span className="text-[12px] text-ink-muted font-medium mr-1">Affichage :</span>
        <ViewToggleButton active={view === 'calendar'} onClick={() => setView('calendar')} icon={<LayoutGrid className="h-3.5 w-3.5" />}>
          Calendrier
        </ViewToggleButton>
        <ViewToggleButton active={view === 'kanban'} onClick={() => setView('kanban')} icon={<Columns3 className="h-3.5 w-3.5" />}>
          Kanban Q1-Q4
        </ViewToggleButton>
      </div>

      {view === 'calendar' ? (
        <AnnualCalendarGrid variant="full" />
      ) : (
        <KanbanView themes={themes} basePath={basePath} />
      )}
    </div>
  )
}

function ViewToggleButton({
  active, onClick, icon, children,
}: {
  active: boolean
  onClick: () => void
  icon: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all border',
        active
          ? 'bg-[#1A2433] text-white border-[#1A2433]'
          : 'bg-white text-ink-soft border-teale-border hover:border-[#1A2433] hover:text-[#1A2433]'
      )}
    >
      {icon}
      {children}
    </button>
  )
}

function KanbanView({ themes, basePath }: { themes: AnnualTheme[]; basePath: string }) {
  const quarters: { label: string; months: number[] }[] = [
    { label: 'Q1 · Janvier-Mars',     months: [1, 2, 3] },
    { label: 'Q2 · Avril-Juin',       months: [4, 5, 6] },
    { label: 'Q3 · Juillet-Septembre', months: [7, 8, 9] },
    { label: 'Q4 · Octobre-Décembre',  months: [10, 11, 12] },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
      {quarters.map((q) => {
        const items = themes.filter((t) => q.months.includes(t.month))
        return (
          <div key={q.label} className="bg-cream border border-teale-border rounded-teale p-4">
            <h3 className="font-display font-semibold text-[14px] text-[#1A2433] mb-3">{q.label}</h3>
            {items.length === 0 ? (
              <p className="text-[11.5px] text-ink-muted italic">Aucun thème.</p>
            ) : (
              <div className="space-y-2">
                {items.map((t) => (
                  <Link
                    key={t.id}
                    to={`${basePath}/animation-annuelle/${t.slug}`}
                    className="block bg-white border border-teale-border rounded-xl p-3 hover:border-teale-border-strong hover:shadow-teale transition-all"
                  >
                    <div className="text-[10px] uppercase tracking-wide text-ink-muted font-bold">
                      {MONTH_NAMES_FR[t.month - 1]}
                    </div>
                    <div className="font-semibold text-[13px] mt-0.5" style={{ color: t.color }}>
                      <span aria-hidden className="mr-1">{t.emoji}</span>
                      {t.name}
                    </div>
                    <p className="text-[11.5px] text-ink-soft mt-0.5 line-clamp-2">{t.description}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
