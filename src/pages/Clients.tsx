import { useState, useMemo } from 'react'
import { Plus, Search } from 'lucide-react'
import { useClients } from '../hooks/useClients'
import { useAppToast } from '../components/layout/Layout'
import { Input } from '../components/ui/input'
import { ClientCard } from '../components/dashboard/ClientCard'
import { ClientTabs, type ClientTabId } from '../components/dashboard/ClientTabs'
import { AddClientModal } from '../components/modals/AddClientModal'
import { joursAvantChurn } from '../lib/utils'

export default function Clients() {
  const { clients, addClient } = useClients()
  const { addToast } = useAppToast()
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState<ClientTabId>('all')
  const [addOpen, setAddOpen] = useState(false)

  const activeClients = useMemo(() => clients.filter((c) => !c.archivedAt), [clients])
  const archivedClients = useMemo(() => clients.filter((c) => c.archivedAt), [clients])

  const sortedActive = useMemo(
    () =>
      [...activeClients].sort((a, b) => {
        const order: Record<string, number> = { 'À risque': 0, 'À surveiller': 1, Bon: 2, Excellent: 3 }
        const diff = (order[a.santeActuelle] ?? 4) - (order[b.santeActuelle] ?? 4)
        return diff !== 0 ? diff : joursAvantChurn(a) - joursAvantChurn(b)
      }),
    [activeClients]
  )

  const counts = useMemo(() => {
    const all = activeClients.length
    const priority = activeClients.filter(
      (c) => c.santeActuelle === 'À risque' || c.santeActuelle === 'À surveiller'
    ).length
    const upsell = activeClients.filter((c) =>
      c.opportunitesUpsell.some((u) => u.statut === 'en_cours')
    ).length
    const renewing = activeClients.filter((c) => joursAvantChurn(c) <= 90).length
    const archived = archivedClients.length
    return { all, priority, upsell, renewing, archived }
  }, [activeClients, archivedClients])

  const filtered = useMemo(() => {
    let list = tab === 'archived' ? archivedClients : sortedActive
    switch (tab) {
      case 'priority':
        list = list.filter((c) => c.santeActuelle === 'À risque' || c.santeActuelle === 'À surveiller')
        break
      case 'upsell':
        list = list.filter((c) => c.opportunitesUpsell.some((u) => u.statut === 'en_cours'))
        break
      case 'renewing':
        list = list.filter((c) => joursAvantChurn(c) <= 90)
        break
    }
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((c) => c.nom.toLowerCase().includes(q) || c.secteur.toLowerCase().includes(q))
    }
    return list
  }, [sortedActive, archivedClients, tab, search])

  return (
    <div className="animate-fade-in max-w-[1480px]">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433]">
            Clients
          </h1>
          <p className="text-[12.5px] text-ink-muted mt-0.5">
            {activeClients.length} client{activeClients.length !== 1 ? 's' : ''} dans votre portefeuille
            {archivedClients.length > 0 && ` · ${archivedClients.length} archivé${archivedClients.length > 1 ? 's' : ''}`}
          </p>
        </div>
        <button type="button" className="teale-btn teale-btn-primary" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Ajouter un client
        </button>
      </div>

      {/* Search */}
      <div className="mb-4 relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
        <Input
          className="pl-9 rounded-full bg-white border-teale-border"
          placeholder="Rechercher un client ou secteur..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Tabs */}
      <ClientTabs
        tabs={[
          { id: 'all', label: 'Tous', count: counts.all },
          { id: 'priority', label: 'Prioritaires', count: counts.priority },
          { id: 'upsell', label: 'Avec upsell', count: counts.upsell },
          { id: 'renewing', label: 'À renouveler', count: counts.renewing },
          { id: 'archived', label: 'Archivés', count: counts.archived },
        ]}
        active={tab}
        onChange={setTab}
      />

      {/* Liste */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-teale-border rounded-teale p-10 text-center">
          <p className="font-display font-semibold text-lg text-[#1A2433]">
            {search ? `Aucun client trouvé pour "${search}"` : 'Aucun client dans cette vue'}
          </p>
          <p className="text-ink-muted text-sm mt-1">
            {search ? 'Essayez un autre terme.' : 'Essayez un autre filtre.'}
          </p>
        </div>
      ) : (
        filtered.map((client) => <ClientCard key={client.id} client={client} />)
      )}

      <AddClientModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSave={(data) => {
          addClient(data)
          addToast('Client ajouté avec succès')
          setAddOpen(false)
        }}
      />
    </div>
  )
}
