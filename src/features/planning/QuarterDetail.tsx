import { format, parseISO, differenceInDays } from 'date-fns'
import { fr } from 'date-fns/locale'
import type { AnnualPlan, QuarterId, ActionMonth, ActionType, PlannedAction } from '../../types'
import {
  QUARTER_MONTHS,
  getQuarterColors,
  computeQuarterStats,
} from './planningUtils'
import { MonthColumn } from './MonthColumn'

interface QuarterDetailProps {
  plan: AnnualPlan
  quarterId: QuarterId
  readOnly?: boolean
  onEditTheme?: () => void
  onDuplicate?: () => void
  onAddAction?: (month: ActionMonth, type: ActionType) => void
  onEditAction?: (action: PlannedAction) => void
}

export function QuarterDetail({
  plan,
  quarterId,
  readOnly,
  onEditTheme,
  onDuplicate,
  onAddAction,
  onEditAction,
}: QuarterDetailProps) {
  const quarter = plan.quarters.find((q) => q.id === quarterId)
  if (!quarter) return null

  const months = QUARTER_MONTHS[quarterId]
  const actions = plan.actions.filter((a) => a.quarterId === quarterId)
  const stats = computeQuarterStats(actions)
  const colors = getQuarterColors(quarter.status)

  const start = parseISO(quarter.startDate)
  const end = parseISO(quarter.endDate)
  const today = new Date()
  const totalDays = differenceInDays(end, start) + 1
  const elapsedDays = Math.min(Math.max(differenceInDays(today, start), 0), totalDays)

  const periodLabel = `${format(start, "d MMMM", { locale: fr })} → ${format(end, 'd MMMM yyyy', { locale: fr })}`
  const progressLabel =
    quarter.status === 'current'
      ? ` · J+${elapsedDays} sur ${totalDays}`
      : quarter.status === 'done'
      ? ' · Terminé'
      : ' · À venir'

  // Compteurs détaillés par type
  const sharedKits = actions.filter((a) => a.type === 'kit' && a.status === 'done').length
  const plannedKits = actions.filter((a) => a.type === 'kit' && a.status !== 'done').length
  const heldAteliers = actions.filter((a) => a.type === 'atelier' && a.status === 'done').length
  const confirmedAteliers = actions.filter((a) => a.type === 'atelier' && a.status !== 'done').length
  const pulseCount = actions.filter((a) => a.type === 'pulse' || a.type === 'qbr').length

  return (
    <section className="bg-white border border-teale-border rounded-[18px] overflow-hidden mb-6">
      {/* Header */}
      <div
        className="px-7 py-6 border-b border-teale-border grid grid-cols-1 md:grid-cols-[1fr_auto] gap-6 items-center"
        style={{ background: `linear-gradient(135deg, ${colors.bg}, white 80%)` }}
      >
        <div className="min-w-0">
          <div
            className="text-[11px] uppercase tracking-[0.1em] font-bold mb-1"
            style={{ color: colors.color }}
          >
            Trimestre {quarterId.slice(1)} · {plan.year} · {quarter.status === 'current' ? 'En cours' : quarter.status === 'done' ? 'Terminé' : 'À venir'}
          </div>
          <h3 className="font-display text-[28px] font-semibold tracking-[-0.02em] leading-none mb-2 text-[#1A2433]">
            {quarter.themeName}
          </h3>
          <div className="text-[13px] text-ink-soft">
            {periodLabel}{progressLabel}
          </div>
        </div>

        {!readOnly && (
          <div className="flex gap-2 flex-wrap">
            <button type="button" className="teale-btn" onClick={onEditTheme}>
              Modifier la thématique
            </button>
            <button type="button" className="teale-btn" onClick={onDuplicate}>
              Dupliquer le plan
            </button>
            <button
              type="button"
              className="teale-btn teale-btn-primary"
              onClick={() => onAddAction?.(months[0], 'kit')}
            >
              + Ajouter une action
            </button>
          </div>
        )}
      </div>

      {/* Summary */}
      <div className="px-7 py-3.5 bg-cream border-b border-teale-border flex gap-7 flex-wrap text-[12.5px]">
        <SummaryItem
          icon="📧"
          iconClass="bg-status-run-bg text-status-run"
          num={`${stats.byType.kit} kit${stats.byType.kit > 1 ? 's' : ''}`}
          label={`${sharedKits} partagés · ${plannedKits} planifiés`}
        />
        <SummaryItem
          icon="🧘"
          iconClass="bg-status-notice-bg text-status-notice"
          num={`${stats.byType.atelier} atelier${stats.byType.atelier > 1 ? 's' : ''}`}
          label={`${heldAteliers} tenus · ${confirmedAteliers} à venir`}
        />
        <SummaryItem
          icon="📊"
          iconClass="bg-status-info-bg text-status-info"
          num={`${pulseCount} mesure${pulseCount > 1 ? 's' : ''}`}
          label={pulseCount === 0 ? 'Aucune mesure programmée' : 'Pulse / QBR planifiés'}
        />
        <SummaryItem
          icon="↑"
          iconClass="bg-status-run-bg text-status-run"
          num={`${stats.progressPercent} %`}
          label="d'avancement"
          numClass="text-status-run"
          rightAligned
        />
      </div>

      {/* Months */}
      <div className="grid grid-cols-1 md:grid-cols-3">
        {months.map((m, i) => (
          <MonthColumn
            key={m}
            month={m}
            monthIndexInQuarter={(i + 1) as 1 | 2 | 3}
            year={plan.year}
            actions={actions.filter((a) => a.month === m)}
            readOnly={readOnly}
            onAddAction={onAddAction}
            onEditAction={onEditAction}
            isLastColumn={i === 2}
          />
        ))}
      </div>

      {/* Légende */}
      <div className="flex gap-4 flex-wrap px-7 py-3 border-t border-teale-border bg-cream text-[11.5px] text-ink-muted">
        <LegendDot color="var(--teale-ink-muted)" label="Planifié" />
        <LegendDot color="var(--status-notice)" label="En cours" />
        <LegendDot color="var(--status-run)" label="Terminé" />
        <LegendDot color="var(--status-risk)" label="En retard / à valider" />
      </div>
    </section>
  )
}

function SummaryItem({ icon, iconClass, num, label, numClass, rightAligned }: {
  icon: string
  iconClass: string
  num: string
  label: string
  numClass?: string
  rightAligned?: boolean
}) {
  return (
    <div className={`flex items-center gap-2 ${rightAligned ? 'md:ml-auto' : ''}`}>
      <div className={`w-6 h-6 rounded-[7px] grid place-items-center text-xs ${iconClass}`}>
        {icon}
      </div>
      <div>
        <div className={`font-display text-base font-semibold leading-none ${numClass ?? 'text-[#1A2433]'}`}>
          {num}
        </div>
        <div className="text-[11px] text-ink-muted mt-0.5">{label}</div>
      </div>
    </div>
  )
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="w-2 h-2 rounded-full" style={{ background: color }} />
      {label}
    </div>
  )
}
