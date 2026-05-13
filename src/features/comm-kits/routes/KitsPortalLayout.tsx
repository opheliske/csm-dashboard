import { Outlet, useParams } from 'react-router-dom'
import { CommKitsModeProvider } from '../CommKitsContext'

/** Layout portail : tout ce qui est sous /portail/:clientId/kits/* est en mode client. */
export default function KitsPortalLayout() {
  const { clientId } = useParams<{ clientId: string }>()
  return (
    <CommKitsModeProvider
      mode="client"
      basePath={`/portail/${clientId ?? ''}/kits`}
      clientId={clientId}
    >
      <Outlet />
    </CommKitsModeProvider>
  )
}
