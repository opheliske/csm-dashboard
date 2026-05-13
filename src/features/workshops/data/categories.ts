import type { WorkshopCategory } from '../types'

export const WORKSHOP_CATEGORIES: WorkshopCategory[] = [
  {
    id: 'prevention',
    number: '01',
    name: 'Prévenir les risques en santé mentale',
    description:
      'Introduction aux concepts fondamentaux de la santé mentale pour sensibiliser, comprendre les bases et reconnaître les premiers signes.',
    color: '#C0392B',
    icon: '🛡️',
  },
  {
    id: 'stress-emotions',
    number: '02',
    name: 'Gestion du stress et des émotions',
    description:
      'Connaître les outils pratiques pour évacuer son stress de manière efficace, mieux comprendre ses réactions et apaiser ses émotions.',
    color: '#B8841C',
    icon: '🧘',
  },
  {
    id: 'epanouissement',
    number: '03',
    name: 'Épanouissement',
    description:
      'Donner les clefs pour aider chacun à se développer, mieux comprendre son propre fonctionnement et booster ses capacités.',
    color: '#2F8F5C',
    icon: '🌱',
  },
  {
    id: 'relations',
    number: '04',
    name: 'Relations aux autres',
    description:
      "Comprendre les clés de la communication et de l'échange pour améliorer ses relations professionnelles et personnelles.",
    color: '#2F6F8F',
    icon: '🤝',
  },
  {
    id: 'resilience',
    number: '05',
    name: 'Résilience',
    description:
      'Acquérir des compétences avancées et devenir des ambassadeurs de la santé mentale, capables de jouer un rôle clé dans la sensibilisation et le soutien autour d\'eux.',
    color: '#7C4DBE',
    icon: '💪',
  },
]

export function getCategory(id: string): WorkshopCategory | undefined {
  return WORKSHOP_CATEGORIES.find((c) => c.id === id)
}
