import { cn } from '../../../../lib/utils'

// =============================================================================
// MainTabs (Mes ateliers / Catalogue) + WorkshopSubTabs (À venir / Terminés / Annulés)
// =============================================================================

export type MainTabId = 'mine' | 'catalogue'

interface MainTabsProps {
  active: MainTabId
  onChange: (tab: MainTabId) => void
  counts: { mine: number; catalogue: number }
}

export function MainTabs({ active, onChange, counts }: MainTabsProps) {
  return (
    <div className="bg-white border border-teale-border rounded-full p-1 inline-flex w-fit mb-6">
      <TabButton active={active === 'mine'} onClick={() => onChange('mine')}>
        Mes ateliers <Counter value={counts.mine} active={active === 'mine'} />
      </TabButton>
      <TabButton active={active === 'catalogue'} onClick={() => onChange('catalogue')}>
        Catalogue Teale <Counter value={counts.catalogue} active={active === 'catalogue'} />
      </TabButton>
    </div>
  )
}

function TabButton({ active, onClick, children }: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'px-[18px] py-[9px] rounded-full text-[13px] font-semibold inline-flex items-center gap-2 transition-colors',
        active ? 'bg-[#1A2433] text-white' : 'text-ink-soft hover:text-[#1A2433]'
      )}
    >
      {children}
    </button>
  )
}

function Counter({ value, active }: { value: number; active: boolean }) {
  return (
    <span
      className={cn(
        'text-[11px] px-2 py-px rounded-full',
        active ? 'bg-white/15 text-white/90' : 'bg-black/5 text-ink-soft opacity-70'
      )}
    >
      {value}
    </span>
  )
}

// ─── Sub-tabs ─────────────────────────────────────────────────────────────

export type SubTabId = 'upcoming' | 'completed' | 'cancelled'

interface SubTabsProps {
  active: SubTabId
  onChange: (tab: SubTabId) => void
  counts: { upcoming: number; completed: number; cancelled: number }
}

export function WorkshopSubTabs({ active, onChange, counts }: SubTabsProps) {
  return (
    <div className="flex gap-1 mb-3">
      <SubTabButton active={active === 'upcoming'}  onClick={() => onChange('upcoming')}>
        À venir <SubCounter value={counts.upcoming} active={active === 'upcoming'} />
      </SubTabButton>
      <SubTabButton active={active === 'completed'} onClick={() => onChange('completed')}>
        Terminés <SubCounter value={counts.completed} active={active === 'completed'} />
      </SubTabButton>
      <SubTabButton active={active === 'cancelled'} onClick={() => onChange('cancelled')}>
        Annulés <SubCounter value={counts.cancelled} active={active === 'cancelled'} />
      </SubTabButton>
    </div>
  )
}

function SubTabButton({ active, onClick, children }: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'px-3.5 py-1.5 rounded-full border text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-colors',
        active
          ? 'bg-[#1A2433] text-white border-[#1A2433]'
          : 'bg-white text-ink-soft border-teale-border hover:border-teale-border-strong'
      )}
    >
      {children}
    </button>
  )
}

function SubCounter({ value, active }: { value: number; active: boolean }) {
  return (
    <span
      className={cn(
        'text-[10.5px] px-1.5 py-px rounded-full',
        active ? 'bg-white/15 text-white/90' : 'bg-black/5 text-ink-soft opacity-70'
      )}
    >
      {value}
    </span>
  )
}
