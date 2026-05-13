import { useMemo } from 'react'
import { WORKSHOPS } from '../data/workshops'
import { WORKSHOP_CATEGORIES } from '../data/categories'
import type { Workshop, WorkshopCategoryId, WorkshopFormat } from '../types'

export interface WorkshopFilters {
  categories?: WorkshopCategoryId[]   // multi-select
  format?: WorkshopFormat | 'all'
  duration?: number | 'all'           // minutes
  search?: string
}

function matchSearch(w: Workshop, q: string): boolean {
  const needle = q.trim().toLowerCase()
  if (!needle) return true
  if (w.title.toLowerCase().includes(needle)) return true
  if (w.shortDescription.toLowerCase().includes(needle)) return true
  for (const sec of w.program) {
    if (sec.title.toLowerCase().includes(needle)) return true
    if (sec.bullets.some((b) => b.toLowerCase().includes(needle))) return true
  }
  return false
}

export function useWorkshops() {
  return useMemo(
    () => ({
      workshops: WORKSHOPS,
      categories: WORKSHOP_CATEGORIES,
      findBySlug: (slug: string) => WORKSHOPS.find((w) => w.slug === slug),
      findById: (id: string) => WORKSHOPS.find((w) => w.id === id),
      getByCategory: (cat: WorkshopCategoryId) => WORKSHOPS.filter((w) => w.categoryId === cat),
      filter: (f: WorkshopFilters) =>
        WORKSHOPS.filter((w) => {
          if (f.categories && f.categories.length > 0 && !f.categories.includes(w.categoryId)) return false
          if (f.format && f.format !== 'all' && !w.formats.some((fs) => fs.type === f.format)) return false
          if (f.duration && f.duration !== 'all' && !w.formats.some((fs) => fs.duration === f.duration)) return false
          if (f.search && !matchSearch(w, f.search)) return false
          return true
        }),
    }),
    []
  )
}
