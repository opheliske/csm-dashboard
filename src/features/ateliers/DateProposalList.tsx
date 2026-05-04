import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { cn } from '../../lib/utils'
import type { AtelierProposal } from '../../types'

// =============================================================================
// DateProposalList — liste des dates proposées avec actions Valider/Refuser
// =============================================================================

interface DateProposalListProps {
  proposals: AtelierProposal[]
  /** Mode CSM : affiche les boutons Valider/Refuser sur les propositions pending */
  canValidate?: boolean
  onValidate?: (proposalId: string) => void
  onReject?: (proposalId: string) => void
}

export function DateProposalList({
  proposals,
  canValidate,
  onValidate,
  onReject,
}: DateProposalListProps) {
  if (proposals.length === 0) {
    return (
      <p className="text-[12.5px] text-ink-muted italic">
        Aucune date proposée pour l'instant.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      {proposals.map((p) => {
        const date = parseISOSafe(p.date)
        const isAccepted = p.status === 'accepted'
        const isRejected = p.status === 'rejected'

        return (
          <div
            key={p.id}
            className={cn(
              'grid grid-cols-[1fr_auto] gap-3 items-center p-3 bg-white border rounded-xl transition-all',
              isAccepted && 'border-status-run bg-status-run-bg',
              isRejected && 'opacity-50',
              !isAccepted && !isRejected && 'border-teale-border'
            )}
          >
            <div className="flex items-baseline gap-3 flex-wrap">
              <span
                className={cn(
                  'font-display text-[18px] font-semibold leading-none tracking-[-0.01em]',
                  isAccepted ? 'text-status-run' : 'text-[#1A2433]'
                )}
              >
                {date ? format(date, 'd MMM', { locale: fr }) : p.date}
              </span>
              {date && (
                <span className="text-[12px] text-ink-muted font-medium">
                  {format(date, 'EEEE', { locale: fr })}
                </span>
              )}
              <span className="text-[13px] text-ink-soft font-semibold">
                {p.startTime} → {p.endTime}
              </span>
              {isRejected && (
                <span className="text-[10px] uppercase tracking-wider font-bold text-ink-muted">
                  Refusée
                </span>
              )}
            </div>

            {canValidate && p.status === 'pending' && (
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => onReject?.(p.id)}
                  className="px-3 py-1.5 rounded-full text-[11.5px] font-semibold bg-white border border-teale-border-strong text-[#1A2433] hover:bg-cream transition-colors"
                >
                  Refuser
                </button>
                <button
                  type="button"
                  onClick={() => onValidate?.(p.id)}
                  className="px-3 py-1.5 rounded-full text-[11.5px] font-semibold bg-[#1A2433] text-white hover:bg-black transition-colors"
                >
                  Valider
                </button>
              </div>
            )}
            {isAccepted && (
              <span className="status-pill run">
                <span className="dot" />
                Validée
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}

function parseISOSafe(iso: string): Date | null {
  try {
    const d = parseISO(iso)
    return Number.isNaN(d.getTime()) ? null : d
  } catch {
    return null
  }
}
