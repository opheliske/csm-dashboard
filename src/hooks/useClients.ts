import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { DEMO_CLIENTS } from '../data/demoData'
import type { Client } from '../types'
import { generateId } from '../lib/utils'

const STORAGE_KEY = 'teale_clients'

export function useClients() {
  const [clients, setClients] = useLocalStorage<Client[]>(STORAGE_KEY, DEMO_CLIENTS)

  const getClient = useCallback(
    (id: string) => clients.find((c) => c.id === id),
    [clients]
  )

  const addClient = useCallback(
    (data: Omit<Client, 'id' | 'historiqueSante' | 'opportunitesUpsell' | 'notes' | 'rdv' | 'kitsPartages' | 'ateliers'>) => {
      const newClient: Client = {
        ...data,
        id: generateId(),
        historiqueSante: [{ date: new Date().toISOString().split('T')[0], niveau: data.santeActuelle, commentaire: 'État initial' }],
        opportunitesUpsell: [],
        notes: [],
        rdv: [],
        kitsPartages: [],
        ateliers: [],
      }
      setClients((prev) => [...prev, newClient])
      return newClient
    },
    [setClients]
  )

  const updateClient = useCallback(
    (id: string, data: Partial<Client>) => {
      setClients((prev) => prev.map((c) => (c.id === id ? { ...c, ...data } : c)))
    },
    [setClients]
  )

  const deleteClient = useCallback(
    (id: string) => {
      setClients((prev) => prev.filter((c) => c.id !== id))
    },
    [setClients]
  )

  /** Soft-delete : marque le client comme archivé (réversible). */
  const archiveClient = useCallback(
    (id: string) => {
      const now = new Date().toISOString()
      setClients((prev) => prev.map((c) => (c.id === id ? { ...c, archivedAt: now } : c)))
    },
    [setClients]
  )

  /** Restaure un client archivé. */
  const unarchiveClient = useCallback(
    (id: string) => {
      setClients((prev) => prev.map((c) => {
        if (c.id !== id) return c
        const { archivedAt, ...rest } = c
        void archivedAt
        return rest as Client
      }))
    },
    [setClients]
  )

  // ─── Sous-entités ──────────────────────────────────────────────────────────────

  const addNote = useCallback(
    (clientId: string, note: Omit<import('../types').Note, 'id'>) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? { ...c, notes: [...c.notes, { ...note, id: generateId() }] }
            : c
        )
      )
    },
    [setClients]
  )

  const deleteNote = useCallback(
    (clientId: string, noteId: string) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId ? { ...c, notes: c.notes.filter((n) => n.id !== noteId) } : c
        )
      )
    },
    [setClients]
  )

  const updateNote = useCallback(
    (clientId: string, noteId: string, patch: Partial<import('../types').Note>) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id !== clientId
            ? c
            : {
                ...c,
                notes: c.notes.map((n) =>
                  n.id === noteId
                    ? { ...n, ...patch, updatedAt: new Date().toISOString() }
                    : n
                ),
              }
        )
      )
    },
    [setClients]
  )

  const addRdv = useCallback(
    (clientId: string, rdv: Omit<import('../types').Rdv, 'id'>) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? { ...c, rdv: [...c.rdv, { ...rdv, id: generateId() }] }
            : c
        )
      )
    },
    [setClients]
  )

  const updateRdv = useCallback(
    (clientId: string, rdvId: string, data: Partial<import('../types').Rdv>) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? { ...c, rdv: c.rdv.map((r) => (r.id === rdvId ? { ...r, ...data } : r)) }
            : c
        )
      )
    },
    [setClients]
  )

  const deleteRdv = useCallback(
    (clientId: string, rdvId: string) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId ? { ...c, rdv: c.rdv.filter((r) => r.id !== rdvId) } : c
        )
      )
    },
    [setClients]
  )

  const addKit = useCallback(
    (clientId: string, kit: Omit<import('../types').KitPartage, 'id'>) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? { ...c, kitsPartages: [...c.kitsPartages, { ...kit, id: generateId() }] }
            : c
        )
      )
    },
    [setClients]
  )

  const deleteKit = useCallback(
    (clientId: string, kitId: string) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId ? { ...c, kitsPartages: c.kitsPartages.filter((k) => k.id !== kitId) } : c
        )
      )
    },
    [setClients]
  )

  const addAtelier = useCallback(
    (clientId: string, atelier: Omit<import('../types').AtelierClient, 'id'>) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? { ...c, ateliers: [...c.ateliers, { ...atelier, id: generateId() }] }
            : c
        )
      )
    },
    [setClients]
  )

  const updateAtelier = useCallback(
    (clientId: string, atelierId: string, data: Partial<import('../types').AtelierClient>) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? { ...c, ateliers: c.ateliers.map((a) => (a.id === atelierId ? { ...a, ...data } : a)) }
            : c
        )
      )
    },
    [setClients]
  )

  const addSante = useCallback(
    (clientId: string, sante: import('../types').HistoriqueSante) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? {
                ...c,
                santeActuelle: sante.niveau,
                historiqueSante: [...c.historiqueSante, sante],
              }
            : c
        )
      )
    },
    [setClients]
  )

  const addUpsell = useCallback(
    (clientId: string, upsell: Omit<import('../types').OpportuniteUpsell, 'id'>) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? { ...c, opportunitesUpsell: [...c.opportunitesUpsell, { ...upsell, id: generateId() }] }
            : c
        )
      )
    },
    [setClients]
  )

  const updateUpsell = useCallback(
    (clientId: string, upsellId: string, data: Partial<import('../types').OpportuniteUpsell>) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? {
                ...c,
                opportunitesUpsell: c.opportunitesUpsell.map((u) =>
                  u.id === upsellId ? { ...u, ...data } : u
                ),
              }
            : c
        )
      )
    },
    [setClients]
  )

  const deleteUpsell = useCallback(
    (clientId: string, upsellId: string) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? { ...c, opportunitesUpsell: c.opportunitesUpsell.filter((u) => u.id !== upsellId) }
            : c
        )
      )
    },
    [setClients]
  )

  // ─── Plan d'action ─────────────────────────────────────────────────────────────

  const addActionPlanItem = useCallback(
    (clientId: string, item: Omit<import('../types').ActionPlanItem, 'id' | 'dateCreation'>) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? {
                ...c,
                actionPlan: [
                  ...(c.actionPlan ?? []),
                  { ...item, id: generateId(), dateCreation: new Date().toISOString().split('T')[0] },
                ],
              }
            : c
        )
      )
    },
    [setClients]
  )

  const updateActionPlanItem = useCallback(
    (clientId: string, itemId: string, data: Partial<import('../types').ActionPlanItem>) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? {
                ...c,
                actionPlan: (c.actionPlan ?? []).map((a) => (a.id === itemId ? { ...a, ...data } : a)),
              }
            : c
        )
      )
    },
    [setClients]
  )

  const deleteActionPlanItem = useCallback(
    (clientId: string, itemId: string) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? { ...c, actionPlan: (c.actionPlan ?? []).filter((a) => a.id !== itemId) }
            : c
        )
      )
    },
    [setClients]
  )

  // ─── Demandes d'atelier ────────────────────────────────────────────────────────

  const addAtelierRequest = useCallback(
    (clientId: string, req: Omit<import('../types').AtelierRequest, 'id' | 'dateCreation' | 'statut'>) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? {
                ...c,
                atelierRequests: [
                  ...(c.atelierRequests ?? []),
                  {
                    ...req,
                    id: generateId(),
                    statut: 'demandé',
                    dateCreation: new Date().toISOString().split('T')[0],
                  },
                ],
              }
            : c
        )
      )
    },
    [setClients]
  )

  const updateAtelierRequest = useCallback(
    (clientId: string, reqId: string, data: Partial<import('../types').AtelierRequest>) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? {
                ...c,
                atelierRequests: (c.atelierRequests ?? []).map((r) => (r.id === reqId ? { ...r, ...data } : r)),
              }
            : c
        )
      )
    },
    [setClients]
  )

  const deleteAtelierRequest = useCallback(
    (clientId: string, reqId: string) => {
      setClients((prev) =>
        prev.map((c) =>
          c.id === clientId
            ? { ...c, atelierRequests: (c.atelierRequests ?? []).filter((r) => r.id !== reqId) }
            : c
        )
      )
    },
    [setClients]
  )

  return {
    clients,
    getClient,
    addClient,
    updateClient,
    deleteClient,
    archiveClient,
    unarchiveClient,
    addNote,
    deleteNote,
    updateNote,
    addRdv,
    updateRdv,
    deleteRdv,
    addKit,
    deleteKit,
    addAtelier,
    updateAtelier,
    addSante,
    addUpsell,
    updateUpsell,
    deleteUpsell,
    addActionPlanItem,
    updateActionPlanItem,
    deleteActionPlanItem,
    addAtelierRequest,
    updateAtelierRequest,
    deleteAtelierRequest,
  }
}
