// =============================================================================
// Bibliothèque de communication Teale — modèle riche.
// Remplace l'ancien CatalogueKit (migration 1:1 préservant les IDs kit-1..kit-6).
// =============================================================================

export type KitSection =
  | 'lancement'           // Réussir ses premières communications
  | 'actualites'          // Relayer les nouveautés Teale
  | 'atelier'             // Lié à un atelier collectif
  | 'theme-rh'            // Animation annuelle / thèmes RH

export type KitFormat =
  | 'email'
  | 'visuel'
  | 'affiche'
  | 'video'
  | 'carrousel'
  | 'article'
  | 'guide'

export type KitAudience =
  | 'tous-collaborateurs'
  | 'managers'
  | 'rh'
  | 'parents'
  | 'nouveaux-arrivants'

export interface KitFile {
  id: string
  name: string
  format: KitFormat
  fileUrl: string
  fileSize?: number
  previewUrl?: string
  downloadUrl: string
  copyableContent?: string
}

export interface CommKit {
  id: string
  slug: string
  section: KitSection
  title: string
  shortDescription: string
  longDescription?: string
  thematique: string
  formats: KitFormat[]
  audience: KitAudience[]
  estimatedReadTime?: number
  recommendedSendTime?: string
  coverImageUrl?: string
  thumbnailUrl?: string
  files: KitFile[]
  isNew?: boolean
  publishedAt: string                  // ISO YYYY-MM-DD (cohérent projet)
  updatedAt: string
  tags: string[]
  relatedWorkshopIds?: string[]
  relatedKitIds?: string[]
  proposeIf?: string[]
}

// ─── Animation annuelle ─────────────────────────────────────────────────────

export interface AnnualTheme {
  id: string
  slug: string
  month: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12
  year?: number
  name: string
  description: string
  longDescription?: string
  color: string
  emoji: string
  suggestedKitIds: string[]
  suggestedWorkshopIds?: string[]
  /** Plan de communication suggéré, semaine par semaine */
  communicationPlan?: { week: number; label: string; kitIds?: string[]; workshopIds?: string[] }[]
}

// ─── Helpers de présentation ────────────────────────────────────────────────

export const SECTION_META: Record<KitSection, { label: string; emoji: string; gradient: string; color: string }> = {
  'lancement':  { label: 'Lancement',         emoji: '🚀', gradient: 'linear-gradient(135deg, #FCE3C5, #F5B891)', color: '#B8841C' },
  'actualites': { label: 'Actualités',        emoji: '✨', gradient: 'linear-gradient(135deg, #FDF1E8, #E68FB6)', color: '#7C4DBE' },
  'atelier':    { label: 'Ateliers',          emoji: '🎯', gradient: 'linear-gradient(135deg, #DCEAF1, #E68FB6)', color: '#2F6F8F' },
  'theme-rh':   { label: 'Animation annuelle', emoji: '📅', gradient: 'linear-gradient(135deg, #B650E8, #E68FB6)', color: '#7C4DBE' },
}

export const FORMAT_META: Record<KitFormat, { label: string; emoji: string }> = {
  email:     { label: 'Email',     emoji: '✉️' },
  visuel:    { label: 'Visuel',    emoji: '🖼️' },
  affiche:   { label: 'Affiche',   emoji: '📄' },
  video:     { label: 'Vidéo',     emoji: '🎬' },
  carrousel: { label: 'Carrousel', emoji: '🎠' },
  article:   { label: 'Article',   emoji: '📰' },
  guide:     { label: 'Guide',     emoji: '📘' },
}

export const AUDIENCE_META: Record<KitAudience, { label: string; emoji: string }> = {
  'tous-collaborateurs': { label: 'Tous collaborateurs', emoji: '🌍' },
  'managers':            { label: 'Managers',            emoji: '🎯' },
  'rh':                  { label: 'RH',                  emoji: '💼' },
  'parents':             { label: 'Parents',             emoji: '👪' },
  'nouveaux-arrivants':  { label: 'Nouveaux arrivants',  emoji: '🌱' },
}

export const MONTH_NAMES_FR = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
] as const
