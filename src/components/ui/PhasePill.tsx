import type { Phase } from '../../types'

const PHASE_CONFIG: Record<Phase, { emoji: string; bg: string; text: string }> = {
  Kickoff:    { emoji: '🚀', bg: 'bg-status-info-bg',   text: 'text-status-info' },
  Onboarding: { emoji: '🌱', bg: 'bg-status-notice-bg', text: 'text-status-notice' },
  Run:        { emoji: '⚡', bg: 'bg-status-run-bg',    text: 'text-status-run' },
  Renew:      { emoji: '♻️', bg: 'bg-status-risk-bg',   text: 'text-status-risk' },
}

interface PhasePillProps {
  phase: Phase
  className?: string
}

export function PhasePill({ phase, className = '' }: PhasePillProps) {
  const cfg = PHASE_CONFIG[phase]
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${cfg.bg} ${cfg.text} ${className}`}
    >
      {cfg.emoji} {phase}
    </span>
  )
}
