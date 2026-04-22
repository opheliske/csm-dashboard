import { useState } from 'react'
import { Plus, Search } from 'lucide-react'
import { useClients } from '../hooks/useClients'
import { useAppToast } from '../components/layout/Layout'
import { Button } from '../components/ui/button'
import { Input } from '../components/ui/input'
import { Card, CardContent } from '../components/ui/card'
import { ClientTimelineCard } from '../components/client/ClientTimelineCard'
import { AddClientModal } from '../components/modals/AddClientModal'

export default function Clients() {
  const { clients, addClient } = useClients()
  const { addToast } = useAppToast()
  const [search, setSearch] = useState('')
  const [addOpen, setAddOpen] = useState(false)

  const filtered = clients.filter(
    (c) =>
      c.nom.toLowerCase().includes(search.toLowerCase()) ||
      c.secteur.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="animate-fade-in">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Clients</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {clients.length} client{clients.length !== 1 ? 's' : ''} dans votre portefeuille
          </p>
        </div>
        <Button size="sm" onClick={() => setAddOpen(true)}>
          <Plus className="h-4 w-4" />
          Ajouter un client
        </Button>
      </div>

      {/* Recherche */}
      <div className="mb-6 relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-9"
          placeholder="Rechercher un client ou secteur..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Timeline cards */}
      <div className="space-y-4">
        {filtered.map((client) => (
          <ClientTimelineCard key={client.id} client={client} />
        ))}
        {filtered.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center text-muted-foreground">
              <p>Aucun client trouvé pour "{search}"</p>
            </CardContent>
          </Card>
        )}
      </div>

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
