import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Link as LinkIcon } from 'lucide-react'
import { cn } from '../../lib/utils'
import type { PlannedAction } from '../../types'
import { ACTION_STATUS_COLOR, ACTION_STATUS_TAG } from './planningUtils'

interface PlanningItemCardProps {
  action: PlannedAction
  onClick?: () => void
  readOnly?: boolean
}

export function PlanningItemCard({ action, onClick, readOnly }: PlanningItemCardProps) {
  const isDone = action.status === 'done'
  const isLate = action.status === 'late'
  const tag = ACTION_STATUS_TAG[action.status]

  // Date formatée — préfixe selon le type / statut
  let dateLabel = ''
  if (action.scheduledDate) {
    try {
      const d = parseISO(action.scheduledDate)
      const dateStr = format(d, 'd MMM', { locale: fr })
      if (isDone && action.metadata?.sharedAt) {
        dateLabel = `Partagé le ${dateStr}`
      } else if (isDone) {
        dateLabel = action.type === 'atelier' ? `${dateStr} · tenu` : dateStr
      } else {
        dateLabel = dateStr
      }
    } catch {
      /* ignore */
    }
  }

  // Suffix participants/inscrits pour ateliers
  if ((action.type === 'atelier') && action.metadata?.participants) {
    dateLabel += ` · ${action.metadata.participants} ${isDone ? 'participants' : 'inscrits'}`
  }
  if (action.type === 'qbr') {
    dateLabel = dateLabel ? `${dateLabel} · QBR` : 'QBR'
  }

  return (
    <button
      type="button"
      onClick={readOnly ? undefined : onClick}
      disabled={readOnly}
      className={cn(
        'w-full text-left bg-white border border-teale-border rounded-[10px] px-3 py-2.5 mb-2 last:mb-0 transition-all',
        !readOnly && 'cursor-pointer hover:border-teale-border-strong hover:translate-x-0.5',
        isDone && 'bg-cream opacity-85',
        isLate && 'border-l-[3px] border-l-status-risk'
      )}
    >
      <div className={cn('font-semibold text-[13px] leading-snug mb-1 text-[#1A2433] flex items-center gap-1.5', isDone && 'line-through opacity-70')}>
        {(action.metadata?.kitId || action.metadata?.atelierId) && (
          <LinkIcon className="h-2.5 w-2.5 text-ink-muted shrink-0" aria-label="Lié au catalogue" />
        )}
        <span className="min-w-0">{action.name}</span>
      </div>
      <div className="flex gap-2 items-center flex-wrap text-[11px] text-ink-muted">
        <span
          className="w-1.5 h-1.5 rounded-full shrink-0"
          style={{ background: ACTION_STATUS_COLOR[action.status] }}
        />
        {dateLabel && <span className="font-semibold text-ink-soft">{dateLabel}</span>}
        <span
          className={cn(
            'ml-auto text-[10px] font-bold px-1.5 py-0.5 rounded-full',
            tag.tone === 'confirmed' && 'bg-status-run-bg text-status-run',
            tag.tone === 'attente' && 'bg-status-notice-bg text-status-notice',
            tag.tone === 'suggested' && 'bg-status-risk-bg text-status-risk'
          )}
        >
          {tag.label}
        </span>
      </div>
    </button>
  )
}
