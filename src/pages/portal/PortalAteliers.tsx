import { useState } from 'react'
import { BookOpen, Plus } from 'lucide-react'
import { usePortalClient } from '../../components/portal/usePortalClient'
import { useAteliers } from '../../hooks/useAteliers'
import { useAppToast } from '../../components/layout/Layout'
import { AtelierCard } from '../../features/ateliers/AtelierCard'
import { NewAtelierDialog } from '../../features/ateliers/NewAtelierDialog'
import type { Atelier } from '../../types'

// =============================================================================
// PortalAteliers — vue client : workflow ateliers (Phase 4)
// Le client peut demander un atelier (1 à 4 dates ≥ J+30), proposer des dates
// supplémentaires, commenter dans le fil, voir le statut LiveStorm.
// Annulation et validation des dates restent CSM-only.
// =============================================================================

const ATELIER_STATUS_ORDER: Record<Atelier['status'], number> = {
  'pending-date':   0,
  'date-confirmed': 1,
  'happening':      2,
  'done':           3,
  'cancelled':      4,
}

export default function PortalAteliers() {
  const client = usePortalClient()
  const { getForClient, createAtelier } = useAteliers()
  const { addToast } = useAppToast()
  const [dialogOpen, setDialogOpen] = useState(false)

  if (!client) return null

  const ateliers = getForClient(client.id).sort((a, b) => {
    const diff = ATELIER_STATUS_ORDER[a.status] - ATELIER_STATUS_ORDER[b.status]
    return diff !== 0 ? diff : b.createdAt.localeCompare(a.createdAt)
  })

  // Identité de l'auteur côté client : on prend le primary contact, sinon fallback générique
  const primary = client.contacts?.find((c) => c.isPrimary) ?? client.contacts?.[0]
  const clientAuthor = primary
    ? { id: primary.id, name: primary.name }
    : { id: 'client-default', name: client.nom }

  const upcoming = ateliers.filter((a) => a.status !== 'done' && a.status !== 'cancelled')
  const past = ateliers.filter((a) => a.status === 'done' || a.status === 'cancelled')

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h2 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433] flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-[#1A2433]" />
            Vos ateliers
          </h2>
          <p className="text-[12.5px] text-ink-muted mt-0.5">
            Demandez un atelier pour vos collaborateurs et calez les dates avec votre CSM.
          </p>
        </div>
        <button
          type="button"
          className="teale-btn teale-btn-primary"
          onClick={() => setDialogOpen(true)}
        >
          <Plus className="h-4 w-4" />
          Demander un atelier
        </button>
      </div>

      {/* En cours */}
      {upcoming.length === 0 ? (
        <div className="bg-white border border-teale-border rounded-teale p-10 text-center">
          <BookOpen className="h-10 w-10 mx-auto text-ink-muted mb-3" />
          <p className="font-display font-semibold text-lg text-[#1A2433]">
            Aucun atelier en cours
          </p>
          <p className="text-sm text-ink-muted mt-1">
            Cliquez sur « Demander un atelier » pour proposer un thème et des dates.
          </p>
        </div>
      ) : (
        <section>
          <h3 className="font-display font-semibold text-base text-[#1A2433] mb-3">
            En cours · {upcoming.length}
          </h3>
          {upcoming.map((atelier) => (
            <AtelierCard
              key={atelier.id}
              atelier={atelier}
              client={client}
              viewMode="client"
              currentAuthor={clientAuthor}
            />
          ))}
        </section>
      )}

      {/* Passés / annulés */}
      {past.length > 0 && (
        <section>
          <h3 className="font-display font-semibold text-base text-[#1A2433] mb-3">
            Historique · {past.length}
          </h3>
          {past.map((atelier) => (
            <AtelierCard
              key={atelier.id}
              atelier={atelier}
              client={client}
              viewMode="client"
              currentAuthor={clientAuthor}
            />
          ))}
        </section>
      )}

      <NewAtelierDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        clientId={client.id}
        onSubmit={(input) => {
          try {
            createAtelier(input, 'client')
            addToast('Demande envoyée à votre CSM ✉️')
            setDialogOpen(false)
          } catch (err) {
            addToast(err instanceof Error ? err.message : 'Erreur', 'error')
          }
        }}
      />
    </div>
  )
}
