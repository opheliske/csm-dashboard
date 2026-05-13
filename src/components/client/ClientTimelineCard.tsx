import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Clock, AlertTriangle, ArrowRight, Calendar } from 'lucide-react'
import { parseISO, isAfter, differenceInDays, format } from 'date-fns'
import { fr } from 'date-fns/locale'
import {
  cn, joursAvantChurn, getChurnUrgency, getChurnNoticeDate, formatDate,
} from '../../lib/utils'
import { useCatalogueKits } from '../../hooks/useCatalogueKits'
import { useCatalogueAteliers } from '../../hooks/useCatalogueAteliers'
import type { Client, Phase } from '../../types'

// ─── Types ─────────────────────────────────────────────────────────────────────

export type TimelineEventType = 'rdv' | 'atelier' | 'kit' | 'upsell'

export interface TimelineEvent {
  id: string
  date: Date
  type: TimelineEventType
  title: string
  status: 'past' | 'future'
  urgent?: boolean
}

// ─── Config ────────────────────────────────────────────────────────────────────

// Inline CSS gradients keyed by name hash — avoids Tailwind purge on dynamic classes
const GRADIENTS: [string, string][] = [

  ['#6366f1', '#9333ea'],
  ['#3b82f6', '#06b6d4'],
  ['#8b5cf6', '#ec4899'],
  ['#10b981', '#14b8a6'],
  ['#f97316', '#f59e0b'],
  ['#f43f5e', '#ec4899'],
  ['#0ea5e9', '#3b82f6'],
  ['#d946ef', '#8b5cf6'],
]

export const PHASE_ORDER: Phase[] = ['Kickoff', 'Onboarding', 'Run', 'Renew']

// Proportional widths (%) — approximate typical CSM phase durations summing to 100
export const PHASE_WIDTH: Record<Phase, number> = {
  Kickoff: 8,
  Onboarding: 17,
  Run: 50,
  Renew: 25,
}

export const PHASE_STYLE: Record<Phase, {
  active: string; past: string; future: string
  labelActive: string; labelPast: string
}> = {
  Kickoff: {
    active: 'bg-blue-500', past: 'bg-blue-400',
    future: 'bg-blue-100 dark:bg-blue-900/20',
    labelActive: 'text-blue-700 dark:text-blue-400',
    labelPast: 'text-blue-300 dark:text-blue-700',
  },
  Onboarding: {
    active: 'bg-purple-500', past: 'bg-purple-400',
    future: 'bg-purple-100 dark:bg-purple-900/20',
    labelActive: 'text-purple-700 dark:text-purple-400',
    labelPast: 'text-purple-300 dark:text-purple-700',
  },
  Run: {
    active: 'bg-emerald-500', past: 'bg-emerald-400',
    future: 'bg-emerald-100 dark:bg-emerald-900/20',
    labelActive: 'text-emerald-700 dark:text-emerald-400',
    labelPast: 'text-emerald-300 dark:text-emerald-700',
  },
  Renew: {
    active: 'bg-orange-500', past: 'bg-orange-400',
    future: 'bg-orange-100 dark:bg-orange-900/20',
    labelActive: 'text-orange-700 dark:text-orange-400',
    labelPast: 'text-orange-300 dark:text-orange-700',
  },
}

export const EVENT_STYLE: Record<TimelineEventType, { bg: string; dot: string; label: string }> = {
  rdv:     { bg: 'bg-sky-500',     dot: 'bg-sky-500',     label: 'RDV'      },
  atelier: { bg: 'bg-purple-500',  dot: 'bg-purple-500',  label: 'Atelier'  },
  kit:     { bg: 'bg-emerald-500', dot: 'bg-emerald-500', label: 'Kit com.' },
  upsell:  { bg: 'bg-orange-500',  dot: 'bg-orange-500',  label: 'Upsell'   },
}

// Badge de phase dans le header (rounded-full comme demandé)
const PHASE_BADGE: Record<Phase, string> = {
  Kickoff:    'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300',
  Onboarding: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300',
  Run:        'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
  Renew:      'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300',
}

const SANTE_BADGE = {
  Excellent:      { badge: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300', dot: 'bg-emerald-600' },
  Bon:            { badge: 'bg-sky-100 text-sky-700 dark:bg-sky-900/30 dark:text-sky-300', dot: 'bg-sky-600' },
  'À surveiller': { badge: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300', dot: 'bg-amber-600' },
  'À risque':     { badge: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300', dot: 'bg-red-600' },
}

const CHURN_STYLE = {
  red:     'bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400',
  orange:  'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-400',
  neutral: 'bg-slate-50 border-slate-200 text-slate-600 dark:bg-slate-800/50 dark:border-slate-700 dark:text-slate-400',
}

// ─── Utilities ─────────────────────────────────────────────────────────────────

function nameGradient(name: string): React.CSSProperties {
  const hash = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const [from, to] = GRADIENTS[hash % GRADIENTS.length]
  return { background: `linear-gradient(135deg, ${from}, ${to})` }
}

export function calculatePositionPercent(date: Date, start: Date, end: Date): number {
  const total = end.getTime() - start.getTime()
  const elapsed = date.getTime() - start.getTime()
  return (elapsed / total) * 100
}

// ─── EventDot ──────────────────────────────────────────────────────────────────

function EventDot({ event, position }: { event: TimelineEvent; position: number }) {
  const s = EVENT_STYLE[event.type]
  return (
    <div
      className="absolute group z-10"
      style={{
        left: `${position}%`,
        transform: 'translateX(-50%)',
        ...(event.status === 'future' ? { top: '2px' } : { bottom: '2px' }),
      }}
    >
      {/* Dot */}
      <div className={cn(
        'h-3 w-3 rounded-full border-2 border-white shadow-sm cursor-default',
        'transition-transform duration-150 group-hover:scale-125',
        event.status === 'past' ? 'bg-slate-400 dark:bg-slate-600' : s.bg,
        event.urgent && 'ring-2 ring-red-400 ring-offset-1',
      )} />

      {/* Tooltip */}
      <div className={cn(
        'absolute left-1/2 -translate-x-1/2 z-30 pointer-events-none',
        'invisible group-hover:visible',
        event.status === 'future' ? 'bottom-full mb-2' : 'top-full mt-2',
      )}>
        <div className="bg-popover border rounded-lg shadow-lg px-2.5 py-2 text-xs whitespace-nowrap">
          <div className="flex items-center gap-1.5 mb-1">
            <span className={cn('h-1.5 w-1.5 rounded-full shrink-0', event.status === 'past' ? 'bg-slate-400' : s.bg)} />
            <span className="font-semibold text-foreground">{s.label}</span>
            {event.urgent && <span className="text-red-500 font-bold">⚡</span>}
          </div>
          <p className="text-foreground max-w-[200px] truncate">{event.title}</p>
          <p className="text-muted-foreground mt-0.5">{format(event.date, 'dd MMM yyyy', { locale: fr })}</p>
        </div>
        {/* Tooltip arrow */}
        <div className={cn(
          'absolute left-1/2 -translate-x-1/2 border-4 border-transparent',
          event.status === 'future'
            ? 'top-full border-t-border'
            : 'bottom-full border-b-border',
        )} />
      </div>
    </div>
  )
}

// ─── TodayMarker ───────────────────────────────────────────────────────────────

function TodayMarker({ position }: { position: number }) {
  return (
    <div
      className="absolute inset-y-0 z-20 pointer-events-none"
      style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
    >
      {/* Label "AUJOURD'HUI" */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 rounded px-1.5 py-0.5 text-[9px] font-bold tracking-wide bg-red-500 text-white whitespace-nowrap shadow-sm">
        AUJOURD'HUI
      </div>

      {/* Gradient vertical line */}
      <div className="absolute left-1/2 -translate-x-1/2 inset-y-0 w-px"
        style={{ background: 'linear-gradient(to bottom, transparent 0%, #f87171 30%, #ef4444 50%, #f87171 70%, transparent 100%)' }}
      />

      {/* Pulse dot at bar level — top: 40px (pt-10) - 8px (half of h-4) = 32px, +1px for h-2 bar center */}
      <div className="absolute left-1/2 -translate-x-1/2" style={{ top: '33px' }}>
        <div className="relative h-4 w-4 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full bg-red-500/50 animate-ping" />
          <div className="relative h-4 w-4 rounded-full bg-red-500 flex items-center justify-center shadow-md">
            <div className="h-2 w-2 rounded-full bg-white" />
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Main component ────────────────────────────────────────────────────────────

interface ClientTimelineCardProps {
  client: Client
}

export function ClientTimelineCard({ client }: ClientTimelineCardProps) {
  const { getKit } = useCatalogueKits()
  const { getAtelier } = useCatalogueAteliers()

  const today = useMemo(() => new Date(), [])
  const startDate = useMemo(() => parseISO(client.dateDebutContrat), [client.dateDebutContrat])
  const endDate   = useMemo(() => parseISO(client.dateFinContrat),   [client.dateFinContrat])

  const jours    = joursAvantChurn(client)
  const urgency  = getChurnUrgency(jours)
  const gradient = nameGradient(client.nom)

  const currentPhaseIdx = PHASE_ORDER.indexOf(client.phaseActuelle)
  const churnNoticeDate = getChurnNoticeDate(client)

  // ── Aggregate events ────────────────────────────────────────────────────────
  const events = useMemo((): TimelineEvent[] => {
    const all: TimelineEvent[] = []

    client.rdv.forEach((r) => {
      const d = parseISO(r.date)
      all.push({
        id: r.id, date: d, type: 'rdv', title: r.objet,
        status: r.statut === 'prévu' ? 'future' : 'past',
        urgent: r.statut === 'prévu' && isAfter(d, today) && differenceInDays(d, today) <= 7,
      })
    })

    client.kitsPartages.forEach((kp) => {
      const d = parseISO(kp.datePartage)
      const kit = getKit(kp.kitId)
      all.push({
        id: kp.id, date: d, type: 'kit', title: kit?.title ?? 'Kit partagé',
        status: isAfter(d, today) ? 'future' : 'past',
      })
    })

    client.ateliers.forEach((a) => {
      const d = parseISO(a.dateProgrammee)
      const atelier = getAtelier(a.atelierId)
      all.push({
        id: a.id, date: d, type: 'atelier', title: atelier?.titre ?? 'Atelier',
        status: a.statut === 'prévu' ? 'future' : 'past',
        urgent: a.statut === 'prévu' && isAfter(d, today) && differenceInDays(d, today) <= 14,
      })
    })

    client.opportunitesUpsell.forEach((u) => {
      const d = parseISO(u.dateCreation)
      all.push({
        id: u.id, date: d, type: 'upsell', title: u.titre,
        status: u.statut === 'en_cours' ? 'future' : 'past',
      })
    })

    return all
  }, [client, today, getKit, getAtelier])

  // Only show events within [0, 100]%
  const visibleEvents = events.filter((e) => {
    const p = calculatePositionPercent(e.date, startDate, endDate)
    return p >= 0 && p <= 100
  })

  const futureEvents = visibleEvents.filter((e) => e.status === 'future')
  const pastEvents   = visibleEvents.filter((e) => e.status === 'past')

  const todayPos = calculatePositionPercent(today, startDate, endDate)
  const showToday = todayPos >= 0 && todayPos <= 100

  // Next upcoming event (for mobile view)
  const nextEvent = futureEvents
    .filter((e) => isAfter(e.date, today))
    .sort((a, b) => a.date.getTime() - b.date.getTime())[0]
  const daysToNext = nextEvent ? differenceInDays(nextEvent.date, today) : null

  const santeConf = SANTE_BADGE[client.santeActuelle]

  return (
    <div className="rounded-2xl border bg-card shadow-sm hover:shadow-md transition-shadow duration-300">

      {/* ── HEADER ─────────────────────────────────────────────────────────── */}
      <div className="flex items-start justify-between gap-4 p-6 pb-0">
        {/* Left */}
        <div className="flex items-start gap-4 min-w-0">
          {/* Avatar */}
          <div
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white font-bold text-xl shadow-sm"
            style={gradient}
            aria-hidden
          >
            {client.nom.charAt(0)}
          </div>

          <div className="min-w-0">
            {/* Row 1: name + badges */}
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to={`/client/${client.id}`}
                className="text-lg font-bold hover:text-primary transition-colors leading-tight"
              >
                {client.nom}
              </Link>
              <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-semibold', PHASE_BADGE[client.phaseActuelle])}>
                {client.phaseActuelle}
              </span>
              <span className={cn('flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold', santeConf.badge)}>
                <span className={cn('h-1.5 w-1.5 rounded-full', santeConf.dot)} />
                {client.santeActuelle}
              </span>
            </div>
            {/* Row 2: meta */}
            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400 truncate">
              {client.secteur}
              <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
              {client.nbCollaborateurs.toLocaleString('fr-FR')} collaborateurs
              <span className="mx-1.5 text-slate-300 dark:text-slate-600">·</span>
              {formatDate(client.dateDebutContrat)} → {formatDate(client.dateFinContrat)}
            </p>
          </div>
        </div>

        {/* Right: churn countdown */}
        <div className="shrink-0 text-right">
          <div className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold',
            CHURN_STYLE[urgency],
          )}>
            <Clock className="h-3.5 w-3.5 shrink-0" />
            {jours < 0
              ? `Notice dépassée (${Math.abs(jours)}j)`
              : `J-${jours} avant churn`}
          </div>
          <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
            Notice : {format(churnNoticeDate, 'dd MMM yyyy', { locale: fr })}
          </p>
        </div>
      </div>

      {/* ── TIMELINE (md+) ──────────────────────────────────────────────────── */}
      <div className="hidden md:block px-6">
        {/* Container: relative avec padding haut/bas pour les événements */}
        <div className="relative pt-10 pb-12">

          {/* Phase bar */}
          <div className="flex h-2 rounded-full overflow-hidden">
            {PHASE_ORDER.map((phase, i) => {
              const isPast   = i < currentPhaseIdx
              const isActive = i === currentPhaseIdx
              const s = PHASE_STYLE[phase]
              return (
                <div
                  key={phase}
                  className={cn(
                    'transition-all duration-300',
                    isActive ? s.active : isPast ? s.past : s.future,
                  )}
                  style={{ width: `${PHASE_WIDTH[phase]}%` }}
                />
              )
            })}
          </div>

          {/* Phase labels — desktop only */}
          <div className="hidden lg:flex mt-1.5">
            {PHASE_ORDER.map((phase, i) => {
              const isPast   = i < currentPhaseIdx
              const isActive = i === currentPhaseIdx
              const s = PHASE_STYLE[phase]
              return (
                <div
                  key={phase}
                  className="overflow-hidden"
                  style={{ width: `${PHASE_WIDTH[phase]}%` }}
                >
                  <span className={cn(
                    'text-[10px] font-semibold uppercase tracking-wide truncate block',
                    isActive ? s.labelActive : isPast ? s.labelPast : 'text-slate-300 dark:text-slate-700',
                  )}>
                    {isActive ? `● ${phase} (actuel)` : phase}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Today marker */}
          {showToday && <TodayMarker position={todayPos} />}

          {/* Future events — above bar (top: 2px) */}
          {futureEvents.map((evt) => {
            const pos = calculatePositionPercent(evt.date, startDate, endDate)
            return <EventDot key={evt.id} event={evt} position={pos} />
          })}

          {/* Past events — below bar (bottom: 2px) */}
          {pastEvents.map((evt) => {
            const pos = calculatePositionPercent(evt.date, startDate, endDate)
            return <EventDot key={evt.id} event={evt} position={pos} />
          })}
        </div>
      </div>

      {/* ── MOBILE simple view ───────────────────────────────────────────────── */}
      <div className="md:hidden px-6 pt-4 pb-2">
        {daysToNext !== null ? (
          <div className="flex items-center gap-2 rounded-lg bg-muted/50 px-3 py-2 text-sm">
            <Calendar className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-muted-foreground">Prochaine action dans</span>
            <span className="font-semibold">{daysToNext}j</span>
            <span className="text-muted-foreground truncate">— {nextEvent!.title}</span>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Aucune action à venir planifiée</p>
        )}
      </div>

      {/* ── FOOTER ─────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4 px-6 pt-4 pb-5 border-t border-slate-100 dark:border-slate-800">
        {/* Légende */}
        <div className="hidden md:flex items-center gap-4 flex-wrap">
          {(Object.entries(EVENT_STYLE) as [TimelineEventType, typeof EVENT_STYLE[TimelineEventType]][]).map(([type, s]) => (
            <span key={type} className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className={cn('h-2 w-2 rounded-full', s.dot)} />
              {s.label}
            </span>
          ))}
          <span className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            Aujourd'hui
          </span>
        </div>

        {/* Droite */}
        <div className="flex items-center gap-3 ml-auto">
          {client.santeActuelle === 'À risque' && (
            <span className="hidden sm:flex items-center gap-1 rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-2.5 py-1 text-xs font-semibold text-red-700 dark:text-red-400">
              <AlertTriangle className="h-3.5 w-3.5" />
              Action CSM recommandée
            </span>
          )}
          <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
            {pastEvents.length} réalisée{pastEvents.length !== 1 ? 's' : ''}
            <span className="mx-1">·</span>
            {futureEvents.length} à venir
          </span>
          <Link
            to={`/client/${client.id}`}
            className="flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 transition-colors whitespace-nowrap"
          >
            Voir la fiche
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </div>
  )
}
