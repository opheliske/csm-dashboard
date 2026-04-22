import { Clock } from 'lucide-react'
import { cn, joursAvantChurn, getChurnUrgency } from '../../lib/utils'
import type { Client } from '../../types'

interface ChurnCountdownProps {
  client: Client
  className?: string
  compact?: boolean
}

export function ChurnCountdown({ client, className, compact = false }: ChurnCountdownProps) {
  const jours = joursAvantChurn(client)
  const urgency = getChurnUrgency(jours)

  const colorClass = {
    red: 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800',
    orange: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800',
    neutral: 'text-muted-foreground bg-muted border-border',
  }[urgency]

  const label = jours < 0 ? `Churn notice dépassée (${Math.abs(jours)}j)` : `J-${jours} churn notice`

  if (compact) {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-medium',
          colorClass,
          className
        )}
      >
        <Clock className="h-3 w-3" />
        {label}
      </span>
    )
  }

  return (
    <div className={cn('flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium', colorClass, className)}>
      <Clock className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </div>
  )
}
