import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { ChevronRight, MessageCircle, Calendar, Star } from 'lucide-react'
import { cn } from '../../../../lib/utils'
import type { Atelier } from '../../../../types'

// =============================================================================
// Lignes compactes (À venir + Historique) + dots de progression workflow.
// =============================================================================

const TOPIC_EMOJI = '🧘'

// ─── Workflow step helper ─────────────────────────────────────────────────

export interface WorkflowStep {
  /** Étape "actuelle" 1..4 */
  current: 1 | 2 | 3 | 4
  /** Nombre d'étapes terminées avant `current` */
  done: 0 | 1 | 2 | 3 | 4
}

export function workshopStep(a: Atelier): WorkflowStep {
  if (a.status === 'done')          return { current: 4, done: 4 }
  if (a.status === 'happening')     return { current: 4, done: 4 }
  if (a.status === 'date-confirmed') return { current: 4, done: 3 }
  if (a.status === 'pending-date') {
    const hasClientPending = a.proposals.some((p) => p.proposedBy === 'client' && p.status === 'pending')
    if (hasClientPending) return { current: 3, done: 2 }
    if (a.proposals.length > 0) return { current: 2, done: 1 }
    return { current: 1, done: 0 }
  }
  // cancelled : on reflète 1/4 (ne devrait pas s'afficher dans "À venir")
  return { current: 1, done: 0 }
}

// ─── WorkshopProgressDots ─────────────────────────────────────────────────

export function WorkshopProgressDots({ step }: { step: WorkflowStep }) {
  return (
    <div className="inline-flex items-center gap-[3px]">
      {[1, 2, 3, 4].map((i) => {
        const isDone = i <= step.done
        const isCurrent = i === step.current && !isDone
        return (
          <span
            key={i}
            aria-hidden
            className={cn(
              'rounded-full inline-block',
              isCurrent
                ? 'w-[9px] h-[9px] bg-white border-2 border-[#1A2433]'
                : isDone
                  ? 'w-[7px] h-[7px] bg-[#1A2433]'
                  : 'w-[7px] h-[7px] bg-teale-border-strong'
            )}
          />
        )
      })}
      <span className="ml-1.5 text-[11px] font-semibold text-ink-muted">
        {step.current}/4
      </span>
    </div>
  )
}

// ─── ActiveWorkshopRow (à venir + en cours) ───────────────────────────────

const STATUS_PILL: Record<Atelier['status'], { label: string; tone: 'notice' | 'info' | 'run' }> = {
  'pending-date':   { label: 'En attente de date', tone: 'notice' },
  'date-confirmed': { label: 'Confirmé',           tone: 'run' },
  'happening':      { label: 'En cours',           tone: 'info' },
  'done':           { label: 'Terminé',            tone: 'run' },
  'cancelled':      { label: 'Annulé',             tone: 'notice' },
}

interface ActiveWorkshopRowProps {
  atelier: Atelier
  onClick: () => void
}

export function ActiveWorkshopRow({ atelier, onClick }: ActiveWorkshopRowProps) {
  const step = workshopStep(atelier)
  const pill = STATUS_PILL[atelier.status]
  const isUrgent = atelier.status === 'pending-date'
  const isConfirmed = atelier.status === 'date-confirmed'
  const datesCount = atelier.proposals.filter((p) => p.status === 'pending').length
  const messagesCount = atelier.comments.length

  const confirmedLabel = atelier.confirmedDate
    ? safeFormat(atelier.confirmedDate, 'd MMM yyyy')
    : null

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full text-left bg-white border border-teale-border rounded-[14px] px-[18px] py-3.5 mb-2',
        'grid grid-cols-[auto_1fr_auto] gap-4 items-center cursor-pointer transition-all',
        'hover:border-teale-border-strong hover:translate-x-0.5',
        isUrgent && 'border-l-[3px] border-l-status-notice pl-[15px]',
        isConfirmed && 'border-l-[3px] border-l-status-run pl-[15px]',
      )}
    >
      <div
        className="w-9 h-9 rounded-[10px] grid place-items-center text-lg flex-shrink-0"
        style={{ background: 'var(--teale-gradient-soft)' }}
        aria-hidden
      >
        {TOPIC_EMOJI}
      </div>

      <div className="min-w-0">
        <div className="font-display font-semibold text-[15px] leading-snug text-[#1A2433] mb-0.5 truncate">
          {atelier.topic}
        </div>
        <div className="text-[12px] text-ink-muted flex gap-2 items-center flex-wrap">
          <span className={cn('status-pill', pill.tone)}>
            <span className="dot" />
            {pill.label}
          </span>
          <Sep />
          <span>Format <strong className="text-[#1A2433] font-semibold">{atelier.format}</strong></span>
          <Sep />
          <span>{atelier.duration} min</span>
          {confirmedLabel ? (
            <>
              <Sep />
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {confirmedLabel}
              </span>
            </>
          ) : datesCount > 0 ? (
            <>
              <Sep />
              <span>
                <strong className="text-[#1A2433] font-semibold">{datesCount}</strong> date{datesCount > 1 ? 's' : ''} proposée{datesCount > 1 ? 's' : ''}
              </span>
            </>
          ) : null}
          {messagesCount > 0 && (
            <>
              <Sep />
              <span className="inline-flex items-center gap-1">
                <MessageCircle className="h-3 w-3" />
                {messagesCount}
              </span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 flex-shrink-0">
        <WorkshopProgressDots step={step} />
        <ChevronRight className="h-5 w-5 text-ink-muted" />
      </div>
    </button>
  )
}

// ─── HistoryWorkshopRow (terminé + annulé) ────────────────────────────────

interface HistoryWorkshopRowProps {
  atelier: Atelier
  onClick: () => void
}

export function HistoryWorkshopRow({ atelier, onClick }: HistoryWorkshopRowProps) {
  const isCancelled = atelier.status === 'cancelled'
  const dateLabel = atelier.confirmedDate
    ? safeFormat(atelier.confirmedDate, 'd MMM yyyy')
    : safeFormat(atelier.cancelledAt ?? atelier.createdAt, 'd MMM yyyy')

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full text-left bg-white border border-teale-border rounded-[14px] px-[18px] py-3.5 mb-2',
        'grid grid-cols-[auto_1fr_auto_auto] sm:grid-cols-[auto_1fr_auto_auto_auto] gap-4 items-center',
        'cursor-pointer transition-all hover:border-teale-border-strong hover:translate-x-0.5',
        isCancelled && 'opacity-65'
      )}
    >
      <div
        className={cn(
          'w-9 h-9 rounded-[10px] grid place-items-center text-lg flex-shrink-0',
          isCancelled && 'grayscale-[0.5]'
        )}
        style={{ background: 'var(--teale-gradient-soft)' }}
        aria-hidden
      >
        {TOPIC_EMOJI}
      </div>

      <div className="min-w-0">
        <div className="font-semibold text-[14px] leading-snug text-[#1A2433] mb-0.5 truncate">
          {atelier.topic}
        </div>
        <div className="text-[12px] text-ink-muted flex gap-2 items-center flex-wrap">
          <span className="inline-flex items-center gap-1">
            <Calendar className="h-3 w-3" />
            {dateLabel}
          </span>
          <Sep />
          <span>Format <strong className="text-[#1A2433] font-semibold">{atelier.format}</strong></span>
          {isCancelled && atelier.cancelReason && (
            <>
              <Sep />
              <span className="italic">« {atelier.cancelReason} »</span>
            </>
          )}
        </div>
      </div>

      {!isCancelled && atelier.actualParticipants != null && (
        <div className="text-right text-[12px] text-ink-soft hidden sm:block">
          <div className="font-display font-semibold text-[16px] text-[#1A2433] leading-none">
            {atelier.actualParticipants}
          </div>
          <span>présent{atelier.actualParticipants > 1 ? 's' : ''}</span>
        </div>
      )}

      {!isCancelled && atelier.rating != null && atelier.rating > 0 ? (
        <div className="inline-flex items-center gap-1 text-[12px] font-semibold">
          <Star className="h-3.5 w-3.5 fill-status-notice text-status-notice" />
          <span className="font-display font-semibold text-[16px] text-[#1A2433]">
            {atelier.rating.toFixed(1).replace('.0', '')}
          </span>
        </div>
      ) : (
        <span />
      )}

      <ChevronRight className="h-5 w-5 text-ink-muted" />
    </button>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────

function Sep() {
  return <span aria-hidden className="w-[3px] h-[3px] bg-ink-muted rounded-full opacity-50" />
}

function safeFormat(iso: string, fmt: string): string {
  try { return format(parseISO(iso), fmt, { locale: fr }) } catch { return '—' }
}
