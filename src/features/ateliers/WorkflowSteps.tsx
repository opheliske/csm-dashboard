import { cn } from '../../lib/utils'
import type { AtelierStatus } from '../../types'

// =============================================================================
// WorkflowSteps — barre 4 étapes : Demande → Date → Validation CSM → Confirmé
// =============================================================================

const STEPS = [
  { num: 1, label: 'Demande créée' },
  { num: 2, label: 'Choix de la date' },
  { num: 3, label: 'Validation CSM' },
  { num: 4, label: 'Atelier confirmé' },
]

function getCurrentStep(status: AtelierStatus): number {
  switch (status) {
    case 'pending-date':    return 2
    case 'date-confirmed':  return 4
    case 'happening':       return 4
    case 'done':            return 4
    case 'cancelled':       return 4
    default:                return 1
  }
}

interface WorkflowStepsProps {
  status: AtelierStatus
}

export function WorkflowSteps({ status }: WorkflowStepsProps) {
  const current = getCurrentStep(status)
  const isFinal = status === 'date-confirmed' || status === 'happening' || status === 'done'

  return (
    <div className="grid grid-cols-4 bg-cream border-b border-teale-border">
      {STEPS.map((step) => {
        const done = step.num < current || (isFinal && step.num <= current)
        const isCurrent = step.num === current && !isFinal
        return (
          <div
            key={step.num}
            className={cn(
              'px-3 py-3.5 text-center border-r border-teale-border last:border-r-0'
            )}
          >
            <div
              className={cn(
                'inline-flex items-center justify-center w-[22px] h-[22px] rounded-full text-[11px] font-bold mb-1.5 transition-colors',
                done && 'bg-[#1A2433] text-white border border-[#1A2433]',
                isCurrent && 'bg-white text-[#1A2433] border border-[#1A2433] ring-[3px] ring-[rgba(26,36,51,0.08)]',
                !done && !isCurrent && 'bg-white text-ink-muted border border-teale-border-strong'
              )}
            >
              {done ? '✓' : step.num}
            </div>
            <div
              className={cn(
                'text-[11.5px] font-semibold',
                done || isCurrent ? 'text-[#1A2433]' : 'text-ink-muted'
              )}
            >
              {step.label}
            </div>
          </div>
        )
      })}
    </div>
  )
}
