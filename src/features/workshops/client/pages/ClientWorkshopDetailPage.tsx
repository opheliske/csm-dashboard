import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { usePortalClient } from '../../../../components/portal/usePortalClient'
import { useAteliers } from '../../../../hooks/useAteliers'
import { AtelierCard } from '../../../ateliers/AtelierCard'

// =============================================================================
// ClientWorkshopDetailPage — page détail au clic d'une ligne d'atelier client.
// Réutilise l'AtelierCard riche existant en mode 'client'.
// =============================================================================

export default function ClientWorkshopDetailPage() {
  const { atelierId } = useParams<{ atelierId: string }>()
  const client = usePortalClient()
  const { getById } = useAteliers()

  if (!client) return null

  const atelier = atelierId ? getById(atelierId) : undefined
  const backLink = `/portail/${client.id}/ateliers`

  if (!atelier || atelier.clientId !== client.id) {
    return (
      <div className="animate-fade-in py-16 text-center">
        <p className="font-display font-semibold text-xl text-[#1A2433]">Atelier introuvable</p>
        <Link to={backLink} className="inline-flex items-center gap-1.5 text-sm text-[#1A2433] font-semibold mt-4 hover:underline">
          <ArrowLeft className="h-3.5 w-3.5" />
          Retour à vos ateliers
        </Link>
      </div>
    )
  }

  // Auteur côté client (primary contact ou fallback)
  const primary = client.contacts?.find((c) => c.isPrimary) ?? client.contacts?.[0]
  const clientAuthor = primary
    ? { id: primary.id, name: primary.name }
    : { id: 'client-default', name: client.nom }

  return (
    <div className="animate-fade-in pb-10">
      <Link
        to={backLink}
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-soft hover:text-[#1A2433] mb-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Retour à vos ateliers
      </Link>

      <AtelierCard
        atelier={atelier}
        client={client}
        viewMode="client"
        currentAuthor={clientAuthor}
      />
    </div>
  )
}
