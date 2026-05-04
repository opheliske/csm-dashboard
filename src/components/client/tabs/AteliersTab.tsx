import { useState } from 'react'
import { Plus, BookOpen } from 'lucide-react'
import { useAteliers } from '../../../hooks/useAteliers'
import { useAppToast } from '../../layout/Layout'
import { AtelierCard } from '../../../features/ateliers/AtelierCard'
import { NewAtelierDialog } from '../../../features/ateliers/NewAtelierDialog'
import type { Atelier, Client } from '../../../types'

// =============================================================================
// AteliersTab — vue CSM, branchée sur le nouveau modèle Atelier (Phase 4)
// =============================================================================

interface AteliersTabProps {
  client: Client
}

const ATELIER_STATUS_ORDER: Record<Atelier['status'], number> = {
  'pending-date':   0,
  'date-confirmed': 1,
  'happening':      2,
  'done':           3,
  'cancelled':      4,
}

export function AteliersTab({ client }: AteliersTabProps) {
  const { getForClient, createAtelier } = useAteliers()
  const { addToast } = useAppToast()
  const [dialogOpen, setDialogOpen] = useState(false)

  const ateliers = getForClient(client.id).sort((a, b) => {
    const diff = ATELIER_STATUS_ORDER[a.status] - ATELIER_STATUS_ORDER[b.status]
    return diff !== 0 ? diff : b.createdAt.localeCompare(a.createdAt)
  })

  const csmAuthor = { id: 'csm-1', name: 'Sophie Lambert' }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-3 flex-wrap">
        <p className="text-sm text-ink-soft">
          {ateliers.length} atelier{ateliers.length !== 1 ? 's' : ''} · {ateliers.filter((a) => a.status === 'pending-date').length} en attente de date
        </p>
        <button
          type="button"
          className="teale-btn teale-btn-primary"
          onClick={() => setDialogOpen(true)}
        >
          <Plus className="h-4 w-4" />
          Nouvel atelier
        </button>
      </div>

      {ateliers.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center text-ink-muted">
          <BookOpen className="h-8 w-8 mb-2 opacity-40" />
          <p className="text-sm">Aucun atelier programmé pour ce client.</p>
        </div>
      ) : (
        ateliers.map((atelier) => (
          <AtelierCard
            key={atelier.id}
            atelier={atelier}
            client={client}
            viewMode="csm"
            currentAuthor={csmAuthor}
          />
        ))
      )}

      <NewAtelierDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        clientId={client.id}
        onSubmit={(input) => {
          try {
            createAtelier(input, 'csm')
            addToast('Demande d\'atelier créée')
            setDialogOpen(false)
          } catch (err) {
            addToast(err instanceof Error ? err.message : 'Erreur', 'error')
          }
        }}
      />
    </div>
  )
}
