import { useParams } from 'react-router-dom'
import { useClients } from '../../hooks/useClients'

export function usePortalClient() {
  const { clientId } = useParams<{ clientId: string }>()
  const { getClient } = useClients()
  return getClient(clientId ?? '')
}
