import { cn, SANTE_CONFIG } from '../../lib/utils'
import type { NiveauSante } from '../../types'

interface SanteBadgeProps {
  niveau: NiveauSante
  className?: string
  showDot?: boolean
}

export function SanteBadge({ niveau, className, showDot = true }: SanteBadgeProps) {
  const config = SANTE_CONFIG[niveau]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-xs font-semibold',
        config.bg,
        config.text,
        className
      )}
    >
      {showDot && <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />}
      {niveau}
    </span>
  )
}
