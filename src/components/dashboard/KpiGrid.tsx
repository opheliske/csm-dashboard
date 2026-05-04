import { useState, useRef, useEffect } from 'react'
import { Info } from 'lucide-react'
import { cn } from '../../lib/utils'

type KpiTone = 'success' | 'danger' | 'warn' | 'info'

interface KpiCardProps {
  label: string
  value: number | string
  trend: string
  tone: KpiTone
  trendTone?: KpiTone
  alert?: boolean
  tooltip?: React.ReactNode
}

const DOT_COLOR: Record<KpiTone, string> = {
  success: '#2F8F5C',
  danger:  '#C0392B',
  warn:    '#B8841C',
  info:    '#2F6F8F',
}

const TREND_COLOR: Record<KpiTone, string> = {
  success: 'text-status-run',
  danger:  'text-status-risk',
  warn:    'text-status-notice',
  info:    'text-status-info',
}

function KpiCard({ label, value, trend, tone, trendTone, alert, tooltip }: KpiCardProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  // Ferme le tooltip au clic en dehors
  useEffect(() => {
    if (!open) return
    function handleDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', handleDocClick)
    return () => document.removeEventListener('mousedown', handleDocClick)
  }, [open])

  return (
    <div
      ref={ref}
      className={cn(
        'relative bg-white rounded-teale border border-teale-border p-[18px_20px] cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-teale',
        alert && 'border-status-risk-bg'
      )}
      style={alert ? { background: 'linear-gradient(135deg, #FFF, #FDF0EE)' } : undefined}
      onMouseEnter={() => tooltip && setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <div className="flex items-center gap-1.5 mb-2.5 text-xs text-ink-soft font-medium">
        <span className="kpi-label-dot" style={{ background: DOT_COLOR[tone] }} />
        {label}
        {tooltip && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setOpen((v) => !v) }}
            className="text-ink-muted hover:text-[#1A2433] -my-1"
            aria-label={`Détails ${label}`}
          >
            <Info className="h-3 w-3" />
          </button>
        )}
      </div>
      <div className="font-display text-[32px] font-semibold leading-none tracking-[-0.02em] mb-1.5 text-[#1A2433]">
        {value}
      </div>
      <div className={cn('text-[11.5px] font-medium', trendTone ? TREND_COLOR[trendTone] : 'text-ink-muted')}>
        {trend}
      </div>

      {tooltip && open && (
        <div
          role="tooltip"
          className="absolute top-full left-2 right-2 mt-2 z-20 bg-[#1A2433] text-white rounded-xl px-3.5 py-3 text-[12px] leading-relaxed shadow-teale"
        >
          {tooltip}
        </div>
      )}
    </div>
  )
}

interface KpiGridProps {
  total: number
  atRisk: number
  churnSoon: number
  upsellCount: number
  upsellAmountK: number
}

export function KpiGrid({ total, atRisk, churnSoon, upsellCount, upsellAmountK }: KpiGridProps) {
  return (
    <div className="grid grid-cols-2 gap-3 mb-6 lg:grid-cols-4">
      <KpiCard
        label="Clients suivis"
        value={total}
        trend={`${total} compte${total > 1 ? 's' : ''} en accompagnement`}
        tone="success"
      />
      <KpiCard
        label="À risque"
        value={atRisk}
        trend="action immédiate"
        tone="danger"
        trendTone="danger"
        alert={atRisk > 0}
        tooltip={
          <>
            <p className="font-semibold mb-1">Comment c'est calculé</p>
            <p className="text-white/80">
              Health-score ≤ 40 OU note CSM signalant un risque de churn.
            </p>
          </>
        }
      />
      <KpiCard label="Churn < 30j" value={churnSoon} trend="à prioriser" tone="warn" />
      <KpiCard
        label="Upsell en cours"
        value={upsellCount}
        trend={`+${upsellAmountK} k€ en vue`}
        tone="success"
        trendTone="success"
      />
    </div>
  )
}
