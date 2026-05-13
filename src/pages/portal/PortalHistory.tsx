import { History, Calendar, Package, BookOpen, CheckCircle2 } from 'lucide-react'
import { isPast, parseISO } from 'date-fns'
import { usePortalClient } from '../../components/portal/usePortalClient'
import { useCatalogueKits } from '../../hooks/useCatalogueKits'
import { useCatalogueAteliers } from '../../hooks/useCatalogueAteliers'
import { Card, CardContent } from '../../components/ui/card'
import { formatDate, cn } from '../../lib/utils'

type EventType = 'rdv' | 'kit' | 'atelier' | 'action'
interface TimelineEvent {
  id: string
  type: EventType
  date: string
  title: string
  detail?: string
}

const TYPE_CONFIG: Record<EventType, { icon: React.ReactNode; bg: string; label: string }> = {
  rdv:     { icon: <Calendar className="h-4 w-4" />,      bg: 'bg-sky-100 text-sky-700',         label: 'RDV' },
  kit:     { icon: <Package className="h-4 w-4" />,       bg: 'bg-violet-100 text-violet-700',   label: 'Kit envoyé' },
  atelier: { icon: <BookOpen className="h-4 w-4" />,      bg: 'bg-emerald-100 text-emerald-700', label: 'Atelier' },
  action:  { icon: <CheckCircle2 className="h-4 w-4" />,  bg: 'bg-status-info-bg text-status-info', label: 'Action terminée' },
}

export default function PortalHistory() {
  const client = usePortalClient()
  const { kits } = useCatalogueKits()
  const { ateliers } = useCatalogueAteliers()
  if (!client) return null

  const events: TimelineEvent[] = []

  // RDV réalisés (ou passés et planifiés)
  client.rdv.filter((r) => r.statut === 'réalisé' || (r.statut === 'prévu' && isPast(parseISO(r.date))))
    .forEach((r) => events.push({
      id: r.id,
      type: 'rdv',
      date: r.date,
      title: r.objet,
      detail: `${r.type}${r.compteRendu ? ' — ' + r.compteRendu : ''}`,
    }))

  // Kits partagés
  client.kitsPartages.forEach((kp) => {
    const kit = kits.find((k) => k.id === kp.kitId)
    events.push({
      id: kp.id,
      type: 'kit',
      date: kp.datePartage,
      title: kit?.title ?? 'Kit de communication',
      detail: `Diffusé via ${kp.canal}`,
    })
  })

  // Ateliers réalisés
  client.ateliers.filter((a) => a.statut === 'réalisé').forEach((a) => {
    const atelier = ateliers.find((cat) => cat.id === a.atelierId)
    events.push({
      id: a.id,
      type: 'atelier',
      date: a.dateProgrammee,
      title: atelier?.titre ?? 'Atelier',
      detail: `${a.participants} participant${a.participants > 1 ? 's' : ''}${a.feedback ? ' — ' + a.feedback : ''}`,
    })
  })

  // Actions terminées
  ;(client.actionPlan ?? []).filter((a) => a.statut === 'fait').forEach((a) => {
    events.push({
      id: a.id,
      type: 'action',
      date: a.dateRealisation ?? a.dateEcheance,
      title: a.titre,
      detail: a.description,
    })
  })

  // Tri décroissant
  const sorted = events.sort((a, b) => b.date.localeCompare(a.date))

  // Group by month
  const grouped = sorted.reduce<Record<string, TimelineEvent[]>>((acc, ev) => {
    const month = formatDate(ev.date, 'MMMM yyyy')
    if (!acc[month]) acc[month] = []
    acc[month].push(ev)
    return acc
  }, {})

  return (
    <div className="animate-fade-in space-y-6">
      <div>
        <h2 className="font-display font-bold text-3xl text-ink-900 flex items-center gap-2">
          <History className="h-7 w-7 text-[#1A2433]" />
          Historique du projet
        </h2>
        <p className="text-ink-500 mt-1">Tout ce qui a été fait avec votre CSM Teale.</p>
      </div>

      {sorted.length === 0 ? (
        <Card className="rounded-teale border border-teale-border bg-white shadow-sm">
          <CardContent className="p-10 text-center">
            <History className="h-10 w-10 mx-auto text-ink-300 mb-3" />
            <p className="font-display font-bold text-lg text-ink-900">Pas encore d'historique</p>
            <p className="text-sm text-ink-500 mt-1">Les événements du projet s'afficheront ici au fil du temps.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([month, evs]) => (
            <section key={month}>
              <h3 className="font-display font-bold text-sm uppercase tracking-widest text-ink-300 mb-3 sticky top-0 bg-gradient-to-b from-white/80 to-transparent backdrop-blur-sm py-1">
                {month}
              </h3>
              <div className="relative pl-6 space-y-3 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-teale-border-strong">
                {evs.map((ev) => {
                  const cfg = TYPE_CONFIG[ev.type]
                  return (
                    <div key={`${ev.type}-${ev.id}`} className="relative">
                      <div className={cn('absolute -left-[18px] top-3 h-3 w-3 rounded-full ring-4 ring-white/80', cfg.bg.replace('text-', 'bg-').replace(/ bg-\w+-700/, ''))} style={{ backgroundColor: 'currentColor' }} />
                      <Card className="rounded-xl border border-teale-border bg-white shadow-sm">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3 flex-wrap">
                            <span className={cn('px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1', cfg.bg)}>
                              {cfg.icon}
                              {cfg.label}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="font-bold text-sm text-ink-900">{ev.title}</p>
                              {ev.detail && <p className="text-xs text-ink-500 mt-1 leading-relaxed">{ev.detail}</p>}
                            </div>
                            <span className="text-xs text-ink-300 shrink-0">{formatDate(ev.date)}</span>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
