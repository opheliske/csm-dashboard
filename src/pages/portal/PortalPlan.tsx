import { useState } from 'react'
import { CheckCircle2, Clock, ListChecks, Package, BookOpen, User, UserCog, RotateCcw } from 'lucide-react'
import { differenceInDays, parseISO, isPast } from 'date-fns'
import { Link } from 'react-router-dom'
import { usePortalClient } from '../../components/portal/usePortalClient'
import { useClients } from '../../hooks/useClients'
import { useCatalogueKits } from '../../hooks/useCatalogueKits'
import { useCatalogueAteliers } from '../../hooks/useCatalogueAteliers'
import { useAppToast } from '../../components/layout/Layout'
import { Card, CardContent } from '../../components/ui/card'
import { formatDate, cn } from '../../lib/utils'
import type { ActionPlanItem, StatutAction } from '../../types'

const FILTERS: { value: 'all' | StatutAction; label: string }[] = [
  { value: 'all',     label: 'Toutes' },
  { value: 'à faire', label: 'À faire' },
  { value: 'en cours',label: 'En cours' },
  { value: 'fait',    label: 'Faites' },
]

function urgency(item: ActionPlanItem) {
  if (item.statut === 'fait') return { dot: 'bg-emerald-400', label: 'Fait', textClass: 'text-emerald-700', bgClass: 'bg-emerald-50' }
  const due = parseISO(item.dateEcheance)
  if (isPast(due)) return { dot: 'bg-red-500', label: 'En retard', textClass: 'text-red-700', bgClass: 'bg-red-50' }
  const days = differenceInDays(due, new Date())
  if (days <= 7)  return { dot: 'bg-orange-400', label: `J-${days}`, textClass: 'text-orange-700', bgClass: 'bg-orange-50' }
  return { dot: 'bg-sky-400', label: `J-${days}`, textClass: 'text-sky-700', bgClass: 'bg-sky-50' }
}

export default function PortalPlan() {
  const client = usePortalClient()
  const { kits } = useCatalogueKits()
  const { ateliers } = useCatalogueAteliers()
  const { updateActionPlanItem } = useClients()
  const { addToast, celebrate } = useAppToast()
  const [filter, setFilter] = useState<'all' | StatutAction>('all')

  if (!client) return null

  const all = client.actionPlan ?? []
  const filtered = filter === 'all' ? all : all.filter((a) => a.statut === filter)
  const sorted = [...filtered].sort((a, b) => {
    // Pas faites en premier, puis par date d'échéance
    if (a.statut === 'fait' && b.statut !== 'fait') return 1
    if (a.statut !== 'fait' && b.statut === 'fait') return -1
    return a.dateEcheance.localeCompare(b.dateEcheance)
  })

  function handleToggle(item: ActionPlanItem) {
    if (item.owner === 'CSM') return // sécurité — bouton non affiché pour CSM
    if (item.statut === 'fait') {
      updateActionPlanItem(client!.id, item.id, { statut: 'à faire', dateRealisation: undefined })
      addToast('Action ré-ouverte')
    } else {
      updateActionPlanItem(client!.id, item.id, {
        statut: 'fait',
        dateRealisation: new Date().toISOString().split('T')[0],
      })
      addToast('Action marquée comme faite — bravo 🎉')
      celebrate({
        id: Math.random().toString(36).slice(2),
        type: 'recovery',
        message: '✨ Action terminée !',
        xp: 10,
      } as any)
    }
  }

  function handleSetInProgress(item: ActionPlanItem) {
    if (item.owner === 'CSM') return
    updateActionPlanItem(client!.id, item.id, { statut: 'en cours' })
    addToast('Action en cours')
  }

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h2 className="font-display font-bold text-3xl text-ink-900 flex items-center gap-2">
          <ListChecks className="h-7 w-7 text-[#1A2433]" />
          Plan d'action
        </h2>
        <p className="text-ink-500 mt-1">Construit avec votre CSM. Marquez les actions terminées au fil de l'eau.</p>
      </div>

      {/* Filtres */}
      <div className="client-tabs">
        {FILTERS.map(({ value, label }) => {
          const count = value === 'all' ? all.length : all.filter((a) => a.statut === value).length
          return (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={cn('tab', filter === value && 'active')}
            >
              {label}
              <span className="count">{count}</span>
            </button>
          )
        })}
      </div>

      {/* Liste */}
      {sorted.length === 0 ? (
        <Card className="rounded-teale border border-teale-border bg-white shadow-sm">
          <CardContent className="p-10 text-center">
            <ListChecks className="h-10 w-10 mx-auto text-ink-300 mb-3" />
            <p className="font-display font-bold text-lg text-ink-900">Aucune action dans cette catégorie</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {sorted.map((item) => {
            const u = urgency(item)
            const linkedKits = (item.ressources?.kitIds ?? []).map((id) => kits.find((k) => k.id === id)).filter(Boolean)
            const linkedAteliers = (item.ressources?.atelierIds ?? []).map((id) => ateliers.find((a) => a.id === id)).filter(Boolean)
            const isClient = item.owner === 'Client'
            const isDone = item.statut === 'fait'

            return (
              <Card key={item.id} className={cn('rounded-teale border border-teale-border bg-white shadow-sm transition-all', isDone && 'opacity-70')}>
                <CardContent className="p-5">
                  <div className="flex items-start gap-4 flex-wrap">
                    {/* Checkbox */}
                    {isClient ? (
                      <button
                        onClick={() => handleToggle(item)}
                        className={cn(
                          'mt-1 h-6 w-6 rounded-full border-2 shrink-0 flex items-center justify-center transition-all',
                          isDone
                            ? 'bg-emerald-400 border-emerald-400 text-white'
                            : 'border-ink-muted hover:border-[#1A2433] hover:bg-cream'
                        )}
                        aria-label={isDone ? 'Réouvrir' : 'Marquer comme fait'}
                      >
                        {isDone && <CheckCircle2 className="h-4 w-4" />}
                      </button>
                    ) : (
                      <div className="mt-1 h-6 w-6 rounded-full bg-white/50 flex items-center justify-center shrink-0" title="Action côté CSM">
                        <UserCog className="h-3.5 w-3.5 text-ink-300" />
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-bold', u.bgClass, u.textClass)}>
                          {u.label}
                        </span>
                        <span className={cn(
                          'px-2.5 py-0.5 rounded-full text-xs font-bold flex items-center gap-1',
                          isClient ? 'bg-status-info-bg text-status-info' : 'bg-status-notice-bg text-status-notice'
                        )}>
                          {isClient ? <User className="h-3 w-3" /> : <UserCog className="h-3 w-3" />}
                          {isClient ? 'À votre charge' : 'Côté CSM'}
                        </span>
                        <span className="text-xs text-ink-300">Échéance : {formatDate(item.dateEcheance)}</span>
                      </div>
                      <h4 className={cn('font-display font-bold text-base text-ink-900 leading-tight', isDone && 'line-through')}>{item.titre}</h4>
                      {item.description && <p className="text-sm text-ink-500 mt-1">{item.description}</p>}
                      {item.dateRealisation && (
                        <p className="text-xs text-emerald-600 mt-1.5 flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          Terminée le {formatDate(item.dateRealisation)}
                        </p>
                      )}

                      {/* Ressources */}
                      {(linkedKits.length > 0 || linkedAteliers.length > 0) && (
                        <div className="mt-3">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-ink-300 mb-1.5">Ressources liées</p>
                          <div className="flex flex-wrap gap-2">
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
                        </div>
                      )}
                    </div>

                    {/* Actions secondaires */}
                    {isClient && !isDone && item.statut !== 'en cours' && (
                      <button
                        onClick={() => handleSetInProgress(item)}
                        className="text-xs font-bold text-ink-500 hover:text-[#1A2433] px-2.5 py-1 rounded-xl hover:bg-white/60"
                      >
                        <Clock className="h-3.5 w-3.5 inline mr-1" />
                        En cours
                      </button>
                    )}
                    {isClient && isDone && (
                      <button
                        onClick={() => handleToggle(item)}
                        className="text-xs font-bold text-ink-500 hover:text-[#1A2433] px-2.5 py-1 rounded-xl hover:bg-white/60"
                      >
                        <RotateCcw className="h-3.5 w-3.5 inline mr-1" />
                        Ré-ouvrir
                      </button>
                    )}
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
