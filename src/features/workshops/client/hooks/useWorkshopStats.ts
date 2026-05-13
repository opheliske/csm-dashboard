import { useMemo } from 'react'
import { parseISO } from 'date-fns'
import { useAteliers } from '../../../../hooks/useAteliers'
import { useClients } from '../../../../hooks/useClients'
import type { Atelier } from '../../../../types'

const DEFAULT_QUOTA = 4

export interface ClientWorkshopStats {
  workshopsThisYear: number
  totalParticipants: number
  participantsTrend: number | null    // % vs an dernier (null si pas de comparaison)
  averageRating: number | null         // 0-5 (null si aucun rating)
  quotaUsed: number
  quotaTotal: number
}

function yearOf(iso: string): number | null {
  try { return parseISO(iso).getFullYear() } catch { return null }
}

function isCountedInQuota(a: Atelier): boolean {
  // confirmé / tenu / annulé tardivement (countsAgainstQuota)
  if (a.status === 'date-confirmed' || a.status === 'happening' || a.status === 'done') return true
  if (a.status === 'cancelled' && a.countsAgainstQuota) return true
  return false
}

export function useWorkshopStats(clientId: string | undefined): ClientWorkshopStats {
  const { getForClient } = useAteliers()
  const { getClient } = useClients()

  return useMemo(() => {
    if (!clientId) {
      return {
        workshopsThisYear: 0, totalParticipants: 0, participantsTrend: null,
        averageRating: null, quotaUsed: 0, quotaTotal: DEFAULT_QUOTA,
      }
    }
    const ateliers = getForClient(clientId)
    const client = getClient(clientId)
    const currentYear = new Date().getFullYear()
    const lastYear = currentYear - 1

    const doneThisYear = ateliers.filter((a) => {
      if (a.status !== 'done') return false
      const refIso = a.confirmedDate ?? a.feedbackSubmittedAt ?? a.createdAt
      return yearOf(refIso) === currentYear
    })
    const doneLastYear = ateliers.filter((a) => {
      if (a.status !== 'done') return false
      const refIso = a.confirmedDate ?? a.feedbackSubmittedAt ?? a.createdAt
      return yearOf(refIso) === lastYear
    })

    const sumParticipants = (list: Atelier[]) =>
      list.reduce((s, a) => s + (a.actualParticipants ?? 0), 0)

    const totalParticipants = sumParticipants(doneThisYear)
    const lastYearParticipants = sumParticipants(doneLastYear)
    const participantsTrend = lastYearParticipants > 0
      ? Math.round(((totalParticipants - lastYearParticipants) / lastYearParticipants) * 100)
      : null

    const ratings = ateliers.map((a) => a.rating).filter((r): r is number => typeof r === 'number' && r > 0)
    const averageRating = ratings.length > 0
      ? Math.round((ratings.reduce((s, r) => s + r, 0) / ratings.length) * 10) / 10
      : null

    const quotaUsedList = ateliers.filter((a) => {
      if (!isCountedInQuota(a)) return false
      const refIso = a.confirmedDate ?? a.createdAt
      return yearOf(refIso) === currentYear
    })

    return {
      workshopsThisYear: doneThisYear.length,
      totalParticipants,
      participantsTrend,
      averageRating,
      quotaUsed: quotaUsedList.length,
      quotaTotal: client?.atelierQuotaPerYear ?? DEFAULT_QUOTA,
    }
  }, [clientId, getForClient, getClient])
}
