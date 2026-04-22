import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { DEMO_KITS } from '../data/demoData'
import type { CatalogueKit } from '../types'
import { generateId } from '../lib/utils'

const STORAGE_KEY = 'teale_catalogue_kits'

export function useCatalogueKits() {
  const [kits, setKits] = useLocalStorage<CatalogueKit[]>(STORAGE_KEY, DEMO_KITS)

  const getKit = useCallback(
    (id: string) => kits.find((k) => k.id === id),
    [kits]
  )

  const addKit = useCallback(
    (data: Omit<CatalogueKit, 'id' | 'dateCreation'>) => {
      const newKit: CatalogueKit = {
        ...data,
        id: generateId(),
        dateCreation: new Date().toISOString().split('T')[0],
      }
      setKits((prev) => [...prev, newKit])
      return newKit
    },
    [setKits]
  )

  const updateKit = useCallback(
    (id: string, data: Partial<CatalogueKit>) => {
      setKits((prev) => prev.map((k) => (k.id === id ? { ...k, ...data } : k)))
    },
    [setKits]
  )

  const deleteKit = useCallback(
    (id: string) => {
      setKits((prev) => prev.filter((k) => k.id !== id))
    },
    [setKits]
  )

  return { kits, getKit, addKit, updateKit, deleteKit }
}
