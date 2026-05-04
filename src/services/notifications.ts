import type { Atelier, Client } from '../types'

// =============================================================================
// Notifications — stubs (logs console pour l'instant)
// À brancher plus tard sur le backend mail / Slack côté Teale.
// =============================================================================

const CARE_TEAM_EMAIL = 'care@teale.fr'

/** Notifie l'équipe Care qu'une date d'atelier vient d'être confirmée. */
export async function notifyCareTeam(atelier: Atelier, client: Client): Promise<void> {
  await new Promise((r) => setTimeout(r, 30))
  if (typeof console !== 'undefined') {
    console.info('[notifications.stub] notif Care', {
      to: CARE_TEAM_EMAIL,
      subject: `Nouvel atelier confirmé — ${client.nom} · ${atelier.topic}`,
      atelierId: atelier.id,
      date: atelier.confirmedDate,
    })
  }
}

/** Envoie un rappel au client (atelier en attente de date). */
export async function sendClientDateReminder(atelier: Atelier, client: Client): Promise<void> {
  await new Promise((r) => setTimeout(r, 30))
  const primary = client.contacts?.find((c) => c.isPrimary)
  if (typeof console !== 'undefined') {
    console.info('[notifications.stub] rappel client', {
      to: primary?.email ?? '(pas de contact référent)',
      subject: `Rappel — proposez une date pour l'atelier ${atelier.topic}`,
      atelierId: atelier.id,
    })
  }
}
