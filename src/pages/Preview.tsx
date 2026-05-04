import { DEMO_CLIENTS } from '../data/demoData'
import { ClientCard } from '../components/dashboard/ClientCard'

export default function Preview() {
  return (
    <div className="animate-fade-in max-w-[1480px]">
      <div className="mb-6">
        <span className="inline-flex items-center gap-2 rounded-full bg-cream border border-teale-border px-3 py-1 text-xs font-semibold text-ink-soft mb-3">
          Preview — ClientCard
        </span>
        <h1 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433]">
          Cartes clients — prévisualisation
        </h1>
        <p className="text-[12.5px] text-ink-muted mt-0.5">
          Données de démo · 3 clients
        </p>
      </div>

      {DEMO_CLIENTS.map((client) => (
        <ClientCard key={client.id} client={client} />
      ))}
    </div>
  )
}
