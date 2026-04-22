import { cn, PHASE_CONFIG } from '../../lib/utils'
import type { Phase } from '../../types'

interface PhaseBadgeProps {
  phase: Phase
  className?: string
}

export function PhaseBadge({ phase, className }: PhaseBadgeProps) {
  const config = PHASE_CONFIG[phase]
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold',
        config.bg,
        config.text,
        config.border,
        className
      )}
    >
      {phase}
    </span>
  )
}
