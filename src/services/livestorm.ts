import type { Atelier } from '../types'

// =============================================================================
// LiveStorm — stub d'intégration
// À brancher plus tard sur l'API LiveStorm (POST /events) avec une clé API.
// =============================================================================

export interface LivestormEvent {
  url: string
  externalId: string
}

/**
 * Crée un événement LiveStorm pour l'atelier (stub local).
 * Remplacer par un vrai fetch vers `https://api.livestorm.co/v1/events` quand
 * la clé API sera disponible.
 */
export async function createLivestormEvent(atelier: Atelier): Promise<LivestormEvent> {
  // Simulation d'un appel réseau (50 ms)
  await new Promise((resolve) => setTimeout(resolve, 50))

  const externalId = `ls-${atelier.id}-${Date.now()}`
  // URL placeholder — pointe vers livestorm.co avec un slug parlant
  const slug = atelier.topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40)
  const url = `https://app.livestorm.co/teale/${slug}-${externalId.slice(-6)}`

  if (typeof console !== 'undefined') {
    console.info('[livestorm.stub] event créé', { externalId, url, atelier: atelier.topic })
  }

  return { url, externalId }
}
