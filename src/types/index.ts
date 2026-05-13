// ─── Enums / Unions ────────────────────────────────────────────────────────────

export type Phase = 'Kickoff' | 'Onboarding' | 'Run' | 'Renew'

export type NiveauSante = 'Excellent' | 'Bon' | 'À surveiller' | 'À risque'

export type StatutRdv = 'prévu' | 'réalisé' | 'annulé'

export type StatutAtelier = 'prévu' | 'réalisé' | 'annulé'

export type StatutUpsell = 'en_cours' | 'gagné' | 'perdu'

export type StatutAction = 'à faire' | 'en cours' | 'fait'

export type StatutDemandeAtelier = 'demandé' | 'approuvé' | 'rejeté' | 'planifié'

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
  tags?: string[]               // Phase 5 : tags contextuels (QBR / Run / Risque…)
  updatedAt?: string            // ISO — dernière modif (édition inline)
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

export type UpsellPeriod = 'par an' | 'potentiel' | 'one-shot'

export interface OpportuniteUpsell {
  id: string
  titre: string
  montantEstime: number
  probabilite: number   // 0-100
  statut: StatutUpsell
  dateCreation: string
  notes?: string
  detail?: string         // détail court affiché sur la carte ("Passage Tokens → Holistique...")
  stage?: number          // 1 à 4 — étape du processus d'upsell
  stageLabel?: string     // libellé de l'étape ("Proposition envoyée", "À qualifier"...)
  period?: UpsellPeriod   // type de revenu
}

export interface QBRDocument {
  id: string
  titre: string
  date: string
  lien?: string
  notes?: string
}

export interface ActionPlanItem {
  id: string
  titre: string
  description?: string
  dateEcheance: string                // ISO date
  owner: 'CSM' | 'Client'
  statut: StatutAction
  phase: Phase
  ordre: number
  dateCreation: string                // ISO date
  dateRealisation?: string            // ISO date — quand passé en "fait"
  ressources?: {
    kitIds?: string[]                 // refs vers CatalogueKit.id
    atelierIds?: string[]             // refs vers CatalogueAtelier.id
    liens?: { titre: string; url: string }[]
  }
}

export interface AtelierRequest {
  id: string
  atelierId: string                   // référence vers CatalogueAtelier.id
  dateProposee?: string               // ISO date souhaitée
  nbParticipantsEstime?: number
  message?: string                    // mot du client
  statut: StatutDemandeAtelier
  dateCreation: string                // ISO date
  reponseCSM?: string                 // commentaire interne CSM lors du traitement
  dateTraitement?: string             // ISO date
}

// ─── Formule & modules Teale ───────────────────────────────────────────────────

export type FormuleTeale = 'Holistique' | 'Tokens' | 'Digital'

export interface ModulesTeale {
  joy: boolean              // JOY déployé
  callOrientation: boolean  // Call d'orientation
  pulse: boolean            // Pulse
}

// ─── Contacts (référent, sponsor, bien-être) ───────────────────────────────────

export type ContactRole = 'DRH' | 'CEO' | 'Référent bien-être' | 'Autre'

export interface Contact {
  id: string
  name: string
  role: ContactRole
  email: string
  phone?: string
  isPrimary: boolean        // référent principal (badge "Référente")
  isSponsor: boolean        // sponsor exécutif
}

// ─── Synchro & santé compte ────────────────────────────────────────────────────

export type SyncMode = 'sirh' | 'manual'

export interface ClientLicenses {
  used: number
  total: number
}

export interface ClientTokens {
  consumed: number
  allocated: number
  unit: 'LT' | 'tokens'
}

// ─── Entité Client ──────────────────────────────────────────────────────────────

export interface Client {
  id: string
  nom: string
  logo?: string                       // URL ou data URL (upload via FileReader)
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
  actionPlan?: ActionPlanItem[]
  atelierRequests?: AtelierRequest[]
  backofficeUrl?: string
  formule?: FormuleTeale      // formule contractuelle (Holistique / Tokens / Digital)
  modules?: ModulesTeale      // modules activés / déployés

  // 🆕 Phase 2 — financier & contacts
  arr?: number                        // ARR en € (annual recurring revenue)
  licenses?: ClientLicenses           // licences utilisées / total
  tokens?: ClientTokens               // LT consommés / alloués
  ltPerUser?: number                  // LT par personne / an (info Holistique)
  activationRate?: number             // taux d'activation 0-100
  healthScore?: number                // 0-100 (calculé ou manuel)
  csmRiskNote?: string                // note manuelle du CSM signalant un risque
  syncMode?: SyncMode                 // SIRH ou manuel
  lastListingUpdate?: string          // ISO date dernière mise à jour listing
  walletReminderSent?: boolean        // rappel de recharge wallet déjà envoyé
  contacts?: Contact[]                // référents / sponsors / bien-être
  archivedAt?: string                 // ISO timestamp ; si présent → client archivé
  atelierQuotaPerYear?: number        // quota d'ateliers contractuels par an (défaut 4)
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

// ─── Planning thématique trimestriel ────────────────────────────────────────────

export type QuarterId = 'Q1' | 'Q2' | 'Q3' | 'Q4'
export type ActionType = 'kit' | 'atelier' | 'pulse' | 'qbr'
export type ActionStatus = 'planned' | 'in-progress' | 'done' | 'late' | 'pending'
export type QuarterStatus = 'upcoming' | 'current' | 'done'
export type ActionMonth = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12

export interface QuarterTheme {
  id: QuarterId
  year: number
  themeName: string
  description?: string
  startDate: string             // ISO date
  endDate: string               // ISO date
  status: QuarterStatus         // computed à la lecture
}

export interface PlannedActionMetadata {
  participants?: number
  duration?: number             // minutes
  format?: 'hybride' | 'présentiel' | 'distanciel'
  sharedAt?: string             // ISO date
  visibleToClient?: boolean
  kitId?: string                // ref CatalogueKit.id si l'action vient du catalogue
  atelierId?: string            // ref CatalogueAtelier.id si l'action vient du catalogue
}

export interface PlannedAction {
  id: string
  clientId: string
  quarterId: QuarterId
  year: number
  month: ActionMonth
  type: ActionType
  name: string
  description?: string
  scheduledDate?: string        // ISO date
  status: ActionStatus
  metadata?: PlannedActionMetadata
}

export interface AnnualPlan {
  clientId: string
  year: number
  quarters: QuarterTheme[]
  actions: PlannedAction[]
}

// ─── Ateliers — workflow complet (Phase 4) ─────────────────────────────────────

export type AtelierFormat = 'hybride' | 'présentiel' | 'distanciel'
export type AtelierProposalStatus = 'pending' | 'accepted' | 'rejected'
export type AtelierStatus = 'pending-date' | 'date-confirmed' | 'happening' | 'done' | 'cancelled'
export type AtelierAuthorType = 'client' | 'csm'

export interface AtelierProposal {
  id: string
  date: string                        // ISO date YYYY-MM-DD
  startTime: string                   // "14:00"
  endTime: string                     // "15:30"
  proposedBy: AtelierAuthorType
  status: AtelierProposalStatus
  createdAt: string                   // ISO
}

export interface AtelierComment {
  id: string
  authorId: string
  authorName: string
  authorType: AtelierAuthorType
  message: string
  createdAt: string                   // ISO
}

export interface Atelier {
  id: string
  clientId: string
  topic: string                       // ex: "Sommeil et énergie"
  description?: string
  format: AtelierFormat
  duration: number                    // minutes
  expectedParticipants?: number
  status: AtelierStatus
  proposals: AtelierProposal[]        // 1 à 4 dates proposées
  comments: AtelierComment[]
  livestormEventUrl?: string
  livestormSubscribers: number
  createdAt: string                   // ISO
  confirmedDate?: string              // ISO date quand acceptée
  confirmedAt?: string                // ISO timestamp validation CSM
  cancelledAt?: string                // ISO timestamp annulation
  cancelReason?: string
  countsAgainstQuota?: boolean        // annulation tardive comptée
  lastReminderAt?: string             // ISO — dernier rappel auto envoyé
  careTeamNotifiedAt?: string         // ISO — quand l'équipe Care a été notifiée
  // Communication & ressources (sélectionnées par le CSM, visibles côté client)
  communicationKitId?: string         // référence vers CatalogueKit.id
  pdfUrl?: string                     // PDF de l'atelier (URL ou data URL)
  // Feedback post-atelier (rempli par le client)
  actualParticipants?: number
  feedback?: string
  rating?: number                     // 0-5 (notation client après l'atelier)
  feedbackSubmittedAt?: string        // ISO timestamp soumission feedback
}

// ─── Tâches CSM (SCRUD) ─────────────────────────────────────────────────────────

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent'
export type TaskStatus = 'todo' | 'in-progress' | 'done'
// Catégories étoffées en Phase 6 (qbr / onboarding / wallet / comm / listing)
export type TaskCategory = 'qbr' | 'onboarding' | 'renewal' | 'comm' | 'wallet' | 'listing' | 'other'

export interface Task {
  id: string
  label: string
  description?: string
  clientId?: string
  category?: TaskCategory
  dueDate?: string                  // ISO date (YYYY-MM-DD)
  priority: TaskPriority
  status: TaskStatus
  order: number                     // pour drag-and-drop
  createdAt: string                 // ISO
  updatedAt?: string                // ISO
}

// ─── Activity feed (sidebar Dashboard) ─────────────────────────────────────────

export type ActivityEventType =
  | 'listing-uploaded'
  | 'workshop-requested'
  | 'kit-sent'
  | 'note-added'
  | 'qbr-completed'
  | 'meeting-held'

export interface ActivityEvent {
  id: string
  type: ActivityEventType
  /** Texte HTML inline simple (ex: "<strong>Marie Dupont</strong> a uploadé un nouveau listing") */
  description: string
  actorName?: string
  clientName?: string
  createdAt: string                  // ISO timestamp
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
