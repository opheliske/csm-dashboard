import { Link } from 'react-router-dom'

interface MiniMissionProps {
  text: string
  xp?: number
  to?: string
  ctaLabel?: string
}

export function MiniMission({ text, xp = 50, to, ctaLabel = "C'est parti →" }: MiniMissionProps) {
  return (
    <div className="mini-mission-glow relative bg-[#1A2433] text-white rounded-teale p-[16px_18px] overflow-hidden">
      <div className="relative text-[10px] text-white/60 uppercase tracking-[0.08em] font-bold mb-2">
        Mission · +{xp} XP
      </div>
      <div className="relative font-display text-[15px] leading-snug mb-3">{text}</div>
      {to ? (
        <Link
          to={to}
          className="relative inline-block px-3 py-1.5 bg-white text-[#1A2433] rounded-full text-[11.5px] font-semibold no-underline hover:bg-white/90 transition-colors"
        >
          {ctaLabel}
        </Link>
      ) : (
        <span className="relative inline-block px-3 py-1.5 bg-white text-[#1A2433] rounded-full text-[11.5px] font-semibold">
          {ctaLabel}
        </span>
      )}
    </div>
  )
}
