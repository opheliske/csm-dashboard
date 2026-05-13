import { useMemo } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { DEMO_ACTIVITY } from '../data/demoActivity'
import type { ActivityEvent } from '../types'

const STORAGE_KEY = 'teale-csm-activity'

/** Lecture seule du fil d'activité — seedé via DEMO_ACTIVITY. */
export function useActivity() {
  const [events] = useLocalStorage<ActivityEvent[]>(STORAGE_KEY, DEMO_ACTIVITY)

  const sorted = useMemo(
    () => [...events].sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [events]
  )

  return { events: sorted }
}
