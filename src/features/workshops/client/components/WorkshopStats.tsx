import { Sparkles } from 'lucide-react'
import type { ClientWorkshopStats } from '../hooks/useWorkshopStats'
import type { WorkshopRecommendation } from '../hooks/useWorkshopRecommendation'

// =============================================================================
// WorkshopStats — 4 cellules + bannière recommandation
// =============================================================================

interface WorkshopStatsRowProps {
  stats: ClientWorkshopStats
}

export function WorkshopStatsRow({ stats }: WorkshopStatsRowProps) {
  const trendColor = stats.participantsTrend != null && stats.participantsTrend >= 0
    ? 'text-status-run'
    : 'text-status-risk'
  const trendArrow = stats.participantsTrend != null && stats.participantsTrend >= 0 ? '↑' : '↓'

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
      <StatCell num={stats.workshopsThisYear} unit="cette année" label="Ateliers réalisés" />
      <StatCell
        num={stats.totalParticipants}
        unit="collab."
        label="Participants au total"
        trend={stats.participantsTrend != null ? `${trendArrow} ${stats.participantsTrend > 0 ? '+' : ''}${stats.participantsTrend} % vs an dernier` : undefined}
        trendClass={trendColor}
      />
      <StatCell
        num={stats.averageRating != null ? stats.averageRating.toFixed(1).replace('.0', '') : '—'}
        unit={stats.averageRating != null ? '/5' : ''}
        label="Note moyenne"
      />
      <StatCell
        num={`${stats.quotaTotal - stats.quotaUsed}`}
        unit={`/${stats.quotaTotal}`}
        label="Quota annuel restant"
      />
    </div>
  )
}

function StatCell({
  num, unit, label, trend, trendClass,
}: {
  num: string | number
  unit?: string
  label: string
  trend?: string
  trendClass?: string
}) {
  return (
    <div className="bg-white border border-teale-border rounded-[14px] px-[18px] py-3.5">
      <div className="font-display font-semibold text-[24px] tracking-[-0.02em] leading-none text-[#1A2433]">
        {num}
        {unit && <span className="ml-1 text-[14px] text-ink-muted font-sans font-normal">{unit}</span>}
      </div>
      <div className="text-[11.5px] text-ink-muted font-medium mt-1.5">{label}</div>
      {trend && <div className={`text-[11px] font-semibold mt-1.5 ${trendClass ?? ''}`}>{trend}</div>}
    </div>
  )
}

// ─── Recommendation Banner ────────────────────────────────────────────────

interface RecommendationBannerProps {
  reco: WorkshopRecommendation
  onPick: () => void
}

export function RecommendationBanner({ reco, onPick }: RecommendationBannerProps) {
  return (
    <div
      className="relative overflow-hidden bg-[#1A2433] text-white rounded-2xl px-[22px] py-[18px] mb-6"
    >
      {/* Halo gradient décoratif */}
      <div
        aria-hidden
        className="absolute -top-[50%] -right-[10%] w-[300px] h-[300px] rounded-full opacity-40 pointer-events-none"
        style={{ background: 'var(--teale-gradient)', filter: 'blur(40px)' }}
      />
      <div className="relative grid grid-cols-[auto_1fr_auto] gap-4 items-center z-[1]">
        <div
          className="w-11 h-11 rounded-[14px] grid place-items-center text-[22px] flex-shrink-0"
          style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)' }}
        >
          <Sparkles className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/70 mb-1">
            Recommandé pour vous · basé sur vos données
          </p>
          <h3 className="font-display font-semibold text-[16px] leading-tight">
            {reco.workshop.title}
          </h3>
          <p className="text-[12.5px] text-white/75 mt-0.5">
            {reco.reason}{reco.context ? ` · ${reco.context}` : ''}
          </p>
        </div>
        <button
          type="button"
          onClick={onPick}
          className="bg-white text-[#1A2433] rounded-full px-3.5 py-2 text-[12.5px] font-semibold hover:bg-cream transition-colors flex-shrink-0 inline-flex items-center gap-1.5"
        >
          Demander cet atelier →
        </button>
      </div>
    </div>
  )
}

// ─── PageHeader ───────────────────────────────────────────────────────────

interface PageHeaderProps {
  onRequest: () => void
}

export function PageHeader({ onRequest }: PageHeaderProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-end mb-6">
      <div>
        <p className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-ink-muted">
          Vos ateliers collectifs
        </p>
        <h1 className="font-display font-semibold text-[32px] tracking-[-0.01em] text-[#1A2433] leading-tight mt-1">
          Animez vos collaborateurs
        </h1>
        <p className="text-[14px] text-ink-soft mt-2 max-w-3xl">
          Suivez vos ateliers en cours et découvrez le catalogue Teale 2025 pour proposer
          de nouveaux temps forts à vos équipes.
        </p>
      </div>
      <button
        type="button"
        onClick={onRequest}
        className="btn-primary justify-self-start sm:justify-self-end"
      >
        + Demander un atelier
      </button>
    </div>
  )
}
