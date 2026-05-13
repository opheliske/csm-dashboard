import { cn } from '../../lib/utils'

export type ClientTabId = 'all' | 'priority' | 'upsell' | 'renewing' | 'archived'

export interface ClientTab {
  id: ClientTabId
  label: string
  count: number
}

interface ClientTabsProps {
  tabs: ClientTab[]
  active: ClientTabId
  onChange: (id: ClientTabId) => void
}

export function ClientTabs({ tabs, active, onChange }: ClientTabsProps) {
  return (
    <div className="client-tabs mb-3.5">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          onClick={() => onChange(t.id)}
          className={cn('tab', active === t.id && 'active')}
        >
          {t.label}
          <span className="count">{t.count}</span>
        </button>
      ))}
    </div>
  )
}
