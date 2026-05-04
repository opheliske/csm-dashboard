import type { ReactNode } from 'react'

interface TopbarProps {
  firstName: string
  dateLabel: string
  tasksCount: number
  actions?: ReactNode
}

export function Topbar({ firstName, dateLabel, tasksCount, actions }: TopbarProps) {
  return (
    <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
      <div className="flex items-center gap-3">
        <div
          className="w-11 h-11 rounded-[14px] grid place-items-center text-[22px] flex-shrink-0"
          style={{ background: 'var(--teale-gradient)' }}
        >
          💧
        </div>
        <div>
          <h1 className="font-display font-semibold text-[26px] leading-[1.1] tracking-[-0.01em] text-[#1A2433]">
            Bonjour, {firstName}
          </h1>
          <p className="text-[12.5px] text-ink-muted mt-0.5 capitalize">
            {dateLabel} · {tasksCount} tâche{tasksCount > 1 ? 's' : ''} aujourd'hui
          </p>
        </div>
      </div>
      {actions && <div className="flex gap-2 flex-wrap">{actions}</div>}
    </div>
  )
}
