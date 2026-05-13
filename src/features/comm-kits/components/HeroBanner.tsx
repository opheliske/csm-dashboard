import type { ReactNode } from 'react'

interface HeroBannerProps {
  eyebrow: string
  title: string
  subtitle: string
  stats?: { label: string; value: string | number }[]
  actions?: ReactNode
  /** Background gradient ; par défaut, gradient signature Teale */
  gradient?: string
  emoji?: string
}

export function HeroBanner({
  eyebrow, title, subtitle, stats, actions,
  gradient = 'var(--teale-gradient)',
  emoji = '💧',
}: HeroBannerProps) {
  return (
    <section className="rounded-teale-lg p-6 md:p-8 relative overflow-hidden bg-white border border-teale-border">
      <div
        className="absolute -top-12 -right-12 w-56 h-56 rounded-full opacity-30 blur-3xl pointer-events-none"
        style={{ background: gradient }}
      />
      <div className="relative flex items-start gap-4 flex-wrap">
        <div
          className="w-14 h-14 rounded-2xl grid place-items-center text-3xl flex-shrink-0"
          style={{ background: gradient }}
        >
          {emoji}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted mb-1">
            {eyebrow}
          </p>
          <h1 className="font-display font-semibold text-[28px] tracking-[-0.01em] text-[#1A2433] leading-tight">
            {title}
          </h1>
          <p className="text-[13.5px] text-ink-soft mt-2 max-w-3xl">{subtitle}</p>
          {stats && stats.length > 0 && (
            <div className="mt-4 flex gap-4 text-xs text-ink-muted flex-wrap">
              {stats.map((s, i) => (
                <span key={i} className="inline-flex items-center gap-1">
                  {i > 0 && <span className="opacity-50">·</span>}
                  <strong className="text-[#1A2433]">{s.value}</strong> {s.label}
                </span>
              ))}
            </div>
          )}
        </div>
        {actions && <div className="flex items-center gap-2 flex-wrap">{actions}</div>}
      </div>
    </section>
  )
}
