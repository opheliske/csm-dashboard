import { DEMO_CLIENTS } from '../data/demoData'
import { ClientTimelineCard } from '../components/client/ClientTimelineCard'

export default function Preview() {
  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-800 px-3 py-1 text-xs font-semibold text-indigo-700 dark:text-indigo-300 mb-3">
          Preview — ClientTimelineCard
        </div>
        <h1 className="text-2xl font-bold">Timeline Gantt — prévisualisation</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          3 clients de démo · hover les pastilles pour les tooltips · la barre rouge = aujourd'hui
        </p>
      </div>

      <div className="space-y-6">
        {DEMO_CLIENTS.map((client) => (
          <ClientTimelineCard key={client.id} client={client} />
        ))}
      </div>
    </div>
  )
}
