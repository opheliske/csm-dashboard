import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { DEMO_ATELIERS } from '../data/demoData'
import type { CatalogueAtelier } from '../types'
import { generateId } from '../lib/utils'

const STORAGE_KEY = 'teale_catalogue_ateliers'

export function useCatalogueAteliers() {
  const [ateliers, setAteliers] = useLocalStorage<CatalogueAtelier[]>(STORAGE_KEY, DEMO_ATELIERS)

  const getAtelier = useCallback(
    (id: string) => ateliers.find((a) => a.id === id),
    [ateliers]
  )

  const addAtelier = useCallback(
    (data: Omit<CatalogueAtelier, 'id' | 'dateCreation'>) => {
      const newAtelier: CatalogueAtelier = {
        ...data,
        id: generateId(),
        dateCreation: new Date().toISOString().split('T')[0],
      }
      setAteliers((prev) => [...prev, newAtelier])
      return newAtelier
    },
    [setAteliers]
  )

  const updateAtelier = useCallback(
    (id: string, data: Partial<CatalogueAtelier>) => {
      setAteliers((prev) => prev.map((a) => (a.id === id ? { ...a, ...data } : a)))
    },
    [setAteliers]
  )

  const deleteAtelier = useCallback(
    (id: string) => {
      setAteliers((prev) => prev.filter((a) => a.id !== id))
    },
    [setAteliers]
  )

  return { ateliers, getAtelier, addAtelier, updateAtelier, deleteAtelier }
}
