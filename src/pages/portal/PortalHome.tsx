import { Link } from 'react-router-dom'
import { ArrowRight, Calendar, CheckCircle2, Clock, AlertCircle, ListChecks, Sparkles, Package, BookOpen } from 'lucide-react'
import { differenceInDays, parseISO, isPast, isFuture } from 'date-fns'
import { usePortalClient } from '../../components/portal/usePortalClient'
import { useCatalogueKits } from '../../hooks/useCatalogueKits'
import { useCatalogueAteliers } from '../../hooks/useCatalogueAteliers'
import { useClients } from '../../hooks/useClients'
import { useAppToast } from '../../components/layout/Layout'
import { Card, CardContent } from '../../components/ui/card'
import { formatDate, formatDateTime, cn } from '../../lib/utils'
import type { ActionPlanItem } from '../../types'

function urgencyColor(item: ActionPlanItem): { dot: string; bg: string; label: string } {
  if (item.statut === 'fait') return { dot: 'bg-emerald-400', bg: 'bg-emerald-50',  label: 'Fait' }
  const due = parseISO(item.dateEcheance)
  if (isPast(due)) return { dot: 'bg-red-500', bg: 'bg-red-50', label: 'En retard' }
  const days = differenceInDays(due, new Date())
  if (days <= 7)  return { dot: 'bg-orange-400', bg: 'bg-orange-50', label: `J-${days}` }
  return { dot: 'bg-sky-400', bg: 'bg-white/50', label: `J-${days}` }
}

export default function PortalHome() {
  const client = usePortalClient()
  const { kits } = useCatalogueKits()
  const { ateliers } = useCatalogueAteliers()
  const { updateActionPlanItem } = useClients()
  const { addToast, celebrate } = useAppToast()

  if (!client) return null

  const allActions = client.actionPlan ?? []
  const todoActions = allActions.filter((a) => a.statut !== 'fait' && a.owner === 'Client')
  const sortedTodo = [...todoActions].sort((a, b) => a.dateEcheance.localeCompare(b.dateEcheance))
  const top3 = sortedTodo.slice(0, 3)

  const overdue = allActions.filter((a) => a.statut !== 'fait' && isPast(parseISO(a.dateEcheance))).length
  const upcoming = allActions.filter((a) => a.statut !== 'fait' && isFuture(parseISO(a.dateEcheance))).length
  const done = allActions.filter((a) => a.statut === 'fait').length

  const nextRdv = [...client.rdv]
    .filter((r) => r.statut === 'prévu' && isFuture(parseISO(r.date)))
    .sort((a, b) => a.date.localeCompare(b.date))[0]

  function handleMarkDone(item: ActionPlanItem) {
    updateActionPlanItem(client!.id, item.id, {
      statut: 'fait',
      dateRealisation: new Date().toISOString().split('T')[0],
    })
    addToast('Action marquée comme faite — bravo 🎉')
    celebrate({
      id: Math.random().toString(36).slice(2),
      type: 'recovery',
      message: '✨ Une action de plus dans la poche !',
      xp: 10,
    } as any)
  }

  return (
    <div className="animate-fade-in space-y-8">

      {/* Salutation */}
      <div>
        <p className="text-sm font-bold uppercase tracking-widest text-[#1A2433]">
          Bonjour 👋
        </p>
        <h2 className="font-display font-bold text-3xl text-ink-900 mt-1">
          Voici ce qui vous attend cette semaine
        </h2>
        <p className="text-ink-500 mt-1">
          Votre plan d'action et les ressources pour le mener à bien.
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon={<ListChecks className="h-4 w-4" />} label="À faire" value={todoActions.length} accent="bg-sky-100 text-sky-700" />
        <StatCard icon={<AlertCircle className="h-4 w-4" />} label="En retard" value={overdue} accent="bg-red-100 text-red-700" />
        <StatCard icon={<Clock className="h-4 w-4" />} label="À venir" value={upcoming} accent="bg-orange-100 text-orange-700" />
        <StatCard icon={<CheckCircle2 className="h-4 w-4" />} label="Faites" value={done} accent="bg-emerald-100 text-emerald-700" />
      </div>

      {/* Prochaines actions */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-bold text-xl text-ink-900 flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#1A2433]" />
            Vos prochaines actions
          </h3>
          <Link to={`/portail/${client.id}/plan`} className="text-sm font-bold text-[#1A2433] hover:underline flex items-center gap-1">
            Voir le plan complet <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {top3.length === 0 ? (
          <Card className="rounded-teale border border-teale-border bg-white shadow-sm">
            <CardContent className="p-8 text-center">
              <CheckCircle2 className="h-10 w-10 mx-auto text-emerald-400 mb-3" />
              <p className="font-display font-bold text-lg text-ink-900">Tout est à jour !</p>
              <p className="text-sm text-ink-500 mt-1">Aucune action en attente de votre côté. Profitez-en 🎉</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {top3.map((item) => {
              const urgency = urgencyColor(item)
              const linkedKits = (item.ressources?.kitIds ?? []).map((id) => kits.find((k) => k.id === id)).filter(Boolean)
              const linkedAteliers = (item.ressources?.atelierIds ?? []).map((id) => ateliers.find((a) => a.id === id)).filter(Boolean)
              return (
                <Card key={item.id} className={cn('rounded-teale border border-teale-border bg-white shadow-sm hover:shadow-md transition-all')}>
                  <CardContent className="p-5">
                    <div className="flex items-start gap-4 flex-wrap">
                      <div className={cn('h-3 w-3 rounded-full mt-2 shrink-0', urgency.dot)} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-bold', urgency.bg, urgency.dot.replace('bg-', 'text-').replace('-400', '-700').replace('-500', '-700'))}>
                            {urgency.label}
                          </span>
                          <span className="text-xs text-ink-300">Pour le {formatDate(item.dateEcheance)}</span>
                        </div>
                        <h4 className="font-display font-bold text-base text-ink-900 leading-tight">{item.titre}</h4>
                        {item.description && <p className="text-sm text-ink-500 mt-1">{item.description}</p>}

                        {/* Ressources */}
                        {(linkedKits.length > 0 || linkedAteliers.length > 0) && (
                          <div className="mt-3 flex flex-wrap gap-2">
                            {linkedKits.map((k) => (
                              <Link key={k!.id} to={`/portail/${client.id}/kits`} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-violet-50 text-xs font-bold text-violet-700 hover:bg-violet-100">
                                <Package className="h-3 w-3" />
                                {k!.titre}
                              </Link>
                            ))}
                            {linkedAteliers.map((a) => (
                              <Link key={a!.id} to={`/portail/${client.id}/ateliers`} className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-xs font-bold text-emerald-700 hover:bg-emerald-100">
                                <BookOpen className="h-3 w-3" />
                                {a!.titre}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>

                      <button
                        onClick={() => handleMarkDone(item)}
                        className="btn-secondary text-sm shrink-0"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Marquer fait
                      </button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </section>

      {/* Prochain RDV */}
      <section>
        <h3 className="font-display font-bold text-xl text-ink-900 flex items-center gap-2 mb-4">
          <Calendar className="h-5 w-5 text-[#1A2433]" />
          Prochain rendez-vous
        </h3>
        {nextRdv ? (
          <Card className="rounded-teale border border-teale-border bg-white shadow-sm">
            <CardContent className="p-5">
              <div className="flex items-start gap-4 flex-wrap">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0"
                  style={{ background: 'var(--teale-gradient-soft)' }}>
                  📅
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-display font-bold text-base text-ink-900">{nextRdv.objet}</p>
                  <p className="text-sm text-ink-500 mt-0.5">{nextRdv.type} · {formatDateTime(nextRdv.date)}</p>
                  {nextRdv.participants.length > 0 && (
                    <p className="text-xs text-ink-300 mt-2">Avec : {nextRdv.participants.join(', ')}</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="rounded-teale border border-teale-border bg-white shadow-sm">
            <CardContent className="p-6 text-center text-ink-300">
              <Calendar className="h-8 w-8 mx-auto mb-2 opacity-40" />
              <p className="text-sm">Aucun rendez-vous planifié.</p>
            </CardContent>
          </Card>
        )}
      </section>

      {/* Raccourcis ressources */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link to={`/portail/${client.id}/ateliers`} className="group">
          <Card className="rounded-teale border border-teale-border bg-white shadow-sm hover:shadow-md transition-all">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 flex items-center justify-center shrink-0">
                <BookOpen className="h-6 w-6 text-emerald-600" />
              </div>
              <div className="flex-1">
                <p className="font-display font-bold text-base text-ink-900">Demander un atelier</p>
                <p className="text-sm text-ink-500">Catalogue ateliers pour vos collaborateurs</p>
              </div>
              <ArrowRight className="h-4 w-4 text-ink-300 group-hover:text-[#1A2433] group-hover:translate-x-1 transition-all" />
            </CardContent>
          </Card>
        </Link>
        <Link to={`/portail/${client.id}/kits`} className="group">
          <Card className="rounded-teale border border-teale-border bg-white shadow-sm hover:shadow-md transition-all">
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-status-info-bg flex items-center justify-center shrink-0">
                <Package className="h-6 w-6 text-status-info" />
              </div>
              <div className="flex-1">
                <p className="font-display font-bold text-base text-ink-900">Knowledge Base RH</p>
                <p className="text-sm text-ink-500">Ressources, kits et actualités Teale</p>
              </div>
              <ArrowRight className="h-4 w-4 text-ink-300 group-hover:text-[#1A2433] group-hover:translate-x-1 transition-all" />
            </CardContent>
          </Card>
        </Link>
      </section>
    </div>
  )
}

function StatCard({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: number; accent: string }) {
  return (
    <Card className="rounded-teale border border-teale-border bg-white shadow-sm">
      <CardContent className="p-4">
        <div className="flex items-center gap-2">
          <div className={cn('w-8 h-8 rounded-xl flex items-center justify-center', accent)}>
            {icon}
          </div>
          <div>
            <p className="text-2xl font-display font-bold text-ink-900 leading-none">{value}</p>
            <p className="text-xs font-bold text-ink-500 mt-1">{label}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
