import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { differenceInDays, parseISO, subDays, format } from 'date-fns'
import { fr } from 'date-fns/locale'
import type { NiveauSante, Phase, Client } from '../types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ─── Dates ──────────────────────────────────────────────────────────────────────

export function getChurnNoticeDate(client: Client): Date {
  if (client.dateChurnNotice) return parseISO(client.dateChurnNotice)
  // défaut : fin de contrat - 90 jours
  return subDays(parseISO(client.dateFinContrat), 90)
}

export function joursAvantChurn(client: Client): number {
  return differenceInDays(getChurnNoticeDate(client), new Date())
}

export function formatDate(iso: string, fmt = 'dd MMM yyyy'): string {
  try {
    return format(parseISO(iso), fmt, { locale: fr })
  } catch {
    return iso
  }
}

export function formatDateTime(iso: string): string {
  return formatDate(iso, "dd MMM yyyy 'à' HH:mm")
}

export function toISODate(date: Date): string {
  return format(date, 'yyyy-MM-dd')
}

// ─── Couleurs phase ──────────────────────────────────────────────────────────────

export const PHASE_CONFIG: Record<Phase, { bg: string; text: string; border: string; label: string }> = {
  Kickoff: {
    bg: 'bg-blue-100 dark:bg-blue-900/30',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-200 dark:border-blue-800',
    label: 'Kickoff',
  },
  Onboarding: {
    bg: 'bg-violet-100 dark:bg-violet-900/30',
    text: 'text-violet-700 dark:text-violet-300',
    border: 'border-violet-200 dark:border-violet-800',
    label: 'Onboarding',
  },
  Run: {
    bg: 'bg-emerald-100 dark:bg-emerald-900/30',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-800',
    label: 'Run',
  },
  Renew: {
    bg: 'bg-amber-100 dark:bg-amber-900/30',
    text: 'text-amber-700 dark:text-amber-300',
    border: 'border-amber-200 dark:border-amber-800',
    label: 'Renew',
  },
}

// ─── Couleurs santé ──────────────────────────────────────────────────────────────

export const SANTE_CONFIG: Record<NiveauSante, { bg: string; text: string; dot: string; label: string }> = {
  Excellent: {
    bg: 'bg-emerald-100 dark:bg-emerald-900/30',
    text: 'text-emerald-700 dark:text-emerald-300',
    dot: 'bg-emerald-500',
    label: 'Excellent',
  },
  Bon: {
    bg: 'bg-teal-100 dark:bg-teal-900/30',
    text: 'text-teal-700 dark:text-teal-300',
    dot: 'bg-teal-500',
    label: 'Bon',
  },
  'À surveiller': {
    bg: 'bg-amber-100 dark:bg-amber-900/30',
    text: 'text-amber-700 dark:text-amber-300',
    dot: 'bg-amber-500',
    label: 'À surveiller',
  },
  'À risque': {
    bg: 'bg-red-100 dark:bg-red-900/30',
    text: 'text-red-700 dark:text-red-300',
    dot: 'bg-red-500',
    label: 'À risque',
  },
}

// Pour recharts : couleur hex par niveau de santé
export const SANTE_COLOR: Record<NiveauSante, string> = {
  Excellent: '#10B981',
  Bon: '#14B8A6',
  'À surveiller': '#F59E0B',
  'À risque': '#EF4444',
}

export const SANTE_SCORE: Record<NiveauSante, number> = {
  Excellent: 4,
  Bon: 3,
  'À surveiller': 2,
  'À risque': 1,
}

// ─── ID generation ───────────────────────────────────────────────────────────────

export function generateId(): string {
  return crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)
}

// ─── Alertes ─────────────────────────────────────────────────────────────────────

export function getChurnUrgency(jours: number): 'red' | 'orange' | 'neutral' {
  if (jours <= 30) return 'red'
  if (jours <= 90) return 'orange'
  return 'neutral'
}
