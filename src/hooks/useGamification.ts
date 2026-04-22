import { useMemo } from 'react'
import { useLocalStorage } from './useLocalStorage'
import type { Client } from '../types'

const STORAGE_KEY = 'teale-csm-progress'

export type BadgeId =
  | 'first-kickoff'
  | '10-rdv'
  | 'onboarding-hero'
  | 'churn-shield'
  | 'upsell-pro'
  | 'joy-legend'

export interface CsmProgress {
  xp: number
  level: number
  levelName: string
  streakDays: number
  unlockedBadges: BadgeId[]
  quarterChurnCount: number
}

export interface BadgeConfig {
  id: BadgeId
  emoji: string
  name: string
  description: string
  condition: string
}

export const BADGES: BadgeConfig[] = [
  { id: 'first-kickoff',   emoji: '🏆', name: 'Premier Kickoff',  description: 'Premier client en phase Kickoff',                 condition: '1 client en phase Kickoff' },
  { id: '10-rdv',          emoji: '💖', name: '10 RDV pro',        description: '10 RDV réalisés cumulés',                         condition: '10 RDV réalisés' },
  { id: 'onboarding-hero', emoji: '🌱', name: 'Onboarding Hero',   description: '3 onboardings complétés avec succès',             condition: '3 phases Onboarding terminées' },
  { id: 'churn-shield',    emoji: '🛡️', name: 'Churn Shield',      description: '1 trimestre sans aucun churn',                    condition: '0 churn sur le trimestre' },
  { id: 'upsell-pro',      emoji: '💎', name: 'Upsell Pro',        description: '50 000 € d\'upsell validé cumulé',               condition: '50k€ d\'upsell gagné' },
  { id: 'joy-legend',      emoji: '👑', name: 'Joy Legend',        description: 'Atteindre le niveau 8',                           condition: 'Niveau 8 atteint' },
]

const LEVEL_THRESHOLDS = [0, 100, 250, 500, 1000, 2000, 3500, 5000]
const LEVEL_NAMES = [
  '', // index 0 unused
  'Joy Novice',
  'Joy Novice',
  'Joy Apprentice',
  'Joy Apprentice',
  'Joy Pro',
  'Joy Master',
  'Joy Master',
  'Joy Legend',
]

function computeLevel(xp: number): { level: number; levelName: string } {
  let level = 1
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (xp >= LEVEL_THRESHOLDS[i]) { level = i + 1; break }
  }
  level = Math.min(level, 8)
  return { level, levelName: LEVEL_NAMES[level] }
}

export function getLevelThreshold(level: number): { current: number; next: number } {
  const idx = Math.min(level - 1, LEVEL_THRESHOLDS.length - 1)
  const next = level < LEVEL_THRESHOLDS.length ? LEVEL_THRESHOLDS[level] : LEVEL_THRESHOLDS[LEVEL_THRESHOLDS.length - 1]
  return { current: LEVEL_THRESHOLDS[idx], next }
}

function deriveProgress(clients: Client[]): Omit<CsmProgress, 'streakDays'> {
  let xp = 0

  const totalRdv = clients.reduce((acc, c) => acc + c.rdv.filter((r) => r.statut === 'réalisé').length, 0)
  xp += totalRdv * 10

  const totalKits = clients.reduce((acc, c) => acc + c.kitsPartages.length, 0)
  xp += totalKits * 15

  const totalAteliers = clients.reduce((acc, c) => acc + c.ateliers.filter((a) => a.statut === 'réalisé').length, 0)
  xp += totalAteliers * 25

  const totalNotes = clients.reduce((acc, c) => acc + c.notes.length, 0)
  xp += totalNotes * 5

  const upsellGagne = clients.reduce(
    (acc, c) => acc + c.opportunitesUpsell.filter((u) => u.statut === 'gagné').reduce((s, u) => s + u.montantEstime, 0),
    0
  )
  xp += Math.floor(upsellGagne / 1000) * 10

  const { level, levelName } = computeLevel(xp)

  // ── Badges ──────────────────────────────────────────────────────────────────
  const unlockedBadges: BadgeId[] = []

  const hasKickoff = clients.some((c) => c.phaseActuelle === 'Kickoff' || c.historiqueSante.length > 0)
  if (hasKickoff) unlockedBadges.push('first-kickoff')

  if (totalRdv >= 10) unlockedBadges.push('10-rdv')

  const onboardingsDone = clients.filter((c) => c.phaseActuelle !== 'Kickoff' && c.phaseActuelle !== 'Onboarding').length
  if (onboardingsDone >= 3) unlockedBadges.push('onboarding-hero')

  const quarterChurnCount = 0
  if (quarterChurnCount === 0 && clients.length > 0) unlockedBadges.push('churn-shield')

  if (upsellGagne >= 50000) unlockedBadges.push('upsell-pro')

  if (level >= 8) unlockedBadges.push('joy-legend')

  return { xp, level, levelName, unlockedBadges, quarterChurnCount }
}

export function useGamification(clients: Client[]) {
  const [saved, setSaved] = useLocalStorage<Partial<CsmProgress>>(STORAGE_KEY, {})

  const derived = useMemo(() => deriveProgress(clients), [clients])

  const streakDays: number = saved.streakDays ?? 18

  const progress: CsmProgress = {
    ...derived,
    streakDays,
  }

  function addXP(amount: number) {
    setSaved((prev) => ({ ...prev, xp: (prev.xp ?? derived.xp) + amount }))
  }

  return { progress, addXP, getLevelThreshold }
}
