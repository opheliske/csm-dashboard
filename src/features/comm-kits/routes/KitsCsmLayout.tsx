import { Outlet } from 'react-router-dom'
import { CommKitsModeProvider } from '../CommKitsContext'

/** Layout CSM : tout ce qui est sous /kits/* est en mode CSM. */
export default function KitsCsmLayout() {
  return (
    <CommKitsModeProvider mode="csm" basePath="/kits">
      <Outlet />
    </CommKitsModeProvider>
  )
}
