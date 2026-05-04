import type {
  QuarterId,
  ActionType,
  ActionStatus,
  QuarterStatus,
  ActionMonth,
  PlannedAction,
  QuarterTheme,
} from '../../types'

// =============================================================================
// Constantes & helpers du planning thématique trimestriel
// =============================================================================

export const QUARTERS: QuarterId[] = ['Q1', 'Q2', 'Q3', 'Q4']

export const QUARTER_MONTHS: Record<QuarterId, [ActionMonth, ActionMonth, ActionMonth]> = {
  Q1: [1, 2, 3],
  Q2: [4, 5, 6],
  Q3: [7, 8, 9],
  Q4: [10, 11, 12],
}

export const QUARTER_PERIODS: Record<QuarterId, string> = {
  Q1: 'Janv → Mars',
  Q2: 'Avr → Juin',
  Q3: 'Juil → Sept',
  Q4: 'Oct → Déc',
}

/** Couleurs CSS variables — basées sur le statut du trimestre */
export const QUARTER_STATUS_COLORS: Record<QuarterStatus, { color: string; bg: string }> = {
  done:     { color: 'var(--q-done)',     bg: 'var(--q-done-bg)' },
  current:  { color: 'var(--q-current)',  bg: 'var(--q-current-bg)' },
  upcoming: { color: 'var(--q-upcoming)', bg: 'var(--q-upcoming-bg)' },
}

export function getQuarterColors(status: QuarterStatus) {
  return QUARTER_STATUS_COLORS[status]
}

/** Thèmes par défaut quand on initialise un plan vierge */
export const DEFAULT_QUARTER_THEMES: Record<QuarterId, string> = {
  Q1: 'Stress & Sommeil',
  Q2: 'Énergie au travail',
  Q3: 'Communication & relations',
  Q4: 'Bilan & projection',
}

export const ACTION_TYPE_LABEL: Record<ActionType, string> = {
  kit:     'Communication',
  atelier: 'Atelier',
  pulse:   'Pulse',
  qbr:     'QBR',
}

export const ACTION_TYPE_ICON: Record<ActionType, string> = {
  kit:     '📧',
  atelier: '🧘',
  pulse:   '📊',
  qbr:     '📈',
}

export const MONTH_NAMES: Record<ActionMonth, string> = {
  1: 'Janvier', 2: 'Février', 3: 'Mars',
  4: 'Avril', 5: 'Mai', 6: 'Juin',
  7: 'Juillet', 8: 'Août', 9: 'Septembre',
  10: 'Octobre', 11: 'Novembre', 12: 'Décembre',
}

// ─── Périmètre d'un trimestre ───────────────────────────────────────────────

export function getQuarterDates(quarterId: QuarterId, year: number): { startDate: string; endDate: string } {
  const months = QUARTER_MONTHS[quarterId]
  const startMonth = months[0]
  const endMonth = months[2]
  // ISO dates au format YYYY-MM-DD
  const start = `${year}-${String(startMonth).padStart(2, '0')}-01`
  // Dernier jour du mois fin
  const lastDay = new Date(year, endMonth, 0).getDate()
  const end = `${year}-${String(endMonth).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
  return { startDate: start, endDate: end }
}

export function getQuarterStatus(quarterId: QuarterId, year: number, today = new Date()): QuarterStatus {
  const { startDate, endDate } = getQuarterDates(quarterId, year)
  const start = new Date(startDate)
  const end = new Date(endDate)
  if (today < start) return 'upcoming'
  if (today > end) return 'done'
  return 'current'
}

export function getMonthStatus(month: ActionMonth, year: number, today = new Date()): QuarterStatus {
  const monthStart = new Date(year, month - 1, 1)
  const monthEnd = new Date(year, month, 0)
  if (today < monthStart) return 'upcoming'
  if (today > monthEnd) return 'done'
  return 'current'
}

export function getQuarterIdForMonth(month: ActionMonth): QuarterId {
  if (month <= 3) return 'Q1'
  if (month <= 6) return 'Q2'
  if (month <= 9) return 'Q3'
  return 'Q4'
}

// ─── Stats & progress ───────────────────────────────────────────────────────

export interface QuarterStats {
  total: number
  done: number
  inProgress: number
  planned: number
  late: number
  byType: Record<ActionType, number>
  progressPercent: number
}

export function computeQuarterStats(actions: PlannedAction[]): QuarterStats {
  const stats: QuarterStats = {
    total: actions.length,
    done: 0,
    inProgress: 0,
    planned: 0,
    late: 0,
    byType: { kit: 0, atelier: 0, pulse: 0, qbr: 0 },
    progressPercent: 0,
  }
  actions.forEach((a) => {
    if (a.status === 'done') stats.done++
    else if (a.status === 'in-progress') stats.inProgress++
    else if (a.status === 'late') stats.late++
    else stats.planned++
    stats.byType[a.type]++
  })
  stats.progressPercent = stats.total > 0 ? Math.round((stats.done / stats.total) * 100) : 0
  return stats
}

// ─── Statut item card ────────────────────────────────────────────────────────

export const ACTION_STATUS_COLOR: Record<ActionStatus, string> = {
  planned:       'var(--teale-ink-muted)',
  'in-progress': 'var(--status-notice)',
  done:          'var(--status-run)',
  late:          'var(--status-risk)',
  pending:       'var(--teale-ink-muted)',
}

export const ACTION_STATUS_TAG: Record<ActionStatus, { label: string; tone: 'confirmed' | 'attente' | 'suggested' }> = {
  planned:       { label: 'Planifié',  tone: 'attente' },
  'in-progress': { label: 'En cours',  tone: 'attente' },
  done:          { label: 'Terminé',   tone: 'confirmed' },
  late:          { label: 'En retard', tone: 'suggested' },
  pending:       { label: 'À valider', tone: 'attente' },
}

// ─── Construction d'un plan vide ─────────────────────────────────────────────

export function buildDefaultQuarterTheme(quarterId: QuarterId, year: number): QuarterTheme {
  const { startDate, endDate } = getQuarterDates(quarterId, year)
  return {
    id: quarterId,
    year,
    themeName: DEFAULT_QUARTER_THEMES[quarterId],
    startDate,
    endDate,
    status: getQuarterStatus(quarterId, year),
  }
}

// ─── Suggestions Teale par thématique ────────────────────────────────────────

export interface SuggestedAction {
  type: ActionType
  name: string
  description: string
  month: ActionMonth
  metadata?: PlannedAction['metadata']
}

const SUGGESTIONS_BY_THEME: { match: RegExp; items: (year: number, q: QuarterId) => SuggestedAction[] }[] = [
  {
    match: /énergie/i,
    items: (_, q) => [
      { type: 'kit',     name: 'Kit "Réveil & énergie matinale"', description: 'Partage suggéré semaine 1 d\'avril · 5 min de lecture', month: QUARTER_MONTHS[q][0] },
      { type: 'atelier', name: "Atelier \"Gestion de l'énergie\"", description: 'Format hybride · 90 min · ~30 participants',          month: QUARTER_MONTHS[q][0], metadata: { format: 'hybride', duration: 90, participants: 30 } },
      { type: 'pulse',   name: 'Pulse "Niveau d\'énergie"',        description: '3 questions · 3 minutes · à lancer mi-avril',         month: QUARTER_MONTHS[q][0] },
    ],
  },
  {
    match: /communication|relations/i,
    items: (_, q) => [
      { type: 'kit',     name: 'Kit "Feedback constructif"',                 description: '4 min de lecture · partage en début de mois', month: QUARTER_MONTHS[q][0] },
      { type: 'atelier', name: 'Atelier "Communication non violente"',       description: 'Présentiel · 2h · 25 participants',           month: QUARTER_MONTHS[q][1], metadata: { format: 'présentiel', duration: 120, participants: 25 } },
      { type: 'pulse',   name: 'Pulse "Qualité des relations au travail"',   description: '5 questions · à lancer mi-quarter',           month: QUARTER_MONTHS[q][1] },
    ],
  },
  {
    match: /bilan|projection/i,
    items: (_, q) => [
      { type: 'qbr',     name: 'QBR de fin d\'année',                        description: 'Bilan annuel · planifier 2 semaines avant', month: QUARTER_MONTHS[q][2] },
      { type: 'kit',     name: 'Kit "Bilan & objectifs 2027"',               description: 'Communication interne · partage en novembre', month: QUARTER_MONTHS[q][1] },
      { type: 'atelier', name: 'Atelier "Vision 2027 & priorités"',          description: 'Hybride · 90 min · CODIR + managers',         month: QUARTER_MONTHS[q][1], metadata: { format: 'hybride', duration: 90 } },
    ],
  },
  {
    match: /stress|sommeil/i,
    items: (_, q) => [
      { type: 'kit',     name: 'Kit "Comprendre le stress"',                description: 'Partage suggéré début de mois · 5 min',  month: QUARTER_MONTHS[q][0] },
      { type: 'atelier', name: 'Atelier "Mieux dormir"',                    description: 'Visio · 60 min · jusqu\'à 50 participants', month: QUARTER_MONTHS[q][0], metadata: { format: 'distanciel', duration: 60 } },
      { type: 'pulse',   name: 'Pulse "Qualité du sommeil"',                description: '4 questions · à lancer mi-trimestre',     month: QUARTER_MONTHS[q][1] },
    ],
  },
]

export function getSuggestionsForTheme(themeName: string, year: number, quarterId: QuarterId): SuggestedAction[] {
  const match = SUGGESTIONS_BY_THEME.find(({ match }) => match.test(themeName))
  if (match) return match.items(year, quarterId)
  // Fallback générique
  return [
    { type: 'kit',     name: 'Kit de communication',  description: 'Partage suggéré début de trimestre',         month: QUARTER_MONTHS[quarterId][0] },
    { type: 'atelier', name: 'Atelier collaborateurs', description: 'Format à définir · 60-90 min',              month: QUARTER_MONTHS[quarterId][1] },
    { type: 'pulse',   name: 'Pulse de mi-trimestre', description: 'Questionnaire court à lancer mi-quarter',    month: QUARTER_MONTHS[quarterId][1] },
  ]
}
