import { parseISO, isAfter, differenceInDays, format } from 'date-fns'
import { fr } from 'date-fns/locale'
import type { Client, FormuleTeale, ModulesTeale } from '../types'
import { joursAvantChurn } from './utils'

// =============================================================================
// Helpers de présentation pour les cartes du Dashboard.
// Convertissent un Client (modèle métier) en données prêtes à afficher
// selon la maquette de redesign.
// =============================================================================

export type Mood = '😟' | '😌' | '😊' | '🤩'
export type CardStatus = 'urgent' | 'warn' | 'good'
export type PillTone = 'risk' | 'notice' | 'run' | 'info'

export interface StatusPillData {
  label: string
  tone: PillTone
}

export interface ActionItem {
  title: string
  date: string
  priority?: 'normal' | 'warn' | 'urgent'
}

export interface ChurnNoticeLabel {
  text: string
  tone: 'risk' | 'notice' | 'muted'
}

/**
 * Retourne un libellé prêt à afficher pour le délai jusqu'à la churn notice.
 * - jours <= 30 : tone 'risk' (rouge)
 * - jours <= 90 : tone 'notice' (ambre)
 * - sinon       : tone 'muted'
 * - jours <= 0  : "Churn notice dépassée (J+X)" en rouge
 */
export function getChurnNoticeLabel(client: Client): ChurnNoticeLabel {
  const jours = joursAvantChurn(client)
  if (jours < 0) {
    return { text: `Churn notice dépassée · J+${Math.abs(jours)}`, tone: 'risk' }
  }
  if (jours === 0) {
    return { text: "Churn notice aujourd'hui", tone: 'risk' }
  }
  if (jours <= 30) {
    return { text: `Churn notice dans ${jours} jour${jours > 1 ? 's' : ''}`, tone: 'risk' }
  }
  if (jours <= 90) {
    return { text: `Churn notice dans ${jours} jours`, tone: 'notice' }
  }
  // > 90 jours : on affiche en mois pour rester lisible
  const months = Math.round(jours / 30)
  return { text: `Churn notice dans ${months} mois`, tone: 'muted' }
}

// ─── Mood / status ───────────────────────────────────────────────────────────

export function getMood(client: Client): Mood {
  switch (client.santeActuelle) {
    case 'À risque':     return '😟'
    case 'À surveiller': return '😌'
    case 'Bon':          return '😊'
    case 'Excellent':    return '🤩'
  }
}

export function getCardStatus(client: Client): CardStatus {
  if (client.santeActuelle === 'À risque') return 'urgent'
  if (client.santeActuelle === 'À surveiller') return 'warn'
  return 'good'
}

// ─── Pills statut (tags affichés à côté du nom) ──────────────────────────────

export function getStatusPills(client: Client): StatusPillData[] {
  const pills: StatusPillData[] = []
  const jours = joursAvantChurn(client)

  // Pill principale uniquement quand pertinent (Phase 2 : suppression de "Notice J+X"
  // redondante avec la date de renouvellement déjà affichée dans les métadonnées).
  if (client.santeActuelle === 'À risque') {
    pills.push({ label: 'Action urgente', tone: 'risk' })
  } else if (client.santeActuelle === 'À surveiller') {
    pills.push({ label: 'À surveiller', tone: 'notice' })
  } else if (client.santeActuelle === 'Excellent') {
    pills.push({ label: 'Très actif', tone: 'info' })
  } else {
    pills.push({ label: 'En cours', tone: 'run' })
  }

  // Pill renouvellement uniquement si <= 30 jours (signal court terme)
  if (jours > 0 && jours <= 30) {
    pills.push({ label: `Renouvellement J-${jours}`, tone: 'info' })
  }

  return pills
}

// ─── Métadonnées (industrie · taille · activité · renouvellement) ────────────

export function getMetaItems(client: Client): string[] {
  const items: string[] = [
    client.secteur,
    `${client.nbCollaborateurs.toLocaleString('fr-FR')} collaborateurs`,
  ]

  const lastNoteDate = lastActivityISO(client)
  if (lastNoteDate) {
    const days = differenceInDays(new Date(), parseISO(lastNoteDate))
    if (days <= 1) items.push('Dernière activité hier')
    else if (days < 30) items.push(`Activité il y a ${days} j`)
    else items.push(`Inactif depuis ${days} j`)
  }

  try {
    items.push(`Renouvellement ${format(parseISO(client.dateFinContrat), 'd MMM yyyy', { locale: fr })}`)
  } catch {
    /* ignore */
  }

  return items
}

function lastActivityISO(client: Client): string | undefined {
  const dates: string[] = []
  client.notes.forEach((n) => dates.push(n.date))
  client.rdv.filter((r) => r.statut === 'réalisé').forEach((r) => dates.push(r.date))
  client.kitsPartages.forEach((k) => dates.push(k.datePartage))
  if (!dates.length) return undefined
  return dates.sort().reverse()[0]
}

// ─── CTA contextuel ──────────────────────────────────────────────────────────

export function getContextualCTA(client: Client): { label: string; sub: string; subUrgent?: boolean } {
  const today = new Date()
  const jours = joursAvantChurn(client)

  if (client.santeActuelle === 'À risque') {
    const lastNote = client.notes.length ? client.notes[client.notes.length - 1] : null
    const lastDays = lastNote ? differenceInDays(today, parseISO(lastNote.date)) : 0
    return {
      label: 'Contacter →',
      sub: lastDays ? `Dernier rappel J+${lastDays}` : 'Action urgente',
      subUrgent: true,
    }
  }

  if (client.opportunitesUpsell.some((u) => u.statut === 'en_cours')) {
    return { label: "Suivre l'upsell", sub: 'Réponse attendue J+5' }
  }

  if (jours <= 60) {
    return { label: 'Préparer QBR', sub: `QBR ${jours <= 30 ? 'cette semaine' : 'à planifier'}` }
  }

  const nextRdv = client.rdv
    .filter((r) => r.statut === 'prévu' && isAfter(parseISO(r.date), today))
    .sort((a, b) => a.date.localeCompare(b.date))[0]
  if (nextRdv) {
    return {
      label: 'Voir le compte',
      sub: `${nextRdv.type} le ${format(parseISO(nextRdv.date), 'd MMM', { locale: fr })}`,
    }
  }

  return { label: 'Voir le compte', sub: '' }
}

// ─── Formule / modules avec valeurs par défaut ───────────────────────────────

export function getFormule(client: Client): FormuleTeale {
  return client.formule ?? 'Holistique'
}

export function getModules(client: Client): ModulesTeale {
  return client.modules ?? { joy: true, callOrientation: false, pulse: false }
}

// ─── Timeline 2 colonnes ─────────────────────────────────────────────────────

export function getPastActions(client: Client, max = 3): ActionItem[] {
  const today = new Date()
  const items: { title: string; date: Date }[] = []

  client.rdv
    .filter((r) => r.statut === 'réalisé')
    .forEach((r) => items.push({ title: r.objet || r.type, date: parseISO(r.date) }))

  client.notes.forEach((n) => items.push({ title: n.contenu.slice(0, 60), date: parseISO(n.date) }))

  client.ateliers
    .filter((a) => a.statut === 'réalisé')
    .forEach((a) => items.push({ title: 'Atelier réalisé', date: parseISO(a.dateProgrammee) }))

  return items
    .filter((i) => i.date <= today)
    .sort((a, b) => b.date.getTime() - a.date.getTime())
    .slice(0, max)
    .map((i) => ({ title: i.title, date: relativePast(i.date, today) }))
}

export function getUpcomingActions(client: Client, max = 3): ActionItem[] {
  const today = new Date()
  const items: { title: string; date: Date; priority: 'normal' | 'warn' | 'urgent' }[] = []

  client.rdv
    .filter((r) => r.statut === 'prévu' && isAfter(parseISO(r.date), today))
    .forEach((r) => {
      const days = differenceInDays(parseISO(r.date), today)
      const priority = days <= 1 ? 'urgent' : days <= 14 ? 'warn' : 'normal'
      items.push({ title: r.objet || r.type, date: parseISO(r.date), priority })
    })

  if (client.actionPlan) {
    client.actionPlan
      .filter((a) => a.statut !== 'fait')
      .forEach((a) => {
        const d = parseISO(a.dateEcheance)
        if (!isAfter(d, today)) return
        const days = differenceInDays(d, today)
        const priority = days <= 1 ? 'urgent' : days <= 14 ? 'warn' : 'normal'
        items.push({ title: a.titre, date: d, priority })
      })
  }

  return items
    .sort((a, b) => a.date.getTime() - b.date.getTime())
    .slice(0, max)
    .map((i) => ({ title: i.title, date: relativeFuture(i.date, today), priority: i.priority }))
}

function relativePast(date: Date, today: Date): string {
  const days = differenceInDays(today, date)
  if (days <= 0) return "Aujourd'hui"
  if (days === 1) return 'Hier'
  if (days < 14) return `Il y a ${days} j`
  if (days < 60) return `Il y a ${Math.floor(days / 7)} sem.`
  if (days < 365) return `Il y a ${Math.floor(days / 30)} mois`
  return `Il y a ${Math.floor(days / 365)} an${Math.floor(days / 365) > 1 ? 's' : ''}`
}

function relativeFuture(date: Date, today: Date): string {
  const days = differenceInDays(date, today)
  if (days <= 0) return "Aujourd'hui"
  if (days === 1) return 'Demain'
  if (days < 7) return format(date, "EEEE d MMM", { locale: fr })
  return format(date, 'd MMM', { locale: fr })
}

// ─── Upsell affichable ───────────────────────────────────────────────────────

export interface UpsellDisplay {
  title: string
  detail: string
  amountKEur: number
  period: string
  stage: number
  stageLabel: string
}

export function getUpsellDisplay(client: Client): UpsellDisplay | null {
  const upsell = client.opportunitesUpsell.find((u) => u.statut === 'en_cours')
  if (!upsell) return null
  return {
    title: (upsell.stage ?? 1) >= 3 ? 'Upsell en cours' : "Opportunité d'upsell",
    detail: upsell.detail ?? upsell.titre,
    amountKEur: Math.round(upsell.montantEstime / 1000),
    period: upsell.period ?? 'potentiel',
    stage: upsell.stage ?? 1,
    stageLabel: upsell.stageLabel ?? `Étape ${upsell.stage ?? 1}/4`,
  }
}
