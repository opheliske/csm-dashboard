import type { LetsTalk } from '../types'

// =============================================================================
// Actualités Teale — alimentées éditorialement (mock pour la démo)
// =============================================================================

export type NewsCategory = 'plateforme' | 'evenement' | 'ressource' | 'campagne'

export interface TealeNewsItem {
  id: string
  date: string                  // ISO date
  category: NewsCategory
  title: string
  summary: string
  emoji: string
  link?: string
  featured?: boolean
}

export const TEALE_NEWS: TealeNewsItem[] = [
  {
    id: 'news-1',
    date: '2026-05-02',
    category: 'plateforme',
    title: 'Nouveau · Indice de santé mentale agrégé',
    summary:
      "Vos équipes peuvent désormais suivre l'évolution de la santé mentale de l'entreprise via un tableau de bord agrégé et anonymisé, mis à jour chaque trimestre.",
    emoji: '📊',
    featured: true,
  },
  {
    id: 'news-2',
    date: '2026-04-15',
    category: 'evenement',
    title: 'Mental Health Awareness Day — 10 octobre 2026',
    summary:
      'Préparez votre journée mondiale de la santé mentale avec un kit clé en main : webinaire collaborateurs, affiches print, posts intranet et talking points pour les managers.',
    emoji: '🌍',
    featured: true,
  },
  {
    id: 'news-3',
    date: '2026-04-08',
    category: 'ressource',
    title: 'Mois du sommeil — pack collaborateur',
    summary:
      "Le pack mensuel inclut 4 contenus : article scientifique, podcast 12 min, exercice pratique de respiration et témoignage d'une psychologue Teale.",
    emoji: '😴',
  },
  {
    id: 'news-4',
    date: '2026-03-20',
    category: 'campagne',
    title: 'Campagne « Parler du stress au travail »',
    summary:
      'Trois supports prêts à diffuser pour libérer la parole sur le stress dans vos équipes : visuels intranet, modèle email RH, talking points managers.',
    emoji: '💬',
  },
  {
    id: 'news-5',
    date: '2026-02-12',
    category: 'plateforme',
    title: 'Application mobile Teale 2.0 disponible',
    summary:
      'Nouvelle interface, notifications de rendez-vous psychologue et accès offline aux contenus de la librairie. Mise à jour automatique pour vos collaborateurs.',
    emoji: '📱',
  },
]

export const NEWS_CATEGORY_LABEL: Record<NewsCategory, string> = {
  plateforme: 'Plateforme',
  evenement:  'Événement',
  ressource:  'Ressource',
  campagne:   'Campagne',
}

export const NEWS_CATEGORY_TONE: Record<NewsCategory, 'run' | 'info' | 'notice' | 'risk'> = {
  plateforme: 'info',
  evenement:  'notice',
  ressource:  'run',
  campagne:   'risk',
}

// ─── Sessions Let's Talk Teale (calendrier mensuel collaborateurs) ─────────

export const LETS_TALK_SESSIONS: LetsTalk[] = [
  { id: 'lt-1', titre: "Let's Talk Teale · Mai 2026",     date: '2026-05-15', description: 'Session mensuelle collaborateurs — focus burn-out' },
  { id: 'lt-2', titre: "Let's Talk Teale · Juin 2026",    date: '2026-06-19', description: 'Session mensuelle collaborateurs — relations au travail' },
  { id: 'lt-3', titre: "Let's Talk Teale · Juillet 2026", date: '2026-07-17', description: 'Session mensuelle collaborateurs — charge mentale' },
  { id: 'lt-4', titre: "Let's Talk Teale · Septembre 2026", date: '2026-09-18', description: 'Session mensuelle collaborateurs — rentrée & équilibre' },
]
