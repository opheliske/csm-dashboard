// =============================================================================
// Catalogue d'interventions collectives Teale 2025
// Modèle riche (catégories, intervenants multiples, programme structuré, notes
// internes CSM). Cohabite avec le legacy CatalogueAtelier (utilisé par planning
// et timelines clients) — non migré pour éviter les régressions.
// =============================================================================

export type WorkshopFormat = 'conference' | 'atelier'
export type WorkshopDelivery = 'présentiel' | 'visio' | 'hybride'
export type WorkshopAttendance = 'inscription' | 'libre'

export interface WorkshopFormatSpec {
  type: WorkshopFormat
  duration: number                    // minutes
  maxParticipants?: number            // pour atelier
  delivery: WorkshopDelivery[]
  attendance: WorkshopAttendance
}

export type WorkshopCategoryId =
  | 'prevention'
  | 'stress-emotions'
  | 'epanouissement'
  | 'relations'
  | 'resilience'

export interface WorkshopCategory {
  id: WorkshopCategoryId
  number: string                      // "01", "02"…
  name: string
  description: string
  color: string                       // teinte hex pour le badge
  icon: string                        // emoji
}

export interface WorkshopSpeaker {
  id: string
  name: string
  remoteOnly?: boolean                // true pour Dr Beaulieu
}

export interface WorkshopProgramSection {
  title: string
  bullets: string[]
}

export interface Workshop {
  id: string
  slug: string
  categoryId: WorkshopCategoryId
  title: string
  shortDescription: string
  formats: WorkshopFormatSpec[]
  speakers: string[]                  // WorkshopSpeaker.id
  objectives: string[]
  program: WorkshopProgramSection[]
  targetAudience: string[]
  proposeIf: string[]
  avoidIf?: string[]
  questionsToAsk?: string[]
  isInternalOnly?: boolean
  createdAt: Date
  updatedAt: Date
}
