import { differenceInCalendarDays, parseISO } from 'date-fns'

// =============================================================================
// Règles métier ateliers (Phase 4)
// Pures, testables, isolées de l'UI/storage.
// =============================================================================

/** Délai minimal entre une demande et la 1ère date proposée (jours calendaires). */
export const MIN_PROPOSAL_LEAD_DAYS = 30
/** Seuil d'avertissement pour une annulation (jours avant la date confirmée). */
export const CANCEL_WARN_DAYS = 30
/** Seuil interdiction d'annulation pure (forcer le report). */
export const CANCEL_FORBID_DAYS = 7

export interface ProposalValidation {
  ok: boolean
  reason?: string
}

/**
 * Valide qu'une date proposée est >= aujourd'hui + MIN_PROPOSAL_LEAD_DAYS.
 * @param proposalDate ISO date (YYYY-MM-DD) ou Date
 * @param today date de référence (par défaut now)
 */
export function validateProposalDate(
  proposalDate: string | Date,
  today: Date = new Date()
): ProposalValidation {
  const target = typeof proposalDate === 'string' ? parseISO(proposalDate) : proposalDate
  if (Number.isNaN(target.getTime())) {
    return { ok: false, reason: 'Date invalide' }
  }
  const days = differenceInCalendarDays(target, today)
  if (days < MIN_PROPOSAL_LEAD_DAYS) {
    return {
      ok: false,
      reason: `Une date proposée doit être au moins ${MIN_PROPOSAL_LEAD_DAYS} jours après aujourd'hui (actuellement J+${days}).`,
    }
  }
  return { ok: true }
}

/**
 * Valide une liste de propositions :
 *  - 1 à 4 dates
 *  - chaque date >= J+30
 *  - chaque créneau valide (start < end)
 */
export function validateProposalsList(
  proposals: { date: string; startTime: string; endTime: string }[],
  today: Date = new Date()
): ProposalValidation {
  if (proposals.length < 1) return { ok: false, reason: 'Au moins une date proposée est requise.' }
  if (proposals.length > 4) return { ok: false, reason: 'Quatre dates proposées maximum.' }

  for (const p of proposals) {
    const dateCheck = validateProposalDate(p.date, today)
    if (!dateCheck.ok) return dateCheck
    if (!isValidTimeRange(p.startTime, p.endTime)) {
      return { ok: false, reason: `Créneau invalide : ${p.startTime} → ${p.endTime}` }
    }
  }
  return { ok: true }
}

function isValidTimeRange(start: string, end: string): boolean {
  const re = /^\d{1,2}:\d{2}$/
  if (!re.test(start) || !re.test(end)) return false
  return toMinutes(start) < toMinutes(end)
}

function toMinutes(t: string): number {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

// ─── Politique d'annulation ──────────────────────────────────────────────────

export type CancellationPolicy = 'simple' | 'warn-quota' | 'forbidden'

export interface CancellationDecision {
  policy: CancellationPolicy
  daysUntil: number
  message: string
  countsAgainstQuota: boolean
}

/**
 * Détermine la politique d'annulation en fonction du délai jusqu'à la date confirmée.
 *  - > 30 jours : annulation simple
 *  - <= 30 jours et > 7 jours : décompté du quota (avertissement)
 *  - <= 7 jours : interdit (forcer un report)
 */
export function getCancellationPolicy(
  confirmedDate: string | Date,
  today: Date = new Date()
): CancellationDecision {
  const target = typeof confirmedDate === 'string' ? parseISO(confirmedDate) : confirmedDate
  const days = differenceInCalendarDays(target, today)

  if (days <= CANCEL_FORBID_DAYS) {
    return {
      policy: 'forbidden',
      daysUntil: days,
      message:
        `Atelier dans ${Math.max(days, 0)} jour${days > 1 ? 's' : ''} : annulation interdite. Proposez plutôt un report.`,
      countsAgainstQuota: false,
    }
  }
  if (days <= CANCEL_WARN_DAYS) {
    return {
      policy: 'warn-quota',
      daysUntil: days,
      message:
        `Atelier dans ${days} jours. Une annulation à moins de ${CANCEL_WARN_DAYS} jours sera décomptée du quota.`,
      countsAgainstQuota: true,
    }
  }
  return {
    policy: 'simple',
    daysUntil: days,
    message: 'Annulation simple (sans impact sur le quota).',
    countsAgainstQuota: false,
  }
}

// ─── Rappels auto ────────────────────────────────────────────────────────────

/** Délai entre deux rappels au client tant que la demande est en attente de date. */
export const REMINDER_INTERVAL_DAYS = 7

/**
 * Indique si un nouveau rappel doit être envoyé au client.
 * @param createdAt date de création de la demande
 * @param lastReminderAt date du dernier rappel envoyé (optionnel)
 * @param today date de référence
 */
export function shouldSendReminder(
  createdAt: string | Date,
  lastReminderAt: string | Date | undefined,
  today: Date = new Date()
): boolean {
  const lastSignal = lastReminderAt ?? createdAt
  const lastDate = typeof lastSignal === 'string' ? parseISO(lastSignal) : lastSignal
  const days = differenceInCalendarDays(today, lastDate)
  return days >= REMINDER_INTERVAL_DAYS
}
