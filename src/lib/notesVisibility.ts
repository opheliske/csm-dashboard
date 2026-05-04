import type { Note } from '../types'

// =============================================================================
// notesVisibility — garde-fou pour s'assurer qu'aucune note ne fuite côté
// portail client.
//
// Règle Teale (Phase 5) : TOUTES les notes sont strictement privées et
// internes à l'équipe CSM. Le client ne doit JAMAIS y avoir accès.
//
// Tout code côté portail (`src/pages/portal/**`) DOIT passer par ce helper
// pour récupérer "les notes visibles". Il retourne toujours un tableau vide
// quel que soit le contenu fourni.
// =============================================================================

/**
 * Filtre les notes destinées au portail client.
 * Retourne TOUJOURS un tableau vide : aucune note ne doit fuiter côté client.
 */
export function getPortalNotes(_notes: Note[]): Note[] {
  // Réservé à de futurs paramètres (ex: filtre temporel) si la règle change.
  void _notes
  return []
}

/**
 * Indique si une note peut être exposée au portail client.
 * Toujours `false` en l'état — utilisé par les guards de routes / API.
 */
export function isNoteVisibleToClient(_note: Note): boolean {
  void _note
  return false
}
