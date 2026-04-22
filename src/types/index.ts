// ─── Enums / Unions ────────────────────────────────────────────────────────────

export type Phase = 'Kickoff' | 'Onboarding' | 'Run' | 'Renew'

export type NiveauSante = 'Excellent' | 'Bon' | 'À surveiller' | 'À risque'

export type StatutRdv = 'prévu' | 'réalisé' | 'annulé'

export type StatutAtelier = 'prévu' | 'réalisé' | 'annulé'

export type StatutUpsell = 'en_cours' | 'gagné' | 'perdu'

// Format des kits : email, intranet, invitation agenda (+ anciens pour compat localStorage)
export type FormatKit = 'email' | 'intranet' | 'invitation-agenda' | 'PDF' | 'vidéo' | 'webinaire'

// Audience cible d'un kit
export type CibleKit = 'managers' | 'salaries' | 'codir' | 'tous'

export type FormatAtelier = 'présentiel' | 'visio' | 'hybride'

// ─── Sous-entités client ────────────────────────────────────────────────────────

export interface HistoriqueSante {
  date: string        // ISO date string
  niveau: NiveauSante
  commentaire?: string
}

export interface Note {
  id: string
  date: string
  auteur: string
  contenu: string
  phase: Phase
}

export interface Rdv {
  id: string
  date: string        // ISO datetime string
  type: string        // ex: "QBR", "Suivi", "Kick-off"
  participants: string[]
  objet: string
  compteRendu?: string
  statut: StatutRdv
  phase: Phase
}

export interface KitPartage {
  id: string
  kitId: string               // référence vers CatalogueKit.id
  datePartage: string
  canal: string               // ex: "Email", "Slack", "WhatsApp"
  phase: Phase
  dateEnvoiPlanifie?: string  // date planifiée d'envoi aux collaborateurs
  cible?: CibleKit            // audience cible (override)
  formatEnvoi?: FormatKit     // format d'envoi (override)
}

export interface AtelierClient {
  id: string
  atelierId: string   // référence vers CatalogueAtelier.id
  dateProgrammee: string
  statut: StatutAtelier
  participants: number
  feedback?: string
  phase: Phase
}

export interface OpportuniteUpsell {
  id: string
  titre: string
  montantEstime: number
  probabilite: number   // 0-100
  statut: StatutUpsell
  dateCreation: string
  notes?: string
}

export interface QBRDocument {
  id: string
  titre: string
  date: string
  lien?: string
  notes?: string
}

// ─── Entité Client ──────────────────────────────────────────────────────────────

export interface Client {
  id: string
  nom: string
  logo?: string
  secteur: string
  nbCollaborateurs: number
  dateDebutContrat: string
  dateFinContrat: string
  dateChurnNotice?: string    // si absent : calculé = dateFinContrat - 90j
  phaseActuelle: Phase
  santeActuelle: NiveauSante
  historiqueSante: HistoriqueSante[]
  opportunitesUpsell: OpportuniteUpsell[]
  notes: Note[]
  rdv: Rdv[]
  kitsPartages: KitPartage[]
  ateliers: AtelierClient[]
  qbrDocuments?: QBRDocument[]
  backofficeUrl?: string
}

// ─── Catalogue kits ─────────────────────────────────────────────────────────────

export interface CatalogueKit {
  id: string
  titre: string
  description: string
  format: FormatKit
  thematique: string
  cible: CibleKit             // audience cible principale
  contenu?: string            // corps du message (texte)
  imageUrls?: string[]        // URLs d'images incluses
  lien?: string               // lien externe optionnel
  letsTalkId?: string         // associé à un Let's Talk Teale
  dateCreation: string
}

// ─── Catalogue ateliers ─────────────────────────────────────────────────────────

export interface CatalogueAtelier {
  id: string
  titre: string
  description: string
  duree: number               // en minutes
  format: FormatAtelier
  thematique: string
  animateur: string
  supportTemplateUrl?: string // lien vers le support/template de présentation
  programme?: string          // description du programme de l'atelier
  dateCreation: string
}

// ─── Let's Talk Teale ───────────────────────────────────────────────────────────

export interface LetsTalk {
  id: string
  titre: string
  date: string                // ISO date
  description?: string
  kitIds?: string[]           // kits de communication associés
}

// ─── Helpers UI ─────────────────────────────────────────────────────────────────

export interface PhaseConfig {
  label: Phase
  color: string
  textColor: string
  borderColor: string
}

export interface SanteConfig {
  label: NiveauSante
  color: string
  textColor: string
  dot: string
}
