import { useParams, useSearchParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { useClients } from '../../hooks/useClients'
import type { QuarterId } from '../../types'
import { ClientPlanning } from './ClientPlanning'

// =============================================================================
// ClientPlanningPage — wrapper de route avec breadcrumb + sync URL
// (le composant principal est ClientPlanning, réutilisable)
// =============================================================================

export default function ClientPlanningPage() {
  const { clientId } = useParams<{ clientId: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const { getClient } = useClients()

  const yearParam = Number(searchParams.get('year')) || new Date().getFullYear()
  const quarterParam = (searchParams.get('quarter') as QuarterId) || undefined

  const client = clientId ? getClient(clientId) : undefined

  if (!client) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-center">
        <p className="font-display font-semibold text-xl text-[#1A2433]">Client introuvable</p>
        <button className="teale-btn mt-6" onClick={() => navigate('/clients')}>
          <ArrowLeft className="h-4 w-4" />
          Retour aux clients
        </button>
      </div>
    )
  }

  function handleYearChange(y: number) {
    const next = new URLSearchParams(searchParams)
    next.set('year', String(y))
    setSearchParams(next, { replace: true })
  }

  function handleQuarterChange(q: QuarterId) {
    const next = new URLSearchParams(searchParams)
    next.set('quarter', q)
    setSearchParams(next, { replace: true })
  }

  return (
    <div className="animate-fade-in">
      {/* Breadcrumb + Title */}
      <div className="mb-6">
        <div className="text-[12.5px] text-ink-muted mb-1.5">
          <Link to="/" className="hover:text-[#1A2433]">Dashboard</Link>
          <span className="mx-1.5">/</span>
          <Link to={`/client/${client.id}`} className="hover:text-[#1A2433]">{client.nom}</Link>
          <span className="mx-1.5">/</span>
          <span>Planning thématique</span>
        </div>
        <h1 className="font-display text-[28px] font-semibold tracking-[-0.01em] leading-[1.1] text-[#1A2433] flex items-baseline gap-3 flex-wrap">
          Planning thématique
          <span className="text-ink-muted text-[22px]">· {client.nom}</span>
        </h1>
      </div>

      <ClientPlanning
        clientId={client.id}
        variant="standalone"
        year={yearParam}
        onYearChange={handleYearChange}
        quarter={quarterParam}
        onQuarterChange={handleQuarterChange}
      />
    </div>
  )
}
