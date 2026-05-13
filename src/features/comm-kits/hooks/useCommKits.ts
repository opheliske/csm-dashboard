import { useMemo } from 'react'
import { useLocalStorage } from '../../../hooks/useLocalStorage'
import { COMM_KITS } from '../data/kits'
import { differenceInDays, parseISO } from 'date-fns'
import type { CommKit, KitAudience, KitFormat, KitSection } from '../types'

const STORAGE_KEY = 'teale-comm-kits'

export interface KitFilters {
  section?: KitSection
  formats?: KitFormat[]
  audiences?: KitAudience[]
  thematique?: string
  search?: string
  isNewWindowDays?: number
}

function matchSearch(k: CommKit, q: string): boolean {
  const needle = q.trim().toLowerCase()
  if (!needle) return true
  return (
    k.title.toLowerCase().includes(needle) ||
    k.shortDescription.toLowerCase().includes(needle) ||
    k.tags.some((t) => t.toLowerCase().includes(needle)) ||
    k.thematique.toLowerCase().includes(needle)
  )
}

export function isKitNew(k: CommKit, withinDays = 30, now = new Date()): boolean {
  if (k.isNew) return true
  try {
    return differenceInDays(now, parseISO(k.publishedAt)) <= withinDays
  } catch {
    return false
  }
}

export function useCommKits() {
  const [kits, setKits] = useLocalStorage<CommKit[]>(STORAGE_KEY, COMM_KITS)

  return useMemo(() => ({
    kits,
    setKits,
    findBySlug: (slug: string) => kits.find((k) => k.slug === slug),
    findById: (id: string) => kits.find((k) => k.id === id),
    bySection: (section: KitSection) => kits.filter((k) => k.section === section),
    filter: (f: KitFilters) =>
      kits.filter((k) => {
        if (f.section && k.section !== f.section) return false
        if (f.formats && f.formats.length > 0 && !f.formats.some((fmt) => k.formats.includes(fmt))) return false
        if (f.audiences && f.audiences.length > 0 && !f.audiences.some((a) => k.audience.includes(a))) return false
        if (f.thematique && f.thematique !== 'all' && k.thematique !== f.thematique) return false
        if (f.search && !matchSearch(k, f.search)) return false
        return true
      }),
    /** Tous les kits publiés dans les `withinDays` derniers jours (badge Nouveau) */
    recent: (withinDays = 30) => kits.filter((k) => isKitNew(k, withinDays)),
  }), [kits, setKits])
}
