import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { parseISO, format, isAfter, differenceInDays } from 'date-fns'
import { fr } from 'date-fns/locale'
import { ArrowRight, Calendar } from 'lucide-react'
import { motion } from 'framer-motion'
import { JoyDrop, mapHealthToMood } from '../JoyDrop'
import { PhasePill } from '../ui/PhasePill'
import { joursAvantChurn, getChurnUrgency, getChurnNoticeDate } from '../../lib/utils'
import { useCatalogueKits } from '../../hooks/useCatalogueKits'
import { useCatalogueAteliers } from '../../hooks/useCatalogueAteliers'
import type { Client } from '../../types'
import {
  PHASE_ORDER, PHASE_WIDTH, PHASE_STYLE, EVENT_STYLE,
  calculatePositionPercent, type TimelineEvent,
} from './ClientTimelineCard'

const SANTE_PILL: Record<string, { label: string; style: string }> = {
  'Excellent':     { label: '💖 Client modèle',   style: 'bg-emerald-100 text-emerald-700' },
  'Bon':           { label: '😊 Tout va bien',     style: 'bg-sky-100 text-sky-700' },
  'À surveiller':  { label: '👀 À surveiller',     style: 'bg-amber-100 text-amber-700' },
  'À risque':      { label: '😢 Action urgente',   style: 'bg-red-100 text-red-700' },
}

function getContextualInfo(client: Client): string {
  const today = new Date()
  const nextRdv = client.rdv
    .filter((r) => r.statut === 'prévu' && isAfter(parseISO(r.date), today))
    .sort((a, b) => a.date.localeCompare(b.date))[0]
  if (nextRdv) {
    const days = differenceInDays(parseISO(nextRdv.date), today)
    if (days === 0) return `${nextRdv.type} aujourd'hui !`
    if (days === 1) return `${nextRdv.type} demain`
    if (days <= 14) return `${nextRdv.type} dans ${days} jours`
  }
  const lastNote = client.notes.length ? client.notes[client.notes.length - 1] : null
  if (lastNote) {
    const days = differenceInDays(today, parseISO(lastNote.date))
    if (days === 0) return 'Note ajoutée aujourd\'hui'
    return `Aucune activité depuis ${days}j`
  }
  const jours = joursAvantChurn(client)
  return `J-${jours} avant churn notice`
}

function TodayDot({ position }: { position: number }) {
  return (
    <div
      className="absolute inset-y-0 z-20 pointer-events-none"
      style={{ left: `${position}%`, transform: 'translateX(-50%)' }}
    >
      <div className="absolute top-0 left-1/2 -translate-x-1/2 rounded px-1 py-0.5 text-[8px] font-bold bg-joy-pink-500 text-white whitespace-nowrap">
        AUJOURD'HUI
      </div>
      <div
        className="absolute left-1/2 -translate-x-1/2 inset-y-0 w-px"
        style={{ background: 'linear-gradient(to bottom, transparent 0%, #FF6B8A 30%, #FF6B8A 70%, transparent 100%)' }}
      />
    </div>
  )
}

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
      <div className={`h-3 w-3 rounded-full border-2 border-white shadow-sm cursor-default
        transition-transform duration-150 group-hover:scale-125
        ${event.status === 'past' ? 'bg-slate-300' : s.bg}`}
      />
      <div className={`absolute left-1/2 -translate-x-1/2 z-30 pointer-events-none
        invisible group-hover:visible
        ${event.status === 'future' ? 'bottom-full mb-2' : 'top-full mt-2'}`}
      >
        <div className="glass-card rounded-xl shadow-lg px-2.5 py-2 text-xs whitespace-nowrap border border-white/80">
          <p className="font-bold text-ink-900">{s.label}</p>
          <p className="text-ink-500">{event.title}</p>
          <p className="text-ink-300">{format(event.date, 'dd MMM yyyy', { locale: fr })}</p>
        </div>
      </div>
    </div>
  )
}

interface JoyClientCardProps {
  client: Client
}

export function JoyClientCard({ client }: JoyClientCardProps) {
  const { getKit }     = useCatalogueKits()
  const { getAtelier } = useCatalogueAteliers()

  const today         = useMemo(() => new Date(), [])
  const startDate     = useMemo(() => parseISO(client.dateDebutContrat), [client.dateDebutContrat])
  const endDate       = useMemo(() => parseISO(client.dateFinContrat),   [client.dateFinContrat])
  const jours         = joursAvantChurn(client)
  const urgency       = getChurnUrgency(jours)
  const currentPhaseIdx = PHASE_ORDER.indexOf(client.phaseActuelle)

  const events = useMemo((): TimelineEvent[] => {
    const all: TimelineEvent[] = []
    client.rdv.forEach((r) => {
      const d = parseISO(r.date)
      all.push({ id: r.id, date: d, type: 'rdv', title: r.objet, status: r.statut === 'prévu' ? 'future' : 'past' })
    })
    client.kitsPartages.forEach((kp) => {
      const d = parseISO(kp.datePartage)
      const kit = getKit(kp.kitId)
      all.push({ id: kp.id, date: d, type: 'kit', title: kit?.titre ?? 'Kit partagé', status: isAfter(d, today) ? 'future' : 'past' })
    })
    client.ateliers.forEach((a) => {
      const d = parseISO(a.dateProgrammee)
      const atelier = getAtelier(a.atelierId)
      all.push({ id: a.id, date: d, type: 'atelier', title: atelier?.titre ?? 'Atelier', status: a.statut === 'prévu' ? 'future' : 'past' })
    })
    client.opportunitesUpsell.forEach((u) => {
      const d = parseISO(u.dateCreation)
      all.push({ id: u.id, date: d, type: 'upsell', title: u.titre, status: u.statut === 'en_cours' ? 'future' : 'past' })
    })
    return all
  }, [client, today, getKit, getAtelier])

  const visibleEvents = events.filter((e) => {
    const p = calculatePositionPercent(e.date, startDate, endDate)
    return p >= 0 && p <= 100
  })
  const futureEvents  = visibleEvents.filter((e) => e.status === 'future')
  const pastEvents    = visibleEvents.filter((e) => e.status === 'past')
  const todayPos      = calculatePositionPercent(today, startDate, endDate)
  const showToday     = todayPos >= 0 && todayPos <= 100

  const mood = mapHealthToMood(client.santeActuelle)
  const santePill = SANTE_PILL[client.santeActuelle]
  const contextInfo = getContextualInfo(client)

  const churnBadgeStyle = {
    red:     'bg-red-100 text-red-700',
    orange:  'bg-amber-100 text-amber-700',
    neutral: 'bg-slate-100 text-slate-600',
  }[urgency]

  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: '0 8px 32px rgba(255,107,138,0.12)' }}
      className="glass-card rounded-3xl shadow-sm overflow-hidden"
    >
      {/* ── HEADER ──────────────────────────────────────────────────────────── */}
      <div className="flex items-start gap-4 p-5 pb-0">
        {/* JoyDrop mascotte */}
        <div className="shrink-0 mt-1">
          <JoyDrop mood={mood} size={56} animate={false} />
        </div>

        {/* Infos client */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <Link
              to={`/client/${client.id}`}
              className="font-display font-bold text-lg text-ink-900 hover:text-joy-pink-500 transition-colors leading-tight"
            >
              {client.nom}
            </Link>
            <PhasePill phase={client.phaseActuelle} />
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${santePill.style}`}>
              {santePill.label}
            </span>
          </div>
          <p className="mt-0.5 text-sm text-ink-300 font-medium truncate">
            {client.secteur}
            <span className="mx-1.5">·</span>
            {client.nbCollaborateurs.toLocaleString('fr-FR')} collaborateurs
          </p>
          <p className="text-xs text-ink-300 mt-0.5 italic">{contextInfo}</p>
        </div>

        {/* Churn countdown */}
        <div className="shrink-0 text-right">
          <span className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-2xl text-sm font-bold ${churnBadgeStyle}`}>
            <Calendar className="h-3.5 w-3.5" />
            {jours < 0 ? `Notice J+${Math.abs(jours)}` : `J-${jours}`}
          </span>
        </div>
      </div>

      {/* ── TIMELINE ────────────────────────────────────────────────────────── */}
      <div className="hidden md:block px-5">
        <div className="relative pt-8 pb-10">
          {/* Phase bar */}
          <div className="flex h-2 rounded-full overflow-hidden">
            {PHASE_ORDER.map((phase, i) => {
              const isPast   = i < currentPhaseIdx
              const isActive = i === currentPhaseIdx
              const s = PHASE_STYLE[phase]
              return (
                <div
                  key={phase}
                  className={`transition-all duration-300 ${isActive ? s.active : isPast ? s.past : s.future}`}
                  style={{ width: `${PHASE_WIDTH[phase]}%` }}
                />
              )
            })}
          </div>
          {/* Phase labels */}
          <div className="hidden lg:flex mt-1.5">
            {PHASE_ORDER.map((phase, i) => {
              const isActive = i === currentPhaseIdx
              const s = PHASE_STYLE[phase]
              return (
                <div key={phase} className="overflow-hidden" style={{ width: `${PHASE_WIDTH[phase]}%` }}>
                  <span className={`text-[10px] font-bold uppercase tracking-wide truncate block
                    ${isActive ? s.labelActive : 'text-slate-300'}`}>
                    {isActive ? `● ${phase}` : phase}
                  </span>
                </div>
              )
            })}
          </div>
          {showToday && <TodayDot position={todayPos} />}
          {futureEvents.map((e) => (
            <EventDot key={e.id} event={e} position={calculatePositionPercent(e.date, startDate, endDate)} />
          ))}
          {pastEvents.map((e) => (
            <EventDot key={e.id} event={e} position={calculatePositionPercent(e.date, startDate, endDate)} />
          ))}
        </div>
      </div>

      {/* ── FOOTER ──────────────────────────────────────────────────────────── */}
      <div className="flex items-center justify-between gap-4 px-5 pt-3 pb-4 border-t border-white/50">
        <div className="hidden md:flex items-center gap-3 flex-wrap">
          {(Object.entries(EVENT_STYLE) as [string, { dot: string; label: string }][]).map(([type, s]) => (
            <span key={type} className="flex items-center gap-1 text-xs text-ink-300 font-medium">
              <span className={`h-2 w-2 rounded-full ${s.dot}`} />
              {s.label}
            </span>
          ))}
        </div>
        <div className="flex items-center gap-3 ml-auto">
          <span className="text-xs text-ink-300 whitespace-nowrap">
            {pastEvents.length} réalisée{pastEvents.length !== 1 ? 's' : ''}
            <span className="mx-1">·</span>
            {futureEvents.length} à venir
          </span>
          <Link
            to={`/client/${client.id}`}
            className="flex items-center gap-1 text-xs font-bold text-joy-pink-500 hover:text-joy-pink-600 transition-colors whitespace-nowrap"
          >
            Voir la fiche
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
