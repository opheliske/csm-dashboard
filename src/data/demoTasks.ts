import type { Task } from '../types'

// =============================================================================
// Tâches démo — pour amorcer le SCRUD à la première ouverture
// =============================================================================

const today = new Date().toISOString().split('T')[0]
const tomorrow = new Date(Date.now() + 86_400_000).toISOString().split('T')[0]
const inThreeDays = new Date(Date.now() + 3 * 86_400_000).toISOString().split('T')[0]
const inTenDays = new Date(Date.now() + 10 * 86_400_000).toISOString().split('T')[0]

export const DEMO_TASKS: Task[] = [
  {
    id: 'task-demo-1',
    label: 'Appeler la DRH de NovaTech Solutions',
    description: 'Suivi de la santé du compte — risque de churn',
    clientId: 'client-1',
    category: 'comm',
    dueDate: today,
    priority: 'urgent',
    status: 'todo',
    order: 0,
    createdAt: today,
  },
  {
    id: 'task-demo-2',
    label: "Préparer la QBR de relance",
    clientId: 'client-1',
    category: 'qbr',
    dueDate: tomorrow,
    priority: 'high',
    status: 'todo',
    order: 1,
    createdAt: today,
  },
  {
    id: 'task-demo-3',
    label: "Relancer la proposition d'upsell",
    clientId: 'client-3',
    category: 'comm',
    dueDate: today,
    priority: 'high',
    status: 'todo',
    order: 2,
    createdAt: today,
  },
  {
    id: 'task-demo-4',
    label: 'Programmer le kit "Pauses actives au bureau"',
    clientId: 'client-1',
    category: 'comm',
    dueDate: inThreeDays,
    priority: 'medium',
    status: 'todo',
    order: 3,
    createdAt: today,
  },
  {
    id: 'task-demo-5',
    label: 'Vérifier le nouveau listing reçu',
    clientId: 'client-2',
    category: 'listing',
    dueDate: today,
    priority: 'medium',
    status: 'in-progress',
    order: 4,
    createdAt: today,
  },
  {
    id: 'task-demo-6',
    label: "Partager le rapport d'usage 2025",
    clientId: 'client-1',
    category: 'comm',
    priority: 'low',
    status: 'done',
    order: 5,
    createdAt: today,
  },
  {
    id: 'task-demo-7',
    label: 'Préparer le kick-off',
    clientId: 'client-2',
    category: 'onboarding',
    dueDate: inTenDays,
    priority: 'medium',
    status: 'todo',
    order: 6,
    createdAt: today,
  },
]
