import { useCallback } from 'react'
import { useLocalStorage } from './useLocalStorage'
import { DEMO_TASKS } from '../data/demoTasks'
import { generateId } from '../lib/utils'
import type { Task } from '../types'

const STORAGE_KEY = 'teale-csm-tasks'

export type NewTaskInput = Omit<Task, 'id' | 'order' | 'createdAt' | 'updatedAt' | 'status'> & {
  status?: Task['status']
}

export function useTasks() {
  const [tasks, setTasks] = useLocalStorage<Task[]>(STORAGE_KEY, DEMO_TASKS)

  const addTask = useCallback(
    (input: NewTaskInput): Task => {
      const newTask: Task = {
        ...input,
        id: `task-${generateId()}`,
        status: input.status ?? 'todo',
        order: 0, // top
        createdAt: new Date().toISOString(),
      }
      setTasks((prev) => {
        // décale les autres tâches
        const shifted = prev.map((t) => ({ ...t, order: t.order + 1 }))
        return [newTask, ...shifted]
      })
      return newTask
    },
    [setTasks]
  )

  const updateTask = useCallback(
    (id: string, patch: Partial<Task>) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t))
      )
    },
    [setTasks]
  )

  const deleteTask = useCallback(
    (id: string) => {
      setTasks((prev) => prev.filter((t) => t.id !== id))
    },
    [setTasks]
  )

  const toggleDone = useCallback(
    (id: string) => {
      setTasks((prev) =>
        prev.map((t) => {
          if (t.id !== id) return t
          const status: Task['status'] = t.status === 'done' ? 'todo' : 'done'
          return { ...t, status, updatedAt: new Date().toISOString() }
        })
      )
    },
    [setTasks]
  )

  /** Réordonne les tâches en remplaçant le tableau dans l'ordre fourni */
  const reorderTasks = useCallback(
    (orderedIds: string[]) => {
      setTasks((prev) => {
        const byId = new Map(prev.map((t) => [t.id, t]))
        const reordered: Task[] = []
        orderedIds.forEach((id, idx) => {
          const t = byId.get(id)
          if (t) {
            reordered.push({ ...t, order: idx })
            byId.delete(id)
          }
        })
        // tâches non réordonnées (ex: filtrées) gardent leur position après
        const tail = Array.from(byId.values()).map((t, i) => ({ ...t, order: orderedIds.length + i }))
        return [...reordered, ...tail]
      })
    },
    [setTasks]
  )

  return { tasks, addTask, updateTask, deleteTask, toggleDone, reorderTasks }
}
