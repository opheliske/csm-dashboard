import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import type { Task, TaskPriority } from '../../types'
import { useClients } from '../../hooks/useClients'

const PRIORITIES: { value: TaskPriority; label: string }[] = [
  { value: 'urgent', label: '🔴 Urgent' },
  { value: 'high',   label: '🟠 Important' },
  { value: 'medium', label: '🟡 Normal' },
  { value: 'low',    label: '⚪️ Faible' },
]

const NO_CLIENT = '__none__'

export interface TaskFormValues {
  label: string
  description?: string
  clientId?: string
  dueDate?: string
  priority: TaskPriority
}

interface TaskFormDialogProps {
  open: boolean
  onClose: () => void
  initial?: Task | null
  onSave: (values: TaskFormValues) => void
}

export function TaskFormDialog({ open, onClose, initial, onSave }: TaskFormDialogProps) {
  const { clients } = useClients()
  const [form, setForm] = useState<TaskFormValues>(() => buildInitial(initial))

  useEffect(() => {
    if (open) setForm(buildInitial(initial))
  }, [open, initial])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!form.label.trim()) return
    onSave({
      ...form,
      label: form.label.trim(),
      description: form.description?.trim() || undefined,
      clientId: form.clientId === NO_CLIENT ? undefined : form.clientId,
    })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display font-semibold text-xl">
            {initial ? 'Modifier la tâche' : 'Nouvelle tâche'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
              Tâche *
            </label>
            <Input
              className="mt-1 rounded-full"
              required
              placeholder="ex. Préparer la QBR de relance"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              autoFocus
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Client</label>
              <Select value={form.clientId ?? NO_CLIENT} onValueChange={(v) => setForm({ ...form, clientId: v })}>
                <SelectTrigger className="mt-1 rounded-full">
                  <SelectValue placeholder="Aucun" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={NO_CLIENT}>Aucun client</SelectItem>
                  {clients.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.nom}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Échéance</label>
              <Input
                className="mt-1 rounded-full"
                type="date"
                value={form.dueDate ?? ''}
                onChange={(e) => setForm({ ...form, dueDate: e.target.value || undefined })}
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Priorité</label>
            <Select value={form.priority} onValueChange={(v) => setForm({ ...form, priority: v as TaskPriority })}>
              <SelectTrigger className="mt-1 rounded-full"><SelectValue /></SelectTrigger>
              <SelectContent>
                {PRIORITIES.map((p) => (
                  <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Notes</label>
            <Textarea
              className="mt-1 rounded-xl"
              rows={2}
              placeholder="Détail, contexte..."
              value={form.description ?? ''}
              onChange={(e) => setForm({ ...form, description: e.target.value || undefined })}
            />
          </div>

          <DialogFooter>
            <button type="button" className="teale-btn" onClick={onClose}>Annuler</button>
            <button
              type="submit"
              className="teale-btn teale-btn-primary"
              disabled={!form.label.trim()}
            >
              {initial ? 'Enregistrer' : 'Ajouter'}
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function buildInitial(initial?: Task | null): TaskFormValues {
  if (initial) {
    return {
      label: initial.label,
      description: initial.description,
      clientId: initial.clientId,
      dueDate: initial.dueDate,
      priority: initial.priority,
    }
  }
  return {
    label: '',
    priority: 'medium',
  }
}
