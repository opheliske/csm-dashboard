import type { Atelier } from '../types'

// =============================================================================
// Ateliers démo — Phase 4
// Aligné sur la maquette 02-ateliers-workflow.html
// =============================================================================

const today = new Date('2026-05-04')
function plusDays(n: number): string {
  const d = new Date(today)
  d.setDate(d.getDate() + n)
  return d.toISOString().slice(0, 10)
}

export const DEMO_ATELIERS: Atelier[] = [
  // ── Atelier 1 : en attente de date (étape 2/4) ──────────────────────────
  {
    id: 'at-1',
    clientId: 'client-3',                           // EcoStart
    topic: 'Sommeil et énergie',
    description: 'Atelier collectif sur les routines de récupération.',
    format: 'hybride',
    duration: 90,
    expectedParticipants: 30,
    status: 'pending-date',
    proposals: [
      { id: 'pr-1-1', date: plusDays(33), startTime: '14:00', endTime: '15:30', proposedBy: 'client', status: 'pending', createdAt: plusDays(-3) },
      { id: 'pr-1-2', date: plusDays(40), startTime: '10:00', endTime: '11:30', proposedBy: 'client', status: 'pending', createdAt: plusDays(-3) },
      { id: 'pr-1-3', date: plusDays(52), startTime: '14:00', endTime: '15:30', proposedBy: 'client', status: 'pending', createdAt: plusDays(-3) },
    ],
    comments: [
      {
        id: 'cm-1-1', authorId: 'ct-3-1', authorName: 'Camille Roussel',
        authorType: 'client', message: "Bonjour ! On préfère le matin si possible, l'après-midi nos équipes sont en réunion produit.",
        createdAt: plusDays(-3),
      },
      {
        id: 'cm-1-2', authorId: 'csm-1', authorName: 'Sophie Lambert',
        authorType: 'csm', message: "Noté ! Je préfère le créneau du 13 juin du coup. Vous pouvez confirmer de votre côté ?",
        createdAt: plusDays(-2),
      },
    ],
    livestormSubscribers: 0,
    createdAt: plusDays(-6),
    lastReminderAt: plusDays(-2),
  },

  // ── Atelier 2 : confirmé avec LiveStorm ─────────────────────────────────
  {
    id: 'at-2',
    clientId: 'client-1',                           // NovaTech
    topic: 'Gestion du stress',
    description: 'Apprentissage de techniques anti-stress pour les équipes managers.',
    format: 'hybride',
    duration: 90,
    expectedParticipants: 50,
    status: 'date-confirmed',
    proposals: [
      { id: 'pr-2-1', date: plusDays(10), startTime: '10:00', endTime: '11:30', proposedBy: 'client', status: 'accepted', createdAt: plusDays(-20) },
      { id: 'pr-2-2', date: plusDays(17), startTime: '14:00', endTime: '15:30', proposedBy: 'client', status: 'rejected', createdAt: plusDays(-20) },
    ],
    comments: [
      {
        id: 'cm-2-1', authorId: 'ct-1-1', authorName: 'Marie Dupont',
        authorType: 'client', message: "Plutôt 50 inscrits, on a élargi la cible aux managers de proximité.",
        createdAt: plusDays(-15),
      },
      {
        id: 'cm-2-2', authorId: 'csm-1', authorName: 'Sophie Lambert',
        authorType: 'csm', message: "Parfait, je remonte la jauge LiveStorm à 50.",
        createdAt: plusDays(-14),
      },
    ],
    livestormEventUrl: 'https://app.livestorm.co/teale/gestion-du-stress-novatech',
    livestormSubscribers: 32,
    createdAt: plusDays(-25),
    confirmedDate: plusDays(10),
    confirmedAt: plusDays(-12),
    careTeamNotifiedAt: plusDays(-12),
  },

  // ── Atelier 3 : terminé ─────────────────────────────────────────────────
  {
    id: 'at-3',
    clientId: 'client-1',
    topic: 'Mieux dormir',
    format: 'distanciel',
    duration: 60,
    expectedParticipants: 30,
    status: 'done',
    proposals: [
      { id: 'pr-3-1', date: plusDays(-99), startTime: '14:00', endTime: '15:00', proposedBy: 'client', status: 'accepted', createdAt: plusDays(-130) },
    ],
    comments: [],
    livestormEventUrl: 'https://app.livestorm.co/teale/mieux-dormir-novatech',
    livestormSubscribers: 28,
    createdAt: plusDays(-130),
    confirmedDate: plusDays(-99),
    confirmedAt: plusDays(-120),
    careTeamNotifiedAt: plusDays(-120),
  },
]
