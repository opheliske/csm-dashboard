import type { Phase } from '../../types'

const PHASE_CONFIG: Record<Phase, { emoji: string; from: string; to: string; text: string }> = {
  Kickoff:    { emoji: '🚀', from: 'from-joy-pink-100',  to: 'to-joy-pink-200',   text: 'text-pink-700' },
  Onboarding: { emoji: '🌱', from: 'from-purple-100',    to: 'to-purple-200',     text: 'text-purple-700' },
  Run:        { emoji: '⚡', from: 'from-green-100',     to: 'to-green-200',      text: 'text-green-700' },
  Renew:      { emoji: '♻️', from: 'from-orange-100',    to: 'to-orange-200',     text: 'text-orange-700' },
}

interface PhasePillProps {
  phase: Phase
  className?: string
}

export function PhasePill({ phase, className = '' }: PhasePillProps) {
  const cfg = PHASE_CONFIG[phase]
  return (
    <span
      className={`
        inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase
        bg-gradient-to-r ${cfg.from} ${cfg.to} ${cfg.text} ${className}
      `}
    >
      {cfg.emoji} {phase}
    </span>
  )
}
