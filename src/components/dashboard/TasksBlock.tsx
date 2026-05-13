import { memo, useMemo, useRef, useState } from 'react'
import { Pencil, Trash2 } from 'lucide-react'
import { isToday, parseISO } from 'date-fns'
import { useTasks } from '../../hooks/useTasks'
import { useClients } from '../../hooks/useClients'
import { TaskFormDialog, type TaskFormValues } from './TaskFormDialog'
import type { Task } from '../../types'

// =============================================================================
// TasksBlock — version sidebar light du panneau Tâches.
// Quick-add + liste compacte avec checkbox / hover-actions.
// La page Tasks dédiée garde le SCRUD complet (drag-drop, filtres).
// =============================================================================

export function TasksBlock() {
  const { tasks, addTask, updateTask, deleteTask, toggleDone } = useTasks()
  const { clients } = useClients()
  const [input, setInput] = useState('')
  const [editing, setEditing] = useState<Task | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const clientById = useMemo(() => {
    const map: Record<string, string> = {}
    clients.forEach((c) => { map[c.id] = c.nom })
    return map
  }, [clients])

  // Non-done en haut (par order), done en bas (récents en premier)
  const { active, done } = useMemo(() => {
    const a: Task[] = []
    const d: Task[] = []
    for (const t of tasks) {
      (t.status === 'done' ? d : a).push(t)
    }
    a.sort((x, y) => x.order - y.order)
    d.sort((x, y) => (y.updatedAt ?? y.createdAt).localeCompare(x.updatedAt ?? x.createdAt))
    return { active: a, done: d }
  }, [tasks])

  const openCount = active.length

  function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const label = input.trim()
    if (!label) return
    addTask({ label, priority: 'medium' })  // optimiste : addTask est synchrone (localStorage)
    setInput('')
    inputRef.current?.focus()
  }

  function handleEditSave(values: TaskFormValues) {
    if (editing) updateTask(editing.id, values)
    setDialogOpen(false)
    setEditing(null)
  }

  return (
    <section>
      <header className="flex items-center justify-between mb-3">
        <h3 className="font-display font-semibold text-[16px] text-[#1A2433] flex items-center gap-2">
          <span aria-hidden>✓</span>
          Tâches
        </h3>
        <span className="bg-white border border-teale-border rounded-full px-2 min-w-[22px] text-center text-[11px] font-bold text-ink-soft">
          {openCount}
        </span>
      </header>

      <form onSubmit={handleAdd} className="tasks-quick-add mb-3">
        <input
          ref={inputRef}
          type="text"
          placeholder="Nouvelle tâche…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Nouvelle tâche"
        />
        <button
          type="submit"
          className="task-add-btn"
          disabled={!input.trim()}
          aria-label="Ajouter la tâche"
        >
          +
        </button>
      </form>

      {tasks.length === 0 ? (
        <p className="text-[12.5px] text-ink-muted italic">Aucune tâche pour l'instant.</p>
      ) : (
        <div className="flex flex-col gap-1.5">
          {active.map((t) => (
            <TaskRow
              key={t.id}
              task={t}
              clientName={t.clientId ? clientById[t.clientId] : undefined}
              onToggle={() => toggleDone(t.id)}
              onEdit={() => { setEditing(t); setDialogOpen(true) }}
              onDelete={() => deleteTask(t.id)}
            />
          ))}
          {done.length > 0 && (
            <div className="flex flex-col gap-1.5 mt-2">
              {done.map((t) => (
                <TaskRow
                  key={t.id}
                  task={t}
                  clientName={t.clientId ? clientById[t.clientId] : undefined}
                  onToggle={() => toggleDone(t.id)}
                  onEdit={() => { setEditing(t); setDialogOpen(true) }}
                  onDelete={() => deleteTask(t.id)}
                />
              ))}
            </div>
          )}
        </div>
      )}

      <TaskFormDialog
        open={dialogOpen}
        initial={editing}
        onClose={() => { setDialogOpen(false); setEditing(null) }}
        onSave={handleEditSave}
      />
    </section>
  )
}

// =============================================================================
// TaskRow
// =============================================================================

interface TaskRowProps {
  task: Task
  clientName?: string
  onToggle: () => void
  onEdit: () => void
  onDelete: () => void
}

const TaskRow = memo(function TaskRow({ task, clientName, onToggle, onEdit, onDelete }: TaskRowProps) {
  const isUrgent = task.priority === 'urgent'
  const isToday_ = !isUrgent && task.dueDate ? safeIsToday(task.dueDate) : false

  return (
    <div className="task-row" data-status={task.status}>
      <button
        type="button"
        className="task-checkbox"
        onClick={onToggle}
        aria-label={task.status === 'done' ? 'Décocher' : 'Cocher'}
        aria-pressed={task.status === 'done'}
      />
      <div className="task-body">
        <div className="task-text">{task.label}</div>
        {(isUrgent || isToday_ || clientName) && (
          <div className="task-row-meta">
            {isUrgent && <span className="task-tag urgent">Urgent</span>}
            {isToday_ && <span className="task-tag today">Aujourd'hui</span>}
            {clientName && (
              <span>
                {(isUrgent || isToday_) && '· '}
                {clientName}
              </span>
            )}
          </div>
        )}
      </div>
      <div className="task-actions">
        <button type="button" onClick={onEdit} aria-label="Modifier">
          <Pencil className="h-3.5 w-3.5" />
        </button>
        <button type="button" className="danger" onClick={onDelete} aria-label="Supprimer">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  )
})

function safeIsToday(iso: string): boolean {
  try { return isToday(parseISO(iso)) } catch { return false }
}
