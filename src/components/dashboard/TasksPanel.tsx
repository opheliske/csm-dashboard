import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, GripVertical } from 'lucide-react'
import { format, parseISO, differenceInDays, endOfWeek, isAfter } from 'date-fns'
import { fr } from 'date-fns/locale'
import {
  DndContext, closestCenter, KeyboardSensor, PointerSensor,
  useSensor, useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { cn } from '../../lib/utils'
import { useTasks } from '../../hooks/useTasks'
import { useClients } from '../../hooks/useClients'
import { TaskFormDialog, type TaskFormValues } from './TaskFormDialog'
import type { Task, TaskPriority } from '../../types'

// =============================================================================
// TasksPanel — SCRUD complet avec drag-drop, filtres, edit/delete inline
// =============================================================================

type FilterPeriod = 'today' | 'week' | 'all'

const FILTERS: { value: FilterPeriod; label: string }[] = [
  { value: 'today', label: "Aujourd'hui" },
  { value: 'week',  label: 'Cette semaine' },
  { value: 'all',   label: 'Tout' },
]

const PRIORITY_LABEL: Record<TaskPriority, string> = {
  urgent: 'Urgent',
  high:   'Important',
  medium: 'Normal',
  low:    'Faible',
}

const PRIORITY_CLASS: Record<TaskPriority, string> = {
  urgent: 'bg-status-risk-bg text-status-risk',
  high:   'bg-status-notice-bg text-status-notice',
  medium: 'bg-status-info-bg text-status-info',
  low:    'bg-cream text-ink-soft border border-teale-border',
}

export function TasksPanel() {
  const { tasks, addTask, updateTask, deleteTask, toggleDone, reorderTasks } = useTasks()
  const { clients } = useClients()
  const [filter, setFilter] = useState<FilterPeriod>('today')
  const [dialog, setDialog] = useState<{ open: boolean; task: Task | null }>({ open: false, task: null })

  const clientById = useMemo(() => {
    const map: Record<string, string> = {}
    clients.forEach((c) => { map[c.id] = c.nom })
    return map
  }, [clients])

  // Tri par order, puis filtré par période
  const sortedTasks = useMemo(() => [...tasks].sort((a, b) => a.order - b.order), [tasks])
  const visibleTasks = useMemo(() => filterByPeriod(sortedTasks, filter), [sortedTasks, filter])

  const totalDone = visibleTasks.filter((t) => t.status === 'done').length

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const ids = visibleTasks.map((t) => t.id)
    const oldIndex = ids.indexOf(String(active.id))
    const newIndex = ids.indexOf(String(over.id))
    if (oldIndex < 0 || newIndex < 0) return
    const newOrder = arrayMove(ids, oldIndex, newIndex)
    reorderTasks(newOrder)
  }

  function openCreate() {
    setDialog({ open: true, task: null })
  }
  function openEdit(task: Task) {
    setDialog({ open: true, task })
  }
  function handleSave(values: TaskFormValues) {
    if (dialog.task) {
      updateTask(dialog.task.id, values)
    } else {
      addTask(values)
    }
    setDialog({ open: false, task: null })
  }
  function handleDelete(task: Task) {
    if (confirm(`Supprimer la tâche « ${task.label} » ?`)) {
      deleteTask(task.id)
    }
  }

  return (
    <>
      <div className="bg-white border border-teale-border rounded-teale overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-[18px] py-3.5 border-b border-teale-border gap-2">
          <h3 className="font-display font-semibold text-[17px] text-[#1A2433]">Tâches</h3>
          <div className="flex items-center gap-2">
            <span className="text-[11.5px] text-ink-muted bg-cream px-2.5 py-0.5 rounded-full font-semibold">
              {totalDone} / {visibleTasks.length}
            </span>
            <button
              type="button"
              onClick={openCreate}
              className="teale-cta"
            >
              <Plus className="h-3.5 w-3.5" />
              Nouvelle
            </button>
          </div>
        </div>

        {/* Filtres période */}
        <div className="flex gap-1 px-[18px] py-2.5 border-b border-teale-border bg-cream">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setFilter(f.value)}
              className={cn(
                'px-3 py-1 rounded-full text-[12px] font-semibold transition-colors',
                filter === f.value
                  ? 'bg-[#1A2433] text-white'
                  : 'text-ink-soft hover:text-[#1A2433]'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Liste */}
        {visibleTasks.length === 0 ? (
          <div className="px-[18px] py-8 text-center text-[12.5px] text-ink-muted">
            {filter === 'all' ? 'Aucune tâche.' : 'Pas de tâche sur cette période ✨'}
          </div>
        ) : (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={visibleTasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
              <div className="divide-y divide-teale-border">
                {visibleTasks.map((task) => (
                  <SortableTaskRow
                    key={task.id}
                    task={task}
                    clientName={task.clientId ? clientById[task.clientId] : undefined}
                    onToggle={() => toggleDone(task.id)}
                    onEdit={() => openEdit(task)}
                    onDelete={() => handleDelete(task)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}

        {/* Footer */}
        <div className="px-[18px] py-3 border-t border-teale-border bg-cream text-center">
          <Link to="/clients" className="text-[12.5px] text-ink-soft font-medium hover:text-[#1A2433]">
            Voir toutes les tâches →
          </Link>
        </div>
      </div>

      <TaskFormDialog
        open={dialog.open}
        onClose={() => setDialog({ open: false, task: null })}
        initial={dialog.task}
        onSave={handleSave}
      />
    </>
  )
}

// =============================================================================
// Ligne tâche (sortable)
// =============================================================================

interface SortableTaskRowProps {
  task: Task
  clientName?: string
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}

function SortableTaskRow({ task, clientName, onToggle, onEdit, onDelete }: SortableTaskRowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group grid grid-cols-[auto_auto_1fr_auto] gap-3 px-[18px] py-3 items-start hover:bg-cream transition-colors',
        task.status === 'done' && 'opacity-60'
      )}
    >
      {/* Drag handle */}
      <button
        type="button"
        className="cursor-grab active:cursor-grabbing text-ink-muted hover:text-[#1A2433] mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity"
        aria-label="Réorganiser"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      {/* Checkbox */}
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          'w-[18px] h-[18px] mt-0.5 border-[1.5px] border-teale-border-strong rounded-md bg-white cursor-pointer grid place-items-center transition-colors',
          task.status === 'done' && 'bg-[#1A2433] border-[#1A2433]'
        )}
        aria-label={task.status === 'done' ? 'Marquer non fait' : 'Marquer fait'}
      >
        {task.status === 'done' && <span className="text-white text-[11px] font-bold">✓</span>}
      </button>

      {/* Body */}
      <div className="min-w-0">
        <div
          className={cn('text-[13px] font-medium leading-snug text-[#1A2433]', task.status === 'done' && 'line-through')}
        >
          {task.label}
        </div>
        {(clientName || task.dueDate) && (
          <div className="text-[11.5px] text-ink-muted mt-0.5 flex items-center gap-1.5 flex-wrap">
            {clientName && <span className="font-semibold text-ink-soft">{clientName}</span>}
            {clientName && task.dueDate && <span>·</span>}
            {task.dueDate && <DueLabel iso={task.dueDate} />}
          </div>
        )}
        <div className="flex items-center gap-2 mt-1.5">
          <span className={cn('inline-block text-[10px] uppercase tracking-[0.05em] font-bold px-1.5 py-0.5 rounded-full', PRIORITY_CLASS[task.priority])}>
            {PRIORITY_LABEL[task.priority]}
          </span>
        </div>
      </div>

      {/* Actions inline */}
      <div className="flex items-start gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          type="button"
          onClick={onEdit}
          className="p-1.5 rounded-md text-ink-muted hover:bg-white hover:text-[#1A2433]"
          aria-label="Modifier"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="p-1.5 rounded-md text-ink-muted hover:bg-status-risk-bg hover:text-status-risk"
          aria-label="Supprimer"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function DueLabel({ iso }: { iso: string }) {
  try {
    const d = parseISO(iso)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const diff = differenceInDays(d, today)
    if (diff < 0) return <span className="text-status-risk font-semibold">En retard</span>
    if (diff === 0) return <span className="text-status-notice font-semibold">Aujourd'hui</span>
    if (diff === 1) return <span>Demain</span>
    if (diff < 7) return <span>{format(d, 'EEEE', { locale: fr })}</span>
    return <span>{format(d, 'd MMM', { locale: fr })}</span>
  } catch {
    return null
  }
}

function filterByPeriod(tasks: Task[], filter: FilterPeriod): Task[] {
  if (filter === 'all') return tasks
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const endToday = new Date(today)
  endToday.setHours(23, 59, 59, 999)
  const endWeek = endOfWeek(today, { weekStartsOn: 1 })

  return tasks.filter((t) => {
    if (!t.dueDate) return false // sans date → seulement dans "Tout"
    try {
      const d = parseISO(t.dueDate)
      if (filter === 'today') return !isAfter(d, endToday)   // inclut les retards
      if (filter === 'week')  return !isAfter(d, endWeek)    // inclut retards + semaine
    } catch {
      return false
    }
    return true
  })
}
