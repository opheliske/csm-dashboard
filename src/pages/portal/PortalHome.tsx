import { Link } from 'react-router-dom'
import {
  ArrowRight, Calendar, CheckCircle2, ListChecks, CalendarRange,
  BookOpen, AlertCircle,
} from 'lucide-react'
import { format, parseISO, isPast, isFuture, differenceInDays } from 'date-fns'
import { fr } from 'date-fns/locale'
import { usePortalClient } from '../../components/portal/usePortalClient'
import { useClients } from '../../hooks/useClients'
import { useAnnualPlan } from '../../hooks/useAnnualPlan'
import { useAppToast } from '../../components/layout/Layout'
import { formatDateTime } from '../../lib/utils'
import {
  getQuarterStatus,
  ACTION_TYPE_ICON,
  QUARTER_PERIODS,
  getQuarterColors,
  MONTH_NAMES,
} from '../../features/planning/planningUtils'
import type { ActionPlanItem, PlannedAction, QuarterId } from '../../types'

// =============================================================================
// PortalHome — page d'accueil client
// Layout 2 colonnes : Planning en cours (gauche) | Actions + RDV (droite)
// =============================================================================

export default function PortalHome() {
  const client = usePortalClient()
  const { updateActionPlanItem } = useClients()
  const { getPlan } = useAnnualPlan()
  const { addToast } = useAppToast()

  if (!client) return null

  const base = `/portail/${client.id}`
  const today = new Date()
  const year = today.getFullYear()

  const plan = getPlan(client.id, year)
  const currentQuarterId = (['Q1', 'Q2', 'Q3', 'Q4'] as QuarterId[]).find(
    (q) => getQuarterStatus(q, year, today) === 'current'
  ) ?? 'Q1'
  const currentQuarter = plan.quarters.find((q) => q.id === currentQuarterId)
  const visibleQuarterActions = plan.actions
    .filter(
      (a) =>
        a.quarterId === currentQuarterId &&
        a.metadata?.visibleToClient !== false &&
        a.status !== 'done'
    )
    .sort((a, b) => (a.scheduledDate ?? '').localeCompare(b.scheduledDate ?? ''))
    .slice(0, 4)

  const todoActions = (client.actionPlan ?? []).filter(
    (a) => a.statut !== 'fait' && a.owner === 'Client'
  )
  const sortedTodo = [...todoActions].sort((a, b) =>
    a.dateEcheance.localeCompare(b.dateEcheance)
  )
  const top3Actions = sortedTodo.slice(0, 3)

  const nextRdvs = [...client.rdv]
    .filter((r) => r.statut === 'prévu' && isFuture(parseISO(r.date)))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3)

  function handleMarkDone(item: ActionPlanItem) {
    updateActionPlanItem(client!.id, item.id, {
      statut: 'fait',
      dateRealisation: new Date().toISOString().split('T')[0],
    })
    addToast('Action marquée comme faite — bravo 🎉')
  }

  return (
    <div className="animate-fade-in space-y-6">
      {/* ── Salutation + CTAs rapides ────────────────────────────────────── */}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">
            Bonjour 👋
          </p>
          <h2 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433] mt-1">
            Voici ce qui vous attend
          </h2>
        </div>

        <div className="flex gap-2 flex-wrap">
          <Link
            to={`${base}/ateliers`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-teale-border text-[13px] font-semibold text-[#1A2433] hover:shadow-teale hover:-translate-y-0.5 transition-all"
          >
            <BookOpen className="h-4 w-4 text-status-info" />
            Demander un atelier
          </Link>
          <Link
            to={`${base}/urgence`}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-status-risk-bg border border-status-risk text-[13px] font-semibold text-status-risk hover:shadow-teale hover:-translate-y-0.5 transition-all"
          >
            <AlertCircle className="h-4 w-4" />
            Accompagnement d'urgence
          </Link>
        </div>
      </div>

      {/* ── Layout 2 colonnes ────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        {/* Colonne gauche : Planning en cours */}
        <div>
          {currentQuarter && (
            <CurrentQuarterCard
              quarterId={currentQuarterId}
              themeName={currentQuarter.themeName}
              actions={visibleQuarterActions}
              clientId={client.id}
            />
          )}
        </div>

        {/* Colonne droite : Actions + RDV empilés */}
        <div className="space-y-6">
          {/* Prochaines actions */}
          <section>
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <h3 className="font-display font-semibold text-xl text-[#1A2433] flex items-center gap-2">
                <ListChecks className="h-5 w-5" />
                Vos prochaines actions
              </h3>
              {top3Actions.length > 0 && (
                <Link
                  to={`${base}/plan`}
                  className="text-[12.5px] font-semibold text-[#1A2433] hover:underline flex items-center gap-1"
                >
                  Voir tout
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}
            </div>

            {top3Actions.length === 0 ? (
              <div className="bg-white border border-teale-border rounded-teale p-6 text-center">
                <CheckCircle2 className="h-8 w-8 mx-auto text-status-run mb-2" />
                <p className="font-display font-semibold text-base text-[#1A2433]">Tout est à jour !</p>
                <p className="text-[12.5px] text-ink-muted mt-1">
                  Aucune action en attente de votre côté.
                </p>
              </div>
            ) : (
              <div className="bg-white border border-teale-border rounded-teale divide-y divide-teale-border">
                {top3Actions.map((item) => (
                  <ActionItemRow
                    key={item.id}
                    item={item}
                    onMarkDone={() => handleMarkDone(item)}
                  />
                ))}
              </div>
            )}
          </section>

          {/* Prochains RDV */}
          <section>
            <h3 className="font-display font-semibold text-xl text-[#1A2433] flex items-center gap-2 mb-3">
              <Calendar className="h-5 w-5" />
              Vos prochains rendez-vous
            </h3>
            {nextRdvs.length === 0 ? (
              <div className="bg-white border border-teale-border rounded-teale p-6 text-center">
                <Calendar className="h-7 w-7 mx-auto text-ink-muted mb-2" />
                <p className="text-[12.5px] text-ink-muted">Aucun rendez-vous planifié pour le moment.</p>
              </div>
            ) : (
              <div className="bg-white border border-teale-border rounded-teale divide-y divide-teale-border">
                {nextRdvs.map((rdv) => (
                  <RdvRow key={rdv.id} rdv={rdv} />
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

// =============================================================================
// Sous-composants
// =============================================================================

function CurrentQuarterCard({
  quarterId, themeName, actions, clientId,
}: {
  quarterId: QuarterId
  themeName: string
  actions: PlannedAction[]
  clientId: string
}) {
  const colors = getQuarterColors('current')
  return (
    <section>
      <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
        <h3 className="font-display font-semibold text-xl text-[#1A2433] flex items-center gap-2">
          <CalendarRange className="h-5 w-5" />
          Planning en cours
        </h3>
        <Link
          to={`/portail/${clientId}/planning`}
          className="text-[12.5px] font-semibold text-[#1A2433] hover:underline flex items-center gap-1"
        >
          Voir tout
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="bg-white border border-teale-border rounded-teale overflow-hidden">
        <div
          className="px-5 py-4 border-b border-teale-border"
          style={{ background: `linear-gradient(135deg, ${colors.bg}, white 80%)` }}
        >
          <div
            className="text-[11px] uppercase tracking-[0.1em] font-bold mb-1"
            style={{ color: colors.color }}
          >
            {quarterId} · {QUARTER_PERIODS[quarterId]} · En cours
          </div>
          <h4 className="font-display font-semibold text-[20px] text-[#1A2433] leading-tight">
            {themeName}
          </h4>
        </div>

        {actions.length === 0 ? (
          <div className="px-5 py-6 text-center text-ink-muted text-[13px]">
            Aucune action programmée à venir sur ce trimestre.
          </div>
        ) : (
          <div className="divide-y divide-teale-border">
            {actions.map((a) => (
              <QuarterActionRow key={a.id} action={a} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function QuarterActionRow({ action }: { action: PlannedAction }) {
  let dateLabel = MONTH_NAMES[action.month]
  if (action.scheduledDate) {
    try {
      const d = parseISO(action.scheduledDate)
      dateLabel = format(d, 'd MMM', { locale: fr })
    } catch { /* ignore */ }
  }
  return (
    <div className="flex items-center gap-3 px-5 py-3.5">
      <div className="w-9 h-9 rounded-xl bg-cream grid place-items-center flex-shrink-0 text-base">
        {ACTION_TYPE_ICON[action.type]}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-[13.5px] text-[#1A2433] leading-tight truncate">
          {action.name}
        </p>
        <p className="text-[11.5px] text-ink-muted mt-0.5">{dateLabel}</p>
      </div>
      {action.status === 'in-progress' && (
        <span className="status-pill notice shrink-0">
          <span className="dot" />
          En cours
        </span>
      )}
    </div>
  )
}

function ActionItemRow({
  item, onMarkDone,
}: {
  item: ActionPlanItem
  onMarkDone: () => void
}) {
  const due = parseISO(item.dateEcheance)
  const isOverdue = isPast(due)
  const days = differenceInDays(due, new Date())
  let pillTone: 'risk' | 'notice' | 'info' = 'info'
  let pillLabel = `J-${days}`
  if (isOverdue) {
    pillTone = 'risk'
    pillLabel = 'En retard'
  } else if (days <= 7) {
    pillTone = 'notice'
  }

  return (
    <div className="grid grid-cols-[1fr_auto] gap-3 px-5 py-4 items-start">
      <div className="min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span className={`status-pill ${pillTone}`}>
            <span className="dot" />
            {pillLabel}
          </span>
          <span className="text-[11.5px] text-ink-muted">
            Pour le {format(parseISO(item.dateEcheance), 'd MMM', { locale: fr })}
          </span>
        </div>
        <h4 className="font-semibold text-[14px] text-[#1A2433] leading-snug">{item.titre}</h4>
        {item.description && (
          <p className="text-[12.5px] text-ink-soft mt-1 line-clamp-2">{item.description}</p>
        )}
      </div>
      <button type="button" className="teale-btn" onClick={onMarkDone}>
        <CheckCircle2 className="h-3.5 w-3.5" />
        Fait
      </button>
    </div>
  )
}

function RdvRow({ rdv }: { rdv: { id: string; date: string; type: string; objet: string; participants: string[] } }) {
  return (
    <div className="flex items-start gap-3 px-5 py-4">
      <div className="w-12 text-center flex-shrink-0">
        {(() => {
          try {
            const d = parseISO(rdv.date)
            return (
              <>
                <div className="font-display text-[18px] font-semibold text-[#1A2433] leading-none">
                  {format(d, 'd', { locale: fr })}
                </div>
                <div className="text-[10px] uppercase tracking-wide text-ink-muted mt-0.5">
                  {format(d, 'MMM', { locale: fr })}
                </div>
              </>
            )
          } catch { return null }
        })()}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-[14px] text-[#1A2433] leading-tight">{rdv.objet}</p>
        <p className="text-[12px] text-ink-muted mt-0.5">
          {rdv.type} · {formatDateTime(rdv.date)}
        </p>
        {rdv.participants.length > 0 && (
          <p className="text-[11.5px] text-ink-muted mt-1 truncate">
            Avec : {rdv.participants.join(', ')}
          </p>
        )}
      </div>
    </div>
  )
}
