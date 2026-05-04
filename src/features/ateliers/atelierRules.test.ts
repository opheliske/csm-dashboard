import { describe, it, expect } from 'vitest'
import {
  validateProposalDate,
  validateProposalsList,
  getCancellationPolicy,
  shouldSendReminder,
  MIN_PROPOSAL_LEAD_DAYS,
  CANCEL_FORBID_DAYS,
  CANCEL_WARN_DAYS,
} from './atelierRules'

const today = new Date('2026-05-04T10:00:00Z')

function isoPlusDays(d: number): string {
  const date = new Date(today)
  date.setDate(date.getDate() + d)
  return date.toISOString().slice(0, 10)
}

// =============================================================================
// validateProposalDate — règle des 30 jours
// =============================================================================

describe('validateProposalDate', () => {
  it('refuse une date dans le passé', () => {
    const res = validateProposalDate(isoPlusDays(-1), today)
    expect(res.ok).toBe(false)
  })

  it('refuse une date à J+1 (trop proche)', () => {
    const res = validateProposalDate(isoPlusDays(1), today)
    expect(res.ok).toBe(false)
    expect(res.reason).toMatch(/30 jours/)
  })

  it(`refuse une date à J+${MIN_PROPOSAL_LEAD_DAYS - 1}`, () => {
    const res = validateProposalDate(isoPlusDays(MIN_PROPOSAL_LEAD_DAYS - 1), today)
    expect(res.ok).toBe(false)
  })

  it(`accepte exactement J+${MIN_PROPOSAL_LEAD_DAYS}`, () => {
    const res = validateProposalDate(isoPlusDays(MIN_PROPOSAL_LEAD_DAYS), today)
    expect(res.ok).toBe(true)
  })

  it('accepte une date bien dans le futur', () => {
    const res = validateProposalDate(isoPlusDays(60), today)
    expect(res.ok).toBe(true)
  })

  it('refuse une chaîne invalide', () => {
    const res = validateProposalDate('not-a-date', today)
    expect(res.ok).toBe(false)
  })
})

// =============================================================================
// validateProposalsList
// =============================================================================

describe('validateProposalsList', () => {
  it('refuse une liste vide', () => {
    const res = validateProposalsList([], today)
    expect(res.ok).toBe(false)
  })

  it('refuse plus de 4 propositions', () => {
    const list = Array.from({ length: 5 }, (_, i) => ({
      date: isoPlusDays(31 + i),
      startTime: '14:00',
      endTime: '15:30',
    }))
    const res = validateProposalsList(list, today)
    expect(res.ok).toBe(false)
    expect(res.reason).toMatch(/maximum/i)
  })

  it('refuse si une date est < J+30', () => {
    const res = validateProposalsList(
      [
        { date: isoPlusDays(35), startTime: '10:00', endTime: '11:00' },
        { date: isoPlusDays(15), startTime: '10:00', endTime: '11:00' },
      ],
      today
    )
    expect(res.ok).toBe(false)
  })

  it('refuse un créneau avec end <= start', () => {
    const res = validateProposalsList(
      [{ date: isoPlusDays(40), startTime: '15:00', endTime: '14:00' }],
      today
    )
    expect(res.ok).toBe(false)
    expect(res.reason).toMatch(/Créneau/)
  })

  it('accepte 1 à 4 propositions valides', () => {
    const list = [
      { date: isoPlusDays(35), startTime: '10:00', endTime: '11:30' },
      { date: isoPlusDays(45), startTime: '14:00', endTime: '15:30' },
    ]
    const res = validateProposalsList(list, today)
    expect(res.ok).toBe(true)
  })
})

// =============================================================================
// getCancellationPolicy
// =============================================================================

describe('getCancellationPolicy', () => {
  it(`interdit l'annulation à J-${CANCEL_FORBID_DAYS}`, () => {
    const decision = getCancellationPolicy(isoPlusDays(CANCEL_FORBID_DAYS), today)
    expect(decision.policy).toBe('forbidden')
    expect(decision.countsAgainstQuota).toBe(false)
  })

  it("interdit l'annulation à J-0", () => {
    const decision = getCancellationPolicy(isoPlusDays(0), today)
    expect(decision.policy).toBe('forbidden')
  })

  it(`avertit quota à J-${CANCEL_WARN_DAYS}`, () => {
    const decision = getCancellationPolicy(isoPlusDays(CANCEL_WARN_DAYS), today)
    expect(decision.policy).toBe('warn-quota')
    expect(decision.countsAgainstQuota).toBe(true)
  })

  it(`avertit quota entre J-${CANCEL_FORBID_DAYS + 1} et J-${CANCEL_WARN_DAYS}`, () => {
    const decision = getCancellationPolicy(isoPlusDays(15), today)
    expect(decision.policy).toBe('warn-quota')
  })

  it('annulation simple à J-31', () => {
    const decision = getCancellationPolicy(isoPlusDays(31), today)
    expect(decision.policy).toBe('simple')
    expect(decision.countsAgainstQuota).toBe(false)
  })

  it('annulation simple à J-90', () => {
    const decision = getCancellationPolicy(isoPlusDays(90), today)
    expect(decision.policy).toBe('simple')
  })
})

// =============================================================================
// shouldSendReminder
// =============================================================================

describe('shouldSendReminder', () => {
  it("envoie un rappel si la demande date d'il y a >= 7 jours et aucun rappel envoyé", () => {
    expect(shouldSendReminder(isoPlusDays(-7), undefined, today)).toBe(true)
  })

  it('ne renvoie pas si dernier rappel < 7j', () => {
    expect(shouldSendReminder(isoPlusDays(-30), isoPlusDays(-3), today)).toBe(false)
  })

  it('renvoie si dernier rappel >= 7j', () => {
    expect(shouldSendReminder(isoPlusDays(-30), isoPlusDays(-7), today)).toBe(true)
  })

  it("n'envoie pas de rappel si la demande date d'aujourd'hui", () => {
    expect(shouldSendReminder(isoPlusDays(0), undefined, today)).toBe(false)
  })
})
