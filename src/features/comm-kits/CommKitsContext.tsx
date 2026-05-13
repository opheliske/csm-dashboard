import { createContext, useContext, type ReactNode } from 'react'

// =============================================================================
// CommKitsContext — propage le mode (CSM/client) à toute la sous-arborescence
// kits sans devoir passer une prop à chaque composant.
//
// Le routing CSM monte ses pages dans <CommKitsModeProvider mode="csm">.
// Le routing portail client les monte dans <CommKitsModeProvider mode="client">.
// =============================================================================

export type CommKitsMode = 'csm' | 'client'

interface CommKitsContextValue {
  mode: CommKitsMode
  /** Préfixe d'URL utilisé pour les liens internes (ex: "/kits" vs "/portail/:id/kits") */
  basePath: string
  /** Identifiant du client courant (uniquement en mode client) */
  clientId?: string
}

const CommKitsContext = createContext<CommKitsContextValue | null>(null)

export function CommKitsModeProvider({
  mode, basePath, clientId, children,
}: {
  mode: CommKitsMode
  basePath: string
  clientId?: string
  children: ReactNode
}) {
  return (
    <CommKitsContext.Provider value={{ mode, basePath, clientId }}>
      {children}
    </CommKitsContext.Provider>
  )
}

export function useCommKitsContext(): CommKitsContextValue {
  const ctx = useContext(CommKitsContext)
  if (!ctx) throw new Error('useCommKitsContext must be used within <CommKitsModeProvider>')
  return ctx
}

export function useIsCsmMode(): boolean {
  return useCommKitsContext().mode === 'csm'
}
