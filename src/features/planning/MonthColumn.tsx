import { Plus } from 'lucide-react'
import { cn } from '../../lib/utils'
import type { ActionMonth, ActionType, PlannedAction } from '../../types'
import { PlanningItemCard } from './PlanningItemCard'
import { MONTH_NAMES, getMonthStatus } from './planningUtils'

interface MonthColumnProps {
  month: ActionMonth
  monthIndexInQuarter: 1 | 2 | 3
  year: number
  actions: PlannedAction[]
  readOnly?: boolean
  onAddAction?: (month: ActionMonth, type: ActionType) => void
  onEditAction?: (action: PlannedAction) => void
  isLastColumn?: boolean
}

const SECTIONS: { type: ActionType | 'measure'; title: string; icon: string; iconClass: string }[] = [
  { type: 'kit',     title: 'Communications', icon: '📧', iconClass: 'kit' },
  { type: 'atelier', title: 'Ateliers',       icon: '🧘', iconClass: 'atelier' },
  { type: 'measure', title: 'Mesure',         icon: '📊', iconClass: 'pulse' },
]

export function MonthColumn({
  month,
  monthIndexInQuarter,
  year,
  actions,
  readOnly,
  onAddAction,
  onEditAction,
  isLastColumn,
}: MonthColumnProps) {
  const status = getMonthStatus(month, year)

  return (
    <div className={cn('min-h-[480px]', !isLastColumn && 'md:border-r border-teale-border')}>
      {/* Header */}
      <div className="flex items-center justify-between px-[18px] py-3.5 border-b border-teale-border bg-cream">
        <div className="font-display text-[16px] font-semibold text-[#1A2433]">
          {MONTH_NAMES[month]}
          <span className="ml-1 font-sans font-normal text-xs text-ink-muted">
            M{monthIndexInQuarter}
          </span>
        </div>
        <span
          className={cn(
            'text-[10px] uppercase tracking-[0.06em] font-bold px-2 py-0.5 rounded-full',
            status === 'current' && 'bg-[#1A2433] text-white',
            status === 'done' && 'bg-status-run-bg text-status-run',
            status === 'upcoming' && 'bg-white text-ink-muted border border-teale-border'
          )}
        >
          {status === 'current' ? 'En cours' : status === 'done' ? 'Terminé' : 'À venir'}
        </span>
      </div>

      {/* Sections */}
      {SECTIONS.map((section, i) => {
        const sectionActions = actions.filter((a) => {
          if (section.type === 'measure') return a.type === 'pulse' || a.type === 'qbr'
          return a.type === section.type
        })

        return (
          <div
            key={section.type}
            className={cn('px-[18px] py-3.5', i < SECTIONS.length - 1 && 'border-b border-teale-border')}
          >
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold">
                <span
                  className={cn(
                    'w-5 h-5 rounded-md grid place-items-center text-[11px]',
                    section.iconClass === 'kit' && 'bg-status-run-bg text-status-run',
                    section.iconClass === 'atelier' && 'bg-status-notice-bg text-status-notice',
                    section.iconClass === 'pulse' && 'bg-status-info-bg text-status-info'
                  )}
                >
                  {section.icon}
                </span>
                {section.title}
              </div>
              {!readOnly && (
                <button
                  type="button"
                  onClick={() =>
                    onAddAction?.(
                      month,
                      section.type === 'measure' ? 'pulse' : (section.type as ActionType)
                    )
                  }
                  className="text-ink-muted text-base w-[22px] h-[22px] rounded-md grid place-items-center hover:bg-cream hover:text-[#1A2433] transition-colors"
                  aria-label={`Ajouter une ${section.title.toLowerCase()}`}
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {sectionActions.length === 0 ? (
              <div className="text-center text-[12px] text-ink-muted bg-cream rounded-[10px] px-[18px] py-3.5">
                {section.type === 'kit' ? 'Pas de communication ce mois.' :
                 section.type === 'atelier' ? 'Aucun atelier prévu.' :
                 'Pas de mesure ce mois.'}
                {!readOnly && (
                  <>
                    <br />
                    <button
                      type="button"
                      onClick={() =>
                        onAddAction?.(
                          month,
                          section.type === 'measure' ? 'pulse' : (section.type as ActionType)
                        )
                      }
                      className="text-[#1A2433] font-semibold underline hover:no-underline mt-0.5"
                    >
                      + {section.type === 'kit' ? 'Programmer un kit' : section.type === 'atelier' ? 'Proposer un atelier' : 'Programmer un Pulse'}
                    </button>
                  </>
                )}
              </div>
            ) : (
              sectionActions.map((action) => (
                <PlanningItemCard
                  key={action.id}
                  action={action}
                  onClick={() => onEditAction?.(action)}
                  readOnly={readOnly}
                />
              ))
            )}
          </div>
        )
      })}
    </div>
  )
}
