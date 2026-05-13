import { differenceInDays, parseISO } from 'date-fns'
import type { Client } from '../../../types'

// =============================================================================
// Renouvellements à venir — focus exclusivement sur les contrats non échus.
// (les contrats échus daysUntil < 0 sont volontairement filtrés)
// =============================================================================

export type RenewalBucket = 'imminent' | 'soon' | 'later'

export interface UpcomingRenewal {
  client: Client
  daysUntil: number
  bucket: RenewalBucket
}

function safeDaysUntil(iso: string, today: Date): number {
  try {
    return differenceInDays(parseISO(iso), today)
  } catch {
    return Number.NaN
  }
}

function bucketize(daysUntil: number): RenewalBucket {
  if (daysUntil <= 30) return 'imminent'
  if (daysUntil <= 90) return 'soon'
  return 'later'
}

/**
 * Renvoie les renouvellements à venir, triés par date de fin de contrat (plus
 * proches en premier). Exclut les contrats déjà échus (daysUntil < 0).
 */
export function getUpcomingRenewals(clients: Client[], now = new Date()): UpcomingRenewal[] {
  return clients
    .map((client) => ({
      client,
      daysUntil: safeDaysUntil(client.dateFinContrat, now),
    }))
    .filter((r) => Number.isFinite(r.daysUntil) && r.daysUntil >= 0)
    .map((r) => ({ ...r, bucket: bucketize(r.daysUntil) }))
    .sort((a, b) => a.daysUntil - b.daysUntil)
}

/** ARR total à sécuriser dans les 90 prochains jours (imminent + soon). */
export function calculateAtRiskARR(clients: Client[], now = new Date()): number {
  return getUpcomingRenewals(clients, now)
    .filter((r) => r.bucket !== 'later')
    .reduce((sum, r) => sum + (r.client.arr ?? 0), 0)
}

/** "1.2 M€" si ≥ 1 000 000, sinon "350 k€" arrondi au k€. */
export function formatArrCompact(arr: number): string {
  if (!Number.isFinite(arr) || arr <= 0) return '—'
  if (arr >= 1_000_000) {
    const millions = arr / 1_000_000
    return `${millions.toFixed(millions < 10 ? 2 : 1).replace(/\.?0+$/, '')} M€`
  }
  const k = Math.round(arr / 1000)
  return `${k} k€`
}

/** "Bouygues Telecom" → "BT" · "NovaTech" → "NT" · "L'Oréal" → "LO". */
export function clientInitials(name: string): string {
  const words = name
    .split(/[\s'-]+/)
    .map((w) => w.replace(/[^A-Za-zÀ-ÿ]/g, ''))
    .filter(Boolean)
  if (words.length === 0) return '?'
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}
