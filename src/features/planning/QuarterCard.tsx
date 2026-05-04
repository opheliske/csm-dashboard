import { cn } from '../../lib/utils'
import type { QuarterTheme, PlannedAction } from '../../types'
import {
  QUARTER_PERIODS,
  getQuarterColors,
  computeQuarterStats,
} from './planningUtils'

interface QuarterCardProps {
  quarter: QuarterTheme
  actions: PlannedAction[]
  active: boolean
  onClick: () => void
}

export function QuarterCard({ quarter, actions, active, onClick }: QuarterCardProps) {
  const stats = computeQuarterStats(actions)
  const colors = getQuarterColors(quarter.status)
  const isEmpty = stats.total === 0

  const statusLabel =
    quarter.status === 'current'
      ? `En cours · ${stats.progressPercent}%`
      : quarter.status === 'done'
      ? 'Terminé'
      : isEmpty
      ? 'À planifier'
      : 'À démarrer'

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'text-left rounded-[14px] p-4 transition-all border-2',
        active ? 'border-[#1A2433] shadow-teale' : 'border-transparent hover:-translate-y-0.5'
      )}
      style={{ background: colors.bg }}
    >
      <div className="flex items-baseline justify-between mb-1.5">
        <span className="text-[10px] uppercase tracking-[0.08em] font-bold" style={{ color: colors.color }}>
          {quarter.id}
          {quarter.status === 'current' && ' · En cours'}
        </span>
        <span className="text-[10.5px] text-ink-muted font-semibold">
          {QUARTER_PERIODS[quarter.id]}
        </span>
      </div>

      <div className="font-display text-[17px] font-semibold tracking-[-0.01em] leading-[1.15] mb-3 text-[#1A2433]">
        {quarter.themeName}
      </div>

      <div className="flex gap-3 text-[11px] text-ink-soft mb-2">
        <span>
          <strong className="text-[#1A2433] font-bold">{stats.byType.kit || '—'}</strong> kits
        </span>
        <span>
          <strong className="text-[#1A2433] font-bold">{stats.byType.atelier || '—'}</strong> ateliers
        </span>
        <span>
          <strong className="text-[#1A2433] font-bold">{stats.byType.pulse + stats.byType.qbr || '—'}</strong> mesures
        </span>
      </div>

      <div className="h-1 bg-[rgba(26,36,51,0.1)] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#1A2433] rounded-full transition-all"
          style={{ width: `${stats.progressPercent}%` }}
        />
      </div>

      <span
        className={cn(
          'mt-2 inline-block text-[10.5px] font-bold px-2 py-0.5 rounded-full',
          quarter.status === 'current' && 'bg-[#1A2433] text-white',
          quarter.status === 'done' && 'bg-status-run-bg text-status-run',
          quarter.status === 'upcoming' && 'bg-white text-ink-muted border border-teale-border'
        )}
      >
        {statusLabel}
      </span>
    </button>
  )
}
