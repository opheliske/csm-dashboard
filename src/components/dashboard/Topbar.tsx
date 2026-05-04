import type { ReactNode } from 'react'
import { useCsmProfile } from '../../hooks/useCsmProfile'

interface TopbarProps {
  dateLabel: string
  actions?: ReactNode
}

export function Topbar({ dateLabel, actions }: TopbarProps) {
  const { profile, firstName, initials } = useCsmProfile()

  return (
    <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
      <div className="flex items-center gap-3">
        <div
          className="w-11 h-11 rounded-[14px] grid place-items-center overflow-hidden flex-shrink-0"
          style={!profile.photo ? { background: 'var(--teale-gradient)' } : undefined}
        >
          {profile.photo ? (
            <img src={profile.photo} alt={profile.fullName} className="w-full h-full object-cover" />
          ) : (
            <span className="font-display font-semibold text-[16px] text-white">{initials}</span>
          )}
        </div>
        <div>
          <h1 className="font-display font-semibold text-[26px] leading-[1.1] tracking-[-0.01em] text-[#1A2433]">
            Bonjour, {firstName}
          </h1>
          <p className="text-[12.5px] text-ink-muted mt-0.5 capitalize">
            {dateLabel}
          </p>
        </div>
      </div>
      {actions && <div className="flex gap-2 flex-wrap">{actions}</div>}
    </div>
  )
}
