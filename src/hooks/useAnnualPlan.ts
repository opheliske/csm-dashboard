import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { DEMO_PLANS } from '../data/demoPlanning'
import { QUARTERS, buildDefaultQuarterTheme, getQuarterStatus } from '../features/planning/planningUtils'
import type { AnnualPlan, PlannedAction, QuarterId, QuarterTheme } from '../types'

const STORAGE_KEY = 'teale-csm-annual-plans'

type PlansMap = Record<string, AnnualPlan>

function planKey(clientId: string, year: number): string {
  return `${clientId}-${year}`
}

function buildEmptyPlan(clientId: string, year: number): AnnualPlan {
  return {
    clientId,
    year,
    quarters: QUARTERS.map((q) => buildDefaultQuarterTheme(q, year)),
    actions: [],
  }
}

/** Recalcule le statut courant des trimestres à chaque lecture (dépend de la date) */
function refreshQuarterStatuses(plan: AnnualPlan): AnnualPlan {
  const today = new Date()
  return {
    ...plan,
    quarters: plan.quarters.map((q) => ({
      ...q,
      status: getQuarterStatus(q.id, plan.year, today),
    })),
  }
}

export function useAnnualPlan() {
  const [plans, setPlans] = useLocalStorage<PlansMap>(STORAGE_KEY, DEMO_PLANS)

  const getPlan = useCallback(
    (clientId: string, year: number): AnnualPlan => {
      const key = planKey(clientId, year)
      const stored = plans[key] ?? buildEmptyPlan(clientId, year)
      return refreshQuarterStatuses(stored)
    },
    [plans]
  )

  const upsertPlan = useCallback(
    (plan: AnnualPlan) => {
      setPlans((prev) => ({ ...prev, [planKey(plan.clientId, plan.year)]: plan }))
    },
    [setPlans]
  )

  const addAction = useCallback(
    (clientId: string, year: number, action: Omit<PlannedAction, 'id' | 'clientId' | 'year'>): PlannedAction => {
      const key = planKey(clientId, year)
      const newAction: PlannedAction = {
        ...action,
        id: `pa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        clientId,
        year,
      }
      setPlans((prev) => {
        const current = prev[key] ?? buildEmptyPlan(clientId, year)
        return { ...prev, [key]: { ...current, actions: [...current.actions, newAction] } }
      })
      return newAction
    },
    [setPlans]
  )

  const updateAction = useCallback(
    (clientId: string, year: number, actionId: string, patch: Partial<PlannedAction>) => {
      const key = planKey(clientId, year)
      setPlans((prev) => {
        const current = prev[key]
        if (!current) return prev
        return {
          ...prev,
          [key]: {
            ...current,
            actions: current.actions.map((a) => (a.id === actionId ? { ...a, ...patch } : a)),
          },
        }
      })
    },
    [setPlans]
  )

  const deleteAction = useCallback(
    (clientId: string, year: number, actionId: string) => {
      const key = planKey(clientId, year)
      setPlans((prev) => {
        const current = prev[key]
        if (!current) return prev
        return {
          ...prev,
          [key]: { ...current, actions: current.actions.filter((a) => a.id !== actionId) },
        }
      })
    },
    [setPlans]
  )

  const setQuarterTheme = useCallback(
    (clientId: string, year: number, quarterId: QuarterId, patch: Partial<Pick<QuarterTheme, 'themeName' | 'description'>>) => {
      const key = planKey(clientId, year)
      setPlans((prev) => {
        const current = prev[key] ?? buildEmptyPlan(clientId, year)
        return {
          ...prev,
          [key]: {
            ...current,
            quarters: current.quarters.map((q) => (q.id === quarterId ? { ...q, ...patch } : q)),
          },
        }
      })
    },
    [setPlans]
  )

  const duplicatePlan = useCallback(
    (clientId: string, fromYear: number, toYear: number) => {
      const fromKey = planKey(clientId, fromYear)
      const toKey = planKey(clientId, toYear)
      const source = plans[fromKey]
      if (!source) return
      setPlans((prev) => {
        const newQuarters = source.quarters.map((q) => ({
          ...q,
          year: toYear,
          ...(() => {
            const dates = buildDefaultQuarterTheme(q.id, toYear)
            return { startDate: dates.startDate, endDate: dates.endDate }
          })(),
        }))
        const newActions = source.actions.map((a) => ({
          ...a,
          id: `pa-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          year: toYear,
          status: 'planned' as const,
          scheduledDate: a.scheduledDate?.replace(String(fromYear), String(toYear)),
        }))
        return {
          ...prev,
          [toKey]: { clientId, year: toYear, quarters: newQuarters, actions: newActions },
        }
      })
    },
    [plans, setPlans]
  )

  return {
    getPlan,
    upsertPlan,
    addAction,
    updateAction,
    deleteAction,
    setQuarterTheme,
    duplicatePlan,
  }
}
