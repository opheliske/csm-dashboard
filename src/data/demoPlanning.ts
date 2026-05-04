import type { AnnualPlan, PlannedAction } from '../types'
import { buildDefaultQuarterTheme } from '../features/planning/planningUtils'

// =============================================================================
// Plans démo — pré-remplis pour rendre l'UX immédiatement lisible
// =============================================================================

function action(
  clientId: string,
  partial: Omit<PlannedAction, 'clientId'>
): PlannedAction {
  return { ...partial, clientId }
}

/** Plan pour client-1 (NovaTech) — année 2026 */
export const DEMO_PLAN_CLIENT_1_2026: AnnualPlan = {
  clientId: 'client-1',
  year: 2026,
  quarters: [
    { ...buildDefaultQuarterTheme('Q1', 2026), themeName: 'Stress & Sommeil' },
    { ...buildDefaultQuarterTheme('Q2', 2026), themeName: 'Énergie au travail' },
    { ...buildDefaultQuarterTheme('Q3', 2026), themeName: 'Communication & relations' },
    { ...buildDefaultQuarterTheme('Q4', 2026), themeName: 'Bilan & projection' },
  ],
  actions: [
    // ── Q1 — Stress & Sommeil (terminé) ────────────────────────────────────
    action('client-1', {
      id: 'pa-1', quarterId: 'Q1', year: 2026, month: 1, type: 'kit',
      name: 'Kit "Comprendre le stress"', status: 'done',
      scheduledDate: '2026-01-08',
      metadata: { sharedAt: '2026-01-08', visibleToClient: true },
    }),
    action('client-1', {
      id: 'pa-2', quarterId: 'Q1', year: 2026, month: 1, type: 'kit',
      name: 'Newsletter "Mois du sommeil"', status: 'done',
      scheduledDate: '2026-01-22',
      metadata: { sharedAt: '2026-01-22', visibleToClient: true },
    }),
    action('client-1', {
      id: 'pa-3', quarterId: 'Q1', year: 2026, month: 1, type: 'atelier',
      name: 'Atelier "Mieux dormir"', status: 'done',
      scheduledDate: '2026-01-25',
      metadata: { participants: 28, format: 'distanciel', duration: 60, visibleToClient: true },
    }),
    action('client-1', {
      id: 'pa-4', quarterId: 'Q1', year: 2026, month: 2, type: 'kit',
      name: 'Kit "Routine du soir"', status: 'done',
      scheduledDate: '2026-02-12',
      metadata: { sharedAt: '2026-02-12', visibleToClient: true },
    }),
    action('client-1', {
      id: 'pa-5', quarterId: 'Q1', year: 2026, month: 2, type: 'atelier',
      name: 'Atelier "Gestion du stress"', status: 'done',
      scheduledDate: '2026-02-22',
      metadata: { participants: 32, format: 'hybride', duration: 90, visibleToClient: true },
    }),
    action('client-1', {
      id: 'pa-6', quarterId: 'Q1', year: 2026, month: 2, type: 'pulse',
      name: 'Pulse mi-trimestre', status: 'done',
      scheduledDate: '2026-02-28',
      metadata: { visibleToClient: false },
    }),
    action('client-1', {
      id: 'pa-7', quarterId: 'Q1', year: 2026, month: 3, type: 'kit',
      name: 'Kit "Bilan & habitudes"', status: 'done',
      scheduledDate: '2026-03-15',
      metadata: { sharedAt: '2026-03-15', visibleToClient: true },
    }),
    action('client-1', {
      id: 'pa-8', quarterId: 'Q1', year: 2026, month: 3, type: 'qbr',
      name: 'Bilan trimestriel & restitution', status: 'done',
      scheduledDate: '2026-03-28',
      metadata: { visibleToClient: false },
    }),

    // ── Q2 — Énergie au travail (en cours, mai 2026) ───────────────────────
    action('client-1', {
      id: 'pa-9', quarterId: 'Q2', year: 2026, month: 4, type: 'kit',
      name: 'Kit "Réveil & énergie matinale"', status: 'done',
      scheduledDate: '2026-04-09',
      metadata: { sharedAt: '2026-04-09', visibleToClient: true },
    }),
    action('client-1', {
      id: 'pa-10', quarterId: 'Q2', year: 2026, month: 4, type: 'atelier',
      name: 'Atelier "Gestion de l\'énergie"', status: 'done',
      scheduledDate: '2026-04-22',
      metadata: { participants: 30, format: 'hybride', duration: 90, visibleToClient: true },
    }),
    action('client-1', {
      id: 'pa-11', quarterId: 'Q2', year: 2026, month: 5, type: 'kit',
      name: 'Kit "Pauses actives au bureau"', status: 'in-progress',
      scheduledDate: '2026-05-12',
      metadata: { visibleToClient: true },
    }),
    action('client-1', {
      id: 'pa-12', quarterId: 'Q2', year: 2026, month: 5, type: 'pulse',
      name: 'Pulse "Niveau d\'énergie"', status: 'planned',
      scheduledDate: '2026-05-20',
      metadata: { visibleToClient: false },
    }),
    action('client-1', {
      id: 'pa-13', quarterId: 'Q2', year: 2026, month: 6, type: 'atelier',
      name: 'Atelier "Sommeil & récupération"', status: 'planned',
      scheduledDate: '2026-06-10',
      metadata: { format: 'distanciel', duration: 60, visibleToClient: true },
    }),
    action('client-1', {
      id: 'pa-14', quarterId: 'Q2', year: 2026, month: 6, type: 'qbr',
      name: 'QBR de mi-année', status: 'planned',
      scheduledDate: '2026-06-25',
      metadata: { visibleToClient: false },
    }),

    // ── Q3 / Q4 : laissés vides pour montrer les suggestions ───────────────
  ],
}

/** Map exportée — keys au format "clientId-year" */
export const DEMO_PLANS: Record<string, AnnualPlan> = {
  [`${DEMO_PLAN_CLIENT_1_2026.clientId}-${DEMO_PLAN_CLIENT_1_2026.year}`]: DEMO_PLAN_CLIENT_1_2026,
}
