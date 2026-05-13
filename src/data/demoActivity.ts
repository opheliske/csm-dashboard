import type { ActivityEvent } from '../types'

// Seed démo — événements affichés dans la sidebar du Dashboard.
// Pas d'instrumentation des actions réelles pour l'instant.
const now = Date.now()
const minutes = (m: number) => new Date(now - m * 60_000).toISOString()
const hours   = (h: number) => new Date(now - h * 60 * 60_000).toISOString()
const days    = (d: number) => new Date(now - d * 24 * 60 * 60_000).toISOString()

export const DEMO_ACTIVITY: ActivityEvent[] = [
  {
    id: 'ev-1',
    type: 'workshop-requested',
    description: '<strong>Bouygues</strong> a demandé un atelier "Stress & charge mentale"',
    clientName: 'Bouygues',
    createdAt: minutes(45),
  },
  {
    id: 'ev-2',
    type: 'listing-uploaded',
    description: '<strong>Marie Dupont</strong> a uploadé un nouveau listing collaborateurs',
    actorName: 'Marie Dupont',
    clientName: 'Decathlon',
    createdAt: hours(2),
  },
  {
    id: 'ev-3',
    type: 'kit-sent',
    description: 'Kit <strong>« Pauses actives »</strong> envoyé à <strong>3 clients</strong>',
    createdAt: hours(5),
  },
  {
    id: 'ev-4',
    type: 'note-added',
    description: '<strong>Sophie Lambert</strong> a ajouté une note sur le QBR',
    actorName: 'Sophie Lambert',
    clientName: 'Veolia',
    createdAt: hours(8),
  },
  {
    id: 'ev-5',
    type: 'qbr-completed',
    description: 'QBR Q1 finalisée pour <strong>L\'Oréal</strong>',
    clientName: 'L\'Oréal',
    createdAt: days(1),
  },
  {
    id: 'ev-6',
    type: 'meeting-held',
    description: 'Point trimestriel tenu avec <strong>Société Générale</strong>',
    clientName: 'Société Générale',
    createdAt: days(2),
  },
  {
    id: 'ev-7',
    type: 'kit-sent',
    description: 'Kit <strong>« Sommeil »</strong> envoyé à <strong>Carrefour</strong>',
    clientName: 'Carrefour',
    createdAt: days(3),
  },
  {
    id: 'ev-8',
    type: 'workshop-requested',
    description: '<strong>Orange</strong> a demandé un atelier "Sommeil et énergie"',
    clientName: 'Orange',
    createdAt: days(4),
  },
]
