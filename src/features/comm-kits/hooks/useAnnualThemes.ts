import { useMemo } from 'react'
import { ANNUAL_THEMES } from '../data/annual-themes'
import type { AnnualTheme } from '../types'

export function useAnnualThemes() {
  return useMemo(() => ({
    themes: ANNUAL_THEMES,
    findBySlug: (slug: string) => ANNUAL_THEMES.find((t) => t.slug === slug),
    byMonth: (month: number): AnnualTheme[] => ANNUAL_THEMES.filter((t) => t.month === month),
    /** Carte mois → liste de thèmes (12 mois). */
    byMonthMap: () => {
      const m = new Map<number, AnnualTheme[]>()
      for (let i = 1; i <= 12; i++) m.set(i, [])
      for (const t of ANNUAL_THEMES) {
        const arr = m.get(t.month)!
        arr.push(t)
      }
      return m
    },
  }), [])
}
