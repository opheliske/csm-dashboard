// =============================================================================
// Chat client ↔ CSM — modèle.
// 1 conversation par client (1:1 entre le client et son CSM assigné).
// =============================================================================

export type ChatAuthorType = 'csm' | 'client'

export interface ChatMessage {
  id: string
  clientId: string
  authorType: ChatAuthorType
  authorId: string
  authorName: string
  content: string
  createdAt: string                 // ISO timestamp
  /** Marqueurs de lecture par le destinataire (l'autre côté). */
  readByCsmAt?: string              // l'auteur est 'client' → le CSM a lu
  readByClientAt?: string           // l'auteur est 'csm'    → le client a lu
}
