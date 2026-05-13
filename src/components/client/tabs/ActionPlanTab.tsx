import { useState } from 'react'
import { Plus, Pencil, Trash2, CheckCircle2, Clock, ListChecks, User, UserCog, Package, BookOpen } from 'lucide-react'
import { differenceInDays, parseISO, isPast } from 'date-fns'
import { Card, CardContent } from '../../ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../ui/dialog'
import { Input } from '../../ui/input'
import { Textarea } from '../../ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select'
import { useCatalogueKits } from '../../../hooks/useCatalogueKits'
import { useCatalogueAteliers } from '../../../hooks/useCatalogueAteliers'
import { formatDate, cn } from '../../../lib/utils'
import type { ActionPlanItem, Phase, StatutAction } from '../../../types'

const STATUTS: StatutAction[] = ['à faire', 'en cours', 'fait']

function urgency(item: ActionPlanItem) {
  if (item.statut === 'fait') return { dot: 'bg-emerald-400', label: 'Fait', textClass: 'text-emerald-700', bgClass: 'bg-emerald-50' }
  const due = parseISO(item.dateEcheance)
  if (isPast(due)) return { dot: 'bg-red-500', label: 'En retard', textClass: 'text-red-700', bgClass: 'bg-red-50' }
  const days = differenceInDays(due, new Date())
  if (days <= 7)  return { dot: 'bg-orange-400', label: `J-${days}`, textClass: 'text-orange-700', bgClass: 'bg-orange-50' }
  return { dot: 'bg-sky-400', label: `J-${days}`, textClass: 'text-sky-700', bgClass: 'bg-sky-50' }
}

function ActionFormModal({ open, onClose, onSave, initial, phase }: {
  open: boolean
  onClose: () => void
  onSave: (data: Omit<ActionPlanItem, 'id' | 'dateCreation'>) => void
  initial?: ActionPlanItem | null
  phase: Phase
}) {
  const { kits } = useCatalogueKits()
  const { ateliers } = useCatalogueAteliers()

  const [form, setForm] = useState({
    titre:        initial?.titre        ?? '',
    description:  initial?.description  ?? '',
    dateEcheance: initial?.dateEcheance ?? new Date().toISOString().split('T')[0],
    owner:        initial?.owner        ?? 'Client',
    statut:       initial?.statut       ?? 'à faire',
    ordre:        initial?.ordre        ?? 1,
    kitIds:       initial?.ressources?.kitIds       ?? [],
    atelierIds:   initial?.ressources?.atelierIds   ?? [],
  })

  function toggleKit(id: string) {
    setForm((f) => ({ ...f, kitIds: f.kitIds.includes(id) ? f.kitIds.filter((x) => x !== id) : [...f.kitIds, id] }))
  }
  function toggleAtelier(id: string) {
    setForm((f) => ({ ...f, atelierIds: f.atelierIds.includes(id) ? f.atelierIds.filter((x) => x !== id) : [...f.atelierIds, id] }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const ressources = (form.kitIds.length || form.atelierIds.length)
      ? { kitIds: form.kitIds.length ? form.kitIds : undefined, atelierIds: form.atelierIds.length ? form.atelierIds : undefined }
      : undefined
    onSave({
      titre:        form.titre,
      description:  form.description || undefined,
      dateEcheance: form.dateEcheance,
      owner:        form.owner as 'CSM' | 'Client',
      statut:       form.statut as StatutAction,
      phase,
      ordre:        Number(form.ordre),
      dateRealisation: form.statut === 'fait' ? (initial?.dateRealisation ?? new Date().toISOString().split('T')[0]) : undefined,
      ressources,
    })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-xl">
            {initial ? 'Modifier l\'action' : 'Nouvelle action'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Titre *</label>
            <Input className="mt-1 rounded-xl" required value={form.titre}
              onChange={(e) => setForm({ ...form, titre: e.target.value })} />
          </div>
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Description</label>
            <Textarea className="mt-1 rounded-xl" rows={2} value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Échéance *</label>
              <Input className="mt-1 rounded-xl" type="date" required value={form.dateEcheance}
                onChange={(e) => setForm({ ...form, dateEcheance: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">À la charge de</label>
              <Select value={form.owner} onValueChange={(v) => setForm({ ...form, owner: v as 'CSM' | 'Client' })}>
                <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Client">Client</SelectItem>
                  <SelectItem value="CSM">CSM</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Statut</label>
              <Select value={form.statut} onValueChange={(v) => setForm({ ...form, statut: v as StatutAction })}>
                <SelectTrigger className="mt-1 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Kits liés</label>
            <div className="mt-2 max-h-32 overflow-y-auto bg-white/50 rounded-xl p-2 space-y-1">
              {kits.map((k) => (
                <label key={k.id} className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-white cursor-pointer">
                  <input type="checkbox" checked={form.kitIds.includes(k.id)} onChange={() => toggleKit(k.id)} />
                  <Package className="h-3 w-3 text-violet-500" />
                  <span className="text-sm">{k.title}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Ateliers liés</label>
            <div className="mt-2 max-h-32 overflow-y-auto bg-white/50 rounded-xl p-2 space-y-1">
              {ateliers.map((a) => (
                <label key={a.id} className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-white cursor-pointer">
                  <input type="checkbox" checked={form.atelierIds.includes(a.id)} onChange={() => toggleAtelier(a.id)} />
                  <BookOpen className="h-3 w-3 text-emerald-500" />
                  <span className="text-sm">{a.titre}</span>
                </label>
              ))}
            </div>
          </div>

          <DialogFooter>
            <button type="button" className="btn-secondary" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn-primary">{initial ? 'Enregistrer' : 'Créer'}</button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function ActionPlanTab({ items, phase, onAdd, onUpdate, onDelete }: {
  items: ActionPlanItem[]
  phase: Phase
  onAdd: (item: Omit<ActionPlanItem, 'id' | 'dateCreation'>) => void
  onUpdate: (id: string, data: Partial<ActionPlanItem>) => void
  onDelete: (id: string) => void
}) {
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState<ActionPlanItem | null>(null)
  const { kits } = useCatalogueKits()
  const { ateliers } = useCatalogueAteliers()

  const sorted = [...items].sort((a, b) => {
    if (a.statut === 'fait' && b.statut !== 'fait') return 1
    if (a.statut !== 'fait' && b.statut === 'fait') return -1
    return a.dateEcheance.localeCompare(b.dateEcheance)
  })

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-ink-500">
          {items.length} action{items.length !== 1 ? 's' : ''} — {items.filter((i) => i.statut === 'fait').length} terminée{items.filter((i) => i.statut === 'fait').length !== 1 ? 's' : ''}
        </p>
        <button className="btn-primary text-sm" onClick={() => { setEditing(null); setFormOpen(true) }}>
          <Plus className="h-4 w-4" />
          Nouvelle action
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center text-ink-300">
          <ListChecks className="h-8 w-8 mb-2 opacity-40" />
          <p className="text-sm">Aucune action pour cette phase.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sorted.map((item) => {
            const u = urgency(item)
            const linkedKits = (item.ressources?.kitIds ?? []).map((id) => kits.find((k) => k.id === id)).filter(Boolean)
            const linkedAteliers = (item.ressources?.atelierIds ?? []).map((id) => ateliers.find((a) => a.id === id)).filter(Boolean)
            const isClient = item.owner === 'Client'
            const isDone = item.statut === 'fait'

            return (
              <Card key={item.id} className={cn('rounded-2xl border-white/60 bg-white/40 hover:bg-white/60 transition-all group', isDone && 'opacity-60')}>
                <CardContent className="p-3">
                  <div className="flex items-start gap-3">
                    <div className={cn('mt-1.5 h-2.5 w-2.5 rounded-full shrink-0', u.dot)} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold', u.bgClass, u.textClass)}>{u.label}</span>
                        <span className={cn('px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1', isClient ? 'bg-status-info-bg text-status-info' : 'bg-status-notice-bg text-status-notice')}>
                          {isClient ? <User className="h-2.5 w-2.5" /> : <UserCog className="h-2.5 w-2.5" />}
                          {item.owner}
                        </span>
                        {item.statut === 'en cours' && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-700 flex items-center gap-1">
                            <Clock className="h-2.5 w-2.5" />
                            En cours
                          </span>
                        )}
                        <span className="text-[10px] text-ink-300">Échéance {formatDate(item.dateEcheance)}</span>
                      </div>
                      <p className={cn('text-sm font-bold text-ink-900', isDone && 'line-through')}>{item.titre}</p>
                      {item.description && <p className="text-xs text-ink-500 mt-0.5">{item.description}</p>}
                      {item.dateRealisation && (
                        <p className="text-[10px] text-emerald-600 mt-1 flex items-center gap-1">
                          <CheckCircle2 className="h-2.5 w-2.5" />
                          Terminée le {formatDate(item.dateRealisation)}
                        </p>
                      )}
                      {(linkedKits.length > 0 || linkedAteliers.length > 0) && (
                        <div className="mt-1.5 flex flex-wrap gap-1">
                          {linkedKits.map((k) => (
                            <span key={k!.id} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-violet-50 text-[10px] font-bold text-violet-700">
                              <Package className="h-2.5 w-2.5" />
                              {k!.title}
                            </span>
                          ))}
                          {linkedAteliers.map((a) => (
                            <span key={a!.id} className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-[10px] font-bold text-emerald-700">
                              <BookOpen className="h-2.5 w-2.5" />
                              {a!.titre}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                      <button onClick={() => { setEditing(item); setFormOpen(true) }}
                        className="p-1.5 rounded-xl hover:bg-white/60 text-ink-300 hover:text-ink-700">
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button onClick={() => onDelete(item.id)}
                        className="p-1.5 rounded-xl hover:bg-red-50 text-ink-300 hover:text-red-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <ActionFormModal
        open={formOpen}
        phase={phase}
        initial={editing}
        onClose={() => { setFormOpen(false); setEditing(null) }}
        onSave={(data) => {
          if (editing) onUpdate(editing.id, data)
          else onAdd(data)
          setFormOpen(false); setEditing(null)
        }}
      />
    </div>
  )
}
