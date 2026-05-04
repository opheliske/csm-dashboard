import { useMemo, useState } from 'react'
import { Plus, Pencil, Trash2, GripVertical, CheckSquare } from 'lucide-react'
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
import { cn } from '../lib/utils'
import { useTasks } from '../hooks/useTasks'
import { useClients } from '../hooks/useClients'
import { TaskFormDialog, type TaskFormValues } from '../components/dashboard/TaskFormDialog'
import type { Task, TaskPriority, TaskStatus } from '../types'

// =============================================================================
// Tasks — vue d'ensemble plein écran de toutes les tâches CSM
// =============================================================================

type FilterPeriod = 'today' | 'week' | 'all'
type FilterStatus = 'all' | TaskStatus

const PERIOD_FILTERS: { value: FilterPeriod; label: string }[] = [
  { value: 'today', label: "Aujourd'hui" },
  { value: 'week',  label: 'Cette semaine' },
  { value: 'all',   label: 'Tout' },
]

const STATUS_FILTERS: { value: FilterStatus; label: string }[] = [
  { value: 'all',         label: 'Toutes' },
  { value: 'todo',        label: 'À faire' },
  { value: 'in-progress', label: 'En cours' },
  { value: 'done',        label: 'Terminées' },
]

const ALL_CLIENTS = '__all__'
const NO_CLIENT = '__none__'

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

export default function Tasks() {
  const { tasks, addTask, updateTask, deleteTask, toggleDone, reorderTasks } = useTasks()
  const { clients } = useClients()
  const [period, setPeriod] = useState<FilterPeriod>('all')
  const [status, setStatus] = useState<FilterStatus>('all')
  const [clientFilter, setClientFilter] = useState<string>(ALL_CLIENTS)
  const [dialog, setDialog] = useState<{ open: boolean; task: Task | null }>({ open: false, task: null })

  const clientById = useMemo(() => {
    const map: Record<string, string> = {}
    clients.forEach((c) => { map[c.id] = c.nom })
    return map
  }, [clients])

  const sortedTasks = useMemo(() => [...tasks].sort((a, b) => a.order - b.order), [tasks])

  const filteredTasks = useMemo(
    () => filterTasks(sortedTasks, period, status, clientFilter),
    [sortedTasks, period, status, clientFilter]
  )

  const stats = useMemo(() => {
    return {
      todo:       sortedTasks.filter((t) => t.status === 'todo').length,
      inProgress: sortedTasks.filter((t) => t.status === 'in-progress').length,
      done:       sortedTasks.filter((t) => t.status === 'done').length,
      total:      sortedTasks.length,
    }
  }, [sortedTasks])

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  )

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const ids = filteredTasks.map((t) => t.id)
    const oldIndex = ids.indexOf(String(active.id))
    const newIndex = ids.indexOf(String(over.id))
    if (oldIndex < 0 || newIndex < 0) return
    reorderTasks(arrayMove(ids, oldIndex, newIndex))
  }

  function openCreate() { setDialog({ open: true, task: null }) }
  function openEdit(task: Task) { setDialog({ open: true, task }) }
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

  const clientsWithTasks = useMemo(() => {
    const ids = new Set<string>()
    sortedTasks.forEach((t) => t.clientId && ids.add(t.clientId))
    return Array.from(ids)
  }, [sortedTasks])

  return (
    <div className="animate-fade-in pb-10 max-w-[1480px]">
      {/* Header */}
      <div className="flex items-center justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433] flex items-center gap-2">
            <CheckSquare className="h-6 w-6 text-[#1A2433]" />
            Tâches
          </h1>
          <p className="text-[12.5px] text-ink-muted mt-0.5">
            {stats.total} tâche{stats.total > 1 ? 's' : ''} · {stats.todo} à faire · {stats.inProgress} en cours · {stats.done} terminée{stats.done > 1 ? 's' : ''}
          </p>
        </div>
        <button type="button" className="teale-btn teale-btn-primary" onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Nouvelle tâche
        </button>
      </div>

      {/* Filtres */}
      <div className="bg-white border border-teale-border rounded-teale p-4 mb-4 flex flex-wrap items-center gap-3">
        <FilterGroup label="Période">
          {PERIOD_FILTERS.map((f) => (
            <FilterPill
              key={f.value}
              active={period === f.value}
              onClick={() => setPeriod(f.value)}
              label={f.label}
            />
          ))}
        </FilterGroup>
        <span className="w-px h-6 bg-teale-border mx-1 hidden md:inline-block" />
        <FilterGroup label="Statut">
          {STATUS_FILTERS.map((f) => (
            <FilterPill
              key={f.value}
              active={status === f.value}
              onClick={() => setStatus(f.value)}
              label={f.label}
            />
          ))}
        </FilterGroup>
        {clientsWithTasks.length > 0 && (
          <>
            <span className="w-px h-6 bg-teale-border mx-1 hidden md:inline-block" />
            <FilterGroup label="Client">
              <FilterPill
                active={clientFilter === ALL_CLIENTS}
                onClick={() => setClientFilter(ALL_CLIENTS)}
                label="Tous"
              />
              {clientsWithTasks.map((id) => (
                <FilterPill
                  key={id}
                  active={clientFilter === id}
                  onClick={() => setClientFilter(id)}
                  label={clientById[id] ?? id}
                />
              ))}
              <FilterPill
                active={clientFilter === NO_CLIENT}
                onClick={() => setClientFilter(NO_CLIENT)}
                label="Sans client"
              />
            </FilterGroup>
          </>
        )}
      </div>

      {/* Liste */}
      {filteredTasks.length === 0 ? (
        <div className="bg-white border border-teale-border rounded-teale p-10 text-center">
          <CheckSquare className="h-10 w-10 mx-auto text-ink-muted mb-3" />
          <p className="font-display font-semibold text-lg text-[#1A2433]">
            Aucune tâche dans cette vue
          </p>
          <p className="text-sm text-ink-muted mt-1">
            {sortedTasks.length === 0
              ? 'Cliquez sur « Nouvelle tâche » pour commencer.'
              : 'Essayez de relâcher les filtres ou de basculer sur « Tout ».'}
          </p>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={filteredTasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            <div className="bg-white border border-teale-border rounded-teale divide-y divide-teale-border">
              {filteredTasks.map((task) => (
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

      <TaskFormDialog
        open={dialog.open}
        onClose={() => setDialog({ open: false, task: null })}
        initial={dialog.task}
        onSave={handleSave}
      />
    </div>
  )
}

// =============================================================================
// Sous-composants
// =============================================================================

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-1.5 flex-wrap">
      <span className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold mr-0.5">
        {label}
      </span>
      {children}
    </div>
  )
}

function FilterPill({ active, onClick, label }: { active: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'px-3 py-1 rounded-full text-[12px] font-semibold transition-colors',
        active
          ? 'bg-[#1A2433] text-white'
          : 'bg-cream text-ink-soft hover:text-[#1A2433] border border-teale-border'
      )}
    >
      {label}
    </button>
  )
}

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
        'group grid grid-cols-[auto_auto_1fr_auto_auto] gap-3 px-5 py-3.5 items-center hover:bg-cream transition-colors',
        task.status === 'done' && 'opacity-60'
      )}
    >
      {/* Drag handle */}
      <button
        type="button"
        className="cursor-grab active:cursor-grabbing text-ink-muted hover:text-[#1A2433] opacity-0 group-hover:opacity-100 transition-opacity"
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
          'w-[18px] h-[18px] border-[1.5px] border-teale-border-strong rounded-md bg-white cursor-pointer grid place-items-center transition-colors',
          task.status === 'done' && 'bg-[#1A2433] border-[#1A2433]'
        )}
        aria-label={task.status === 'done' ? 'Marquer non fait' : 'Marquer fait'}
      >
        {task.status === 'done' && <span className="text-white text-[11px] font-bold">✓</span>}
      </button>

      {/* Body */}
      <div className="min-w-0">
        <div
          className={cn(
            'text-[14px] font-medium leading-snug text-[#1A2433]',
            task.status === 'done' && 'line-through'
          )}
        >
          {task.label}
        </div>
        <div className="text-[11.5px] text-ink-muted mt-0.5 flex items-center gap-1.5 flex-wrap">
          {clientName && <span className="font-semibold text-ink-soft">{clientName}</span>}
          {clientName && task.dueDate && <span>·</span>}
          {task.dueDate && <DueLabel iso={task.dueDate} />}
          {task.description && (
            <>
              <span>·</span>
              <span className="truncate max-w-[400px]">{task.description}</span>
            </>
          )}
        </div>
      </div>

      {/* Priority */}
      <span
        className={cn(
          'text-[10px] uppercase tracking-[0.05em] font-bold px-2 py-0.5 rounded-full',
          PRIORITY_CLASS[task.priority]
        )}
      >
        {PRIORITY_LABEL[task.priority]}
      </span>

      {/* Actions inline */}
      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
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

// ─── Helpers de filtrage ────────────────────────────────────────────────────

function filterTasks(
  tasks: Task[],
  period: FilterPeriod,
  status: FilterStatus,
  client: string
): Task[] {
  let list = tasks

  // Période
  if (period !== 'all') {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const endToday = new Date(today)
    endToday.setHours(23, 59, 59, 999)
    const endWeek = endOfWeek(today, { weekStartsOn: 1 })
    list = list.filter((t) => {
      if (!t.dueDate) return false
      try {
        const d = parseISO(t.dueDate)
        if (period === 'today') return !isAfter(d, endToday)
        if (period === 'week')  return !isAfter(d, endWeek)
      } catch {
        return false
      }
      return true
    })
  }

  // Statut
  if (status !== 'all') {
    list = list.filter((t) => t.status === status)
  }

  // Client
  if (client !== ALL_CLIENTS) {
    if (client === NO_CLIENT) list = list.filter((t) => !t.clientId)
    else list = list.filter((t) => t.clientId === client)
  }

  return list
}

