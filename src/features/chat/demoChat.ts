import type { ChatMessage } from './types'

const now = Date.now()
const minutes = (m: number) => new Date(now - m * 60_000).toISOString()
const hours   = (h: number) => new Date(now - h * 60 * 60_000).toISOString()
const days    = (d: number) => new Date(now - d * 24 * 60 * 60_000).toISOString()

// =============================================================================
// Conversation démo entre Sophie Lambert (CSM) et les contacts primaires.
// IDs client cohérents avec demoData.ts (client-1, client-2, client-3).
// =============================================================================

export const DEMO_CHAT: ChatMessage[] = [
  // ─── client-1 (NovaTech / Marie Dupont) ──────────────────────────────────
  {
    id: 'msg-c1-1', clientId: 'client-1', authorType: 'csm',
    authorId: 'csm-1', authorName: 'Sophie Lambert',
    content: "Bonjour Marie, j'espère que tout va bien ! Je voulais faire un point rapide sur l'activation des managers en vue du prochain QBR.",
    createdAt: days(3),
    readByClientAt: days(2),
  },
  {
    id: 'msg-c1-2', clientId: 'client-1', authorType: 'client',
    authorId: 'ct-1-1', authorName: 'Marie Dupont',
    content: "Bonjour Sophie ! Bien noté, je vous propose un créneau jeudi 11h, ça vous convient ?",
    createdAt: days(2),
    readByCsmAt: days(2),
  },
  {
    id: 'msg-c1-3', clientId: 'client-1', authorType: 'csm',
    authorId: 'csm-1', authorName: 'Sophie Lambert',
    content: 'Parfait, jeudi 11h c\'est calé. Je vous envoie l\'invitation.',
    createdAt: days(2),
    readByClientAt: days(2),
  },
  {
    id: 'msg-c1-4', clientId: 'client-1', authorType: 'client',
    authorId: 'ct-1-1', authorName: 'Marie Dupont',
    content: "Petite question d'ici là : on a un manager qui revient d'arrêt long, vous avez un kit dédié à la reprise ?",
    createdAt: hours(4),
    // pas de readByCsmAt → non lu côté CSM
  },

  // ─── client-3 (EcoStart / Camille Roussel) ───────────────────────────────
  {
    id: 'msg-c3-1', clientId: 'client-3', authorType: 'csm',
    authorId: 'csm-1', authorName: 'Sophie Lambert',
    content: 'Hello Camille, suite à notre échange : voici le kit Sommeil que je vous ai promis. À déployer en priorité sur les équipes terrain.',
    createdAt: hours(8),
    readByClientAt: hours(7),
  },
  {
    id: 'msg-c3-2', clientId: 'client-3', authorType: 'client',
    authorId: 'ct-3-1', authorName: 'Camille Roussel',
    content: 'Top, merci ! Je le diffuse demain matin.',
    createdAt: hours(7),
    readByCsmAt: hours(7),
  },
  {
    id: 'msg-c3-3', clientId: 'client-3', authorType: 'client',
    authorId: 'ct-3-1', authorName: 'Camille Roussel',
    content: "Au passage : pour l'atelier de juin, on aimerait décaler d'une semaine si possible. Vous nous proposez deux nouvelles dates ?",
    createdAt: minutes(20),
  },
]
