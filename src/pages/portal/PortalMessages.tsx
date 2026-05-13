import { MessageCircle } from 'lucide-react'
import { usePortalClient } from '../../components/portal/usePortalClient'
import { ClientChatPanel } from '../../features/chat/ClientChatPanel'

// =============================================================================
// PortalMessages — page Messagerie côté client.
// Affiche le même chat que la fiche CSM, mais en mode 'client'.
// =============================================================================

export default function PortalMessages() {
  const client = usePortalClient()
  if (!client) return null

  return (
    <div className="animate-fade-in space-y-5">
      <div>
        <h2 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433] flex items-center gap-2">
          <MessageCircle className="h-6 w-6 text-[#1A2433]" />
          Messagerie
        </h2>
        <p className="text-[12.5px] text-ink-muted mt-0.5">
          Échangez directement avec votre Customer Success Manager Teale.
        </p>
      </div>

      <ClientChatPanel client={client} viewMode="client" maxHeight="65vh" />
    </div>
  )
}
