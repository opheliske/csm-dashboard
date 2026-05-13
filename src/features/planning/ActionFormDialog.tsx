import { useState, useEffect } from 'react'
import { Package, BookOpen } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog'
import { Input } from '../../components/ui/input'
import { Textarea } from '../../components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { useCatalogueKits } from '../../hooks/useCatalogueKits'
import { useCatalogueAteliers } from '../../hooks/useCatalogueAteliers'
import type { ActionType, ActionStatus, ActionMonth, PlannedAction, QuarterId, FormatAtelier } from '../../types'
import { ACTION_TYPE_LABEL, ACTION_TYPE_ICON, MONTH_NAMES, QUARTER_MONTHS, getQuarterIdForMonth } from './planningUtils'

const TYPES: ActionType[] = ['kit', 'atelier', 'pulse', 'qbr']
const STATUSES: { value: ActionStatus; label: string }[] = [
  { value: 'planned',     label: 'Planifié' },
  { value: 'in-progress', label: 'En cours' },
  { value: 'done',        label: 'Terminé' },
  { value: 'late',        label: 'En retard' },
  { value: 'pending',     label: 'À valider' },
]
const FORMATS: { value: 'hybride' | 'présentiel' | 'distanciel'; label: string }[] = [
  { value: 'hybride',     label: 'Hybride' },
  { value: 'présentiel',  label: 'Présentiel' },
  { value: 'distanciel',  label: 'Distanciel' },
]

const CUSTOM_VALUE = '__custom__'

/** Mapping format catalogue atelier → format action plannée */
function mapAtelierFormat(f: FormatAtelier): 'hybride' | 'présentiel' | 'distanciel' {
  if (f === 'visio') return 'distanciel'
  return f
}

export interface ActionFormValues {
  name: string
  type: ActionType
  month: ActionMonth
  scheduledDate?: string
  status: ActionStatus
  description?: string
  participants?: number
  duration?: number
  format?: 'hybride' | 'présentiel' | 'distanciel'
  visibleToClient: boolean
  kitId?: string
  atelierId?: string
}

interface ActionFormDialogProps {
  open: boolean
  onClose: () => void
  initial?: PlannedAction | null
  defaults?: { quarterId: QuarterId; month: ActionMonth; type: ActionType }
  onSave: (values: ActionFormValues) => void
  onDelete?: () => void
}

export function ActionFormDialog({
  open,
  onClose,
  initial,
  defaults,
  onSave,
  onDelete,
}: ActionFormDialogProps) {
  const { kits } = useCatalogueKits()
  const { ateliers } = useCatalogueAteliers()

  const [form, setForm] = useState<ActionFormValues>(() => buildInitialForm(initial, defaults))

  useEffect(() => {
    if (open) setForm(buildInitialForm(initial, defaults))
  }, [open, initial, defaults])

  function setMonth(month: ActionMonth) {
    setForm((f) => ({ ...f, month }))
  }

  /** Quand on change le type, on reset les refs catalogue */
  function setType(type: ActionType) {
    setForm((f) => ({ ...f, type, kitId: undefined, atelierId: undefined }))
  }

  /** Sélection d'un kit du catalogue → pré-remplit le formulaire */
  function selectKit(kitId: string) {
    if (kitId === CUSTOM_VALUE) {
      setForm((f) => ({ ...f, kitId: undefined }))
      return
    }
    const kit = kits.find((k) => k.id === kitId)
    if (!kit) return
    setForm((f) => ({
      ...f,
      kitId,
      name: kit.title,
      description: f.description || kit.shortDescription,
    }))
  }

  /** Sélection d'un atelier du catalogue → pré-remplit format/durée/nom */
  function selectAtelier(atelierId: string) {
    if (atelierId === CUSTOM_VALUE) {
      setForm((f) => ({ ...f, atelierId: undefined }))
      return
    }
    const atelier = ateliers.find((a) => a.id === atelierId)
    if (!atelier) return
    setForm((f) => ({
      ...f,
      atelierId,
      name: atelier.titre,
      description: f.description || atelier.description,
      duration: atelier.duree,
      format: mapAtelierFormat(atelier.format),
    }))
  }

  const currentQuarter = initial?.quarterId ?? defaults?.quarterId ?? getQuarterIdForMonth(form.month)
  const allowedMonths = QUARTER_MONTHS[currentQuarter]

  const showAtelierFields = form.type === 'atelier'
  const showKitCatalog    = form.type === 'kit'
  const showAtelierCatalog = form.type === 'atelier'

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSave(form)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display font-semibold text-xl">
            {initial ? 'Modifier l\'action' : 'Nouvelle action'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Type + Mois */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Type *</label>
              <Select value={form.type} onValueChange={(v) => setType(v as ActionType)}>
                <SelectTrigger className="mt-1 rounded-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {ACTION_TYPE_ICON[t]} {ACTION_TYPE_LABEL[t]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Mois *</label>
              <Select value={String(form.month)} onValueChange={(v) => setMonth(Number(v) as ActionMonth)}>
                <SelectTrigger className="mt-1 rounded-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {allowedMonths.map((m) => (
                    <SelectItem key={m} value={String(m)}>
                      {MONTH_NAMES[m]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Sélecteur catalogue Kit */}
          {showKitCatalog && (
            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide flex items-center gap-1.5">
                <Package className="h-3 w-3" />
                Choisir depuis le catalogue
              </label>
              <Select value={form.kitId ?? CUSTOM_VALUE} onValueChange={selectKit}>
                <SelectTrigger className="mt-1 rounded-full">
                  <SelectValue placeholder="Sélectionner un kit du catalogue..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={CUSTOM_VALUE}>✏️ Action personnalisée</SelectItem>
                  {kits.map((k) => (
                    <SelectItem key={k.id} value={k.id}>
                      {k.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.kitId && (
                <p className="text-[11px] text-ink-muted mt-1">
                  Lié au catalogue · le nom est pré-rempli mais reste modifiable
                </p>
              )}
            </div>
          )}

          {/* Sélecteur catalogue Atelier */}
          {showAtelierCatalog && (
            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide flex items-center gap-1.5">
                <BookOpen className="h-3 w-3" />
                Choisir depuis le catalogue
              </label>
              <Select value={form.atelierId ?? CUSTOM_VALUE} onValueChange={selectAtelier}>
                <SelectTrigger className="mt-1 rounded-full">
                  <SelectValue placeholder="Sélectionner un atelier du catalogue..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={CUSTOM_VALUE}>✏️ Atelier personnalisé</SelectItem>
                  {ateliers.map((a) => (
                    <SelectItem key={a.id} value={a.id}>
                      {a.titre} · {a.duree} min
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.atelierId && (
                <p className="text-[11px] text-ink-muted mt-1">
                  Lié au catalogue · format, durée et nom pré-remplis
                </p>
              )}
            </div>
          )}

          {/* Nom */}
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Nom de l'action *</label>
            <Input
              className="mt-1 rounded-full"
              required
              placeholder='ex. Kit "Comprendre le stress"'
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>

          {/* Date + Statut */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Date prévue</label>
              <Input
                className="mt-1 rounded-full"
                type="date"
                value={form.scheduledDate ?? ''}
                onChange={(e) => setForm({ ...form, scheduledDate: e.target.value || undefined })}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Statut</label>
              <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v as ActionStatus })}>
                <SelectTrigger className="mt-1 rounded-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => (
                    <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Champs spécifiques atelier */}
          {showAtelierFields && (
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Format</label>
                <Select value={form.format ?? ''} onValueChange={(v) => setForm({ ...form, format: v as ActionFormValues['format'] })}>
                  <SelectTrigger className="mt-1 rounded-full"><SelectValue placeholder="Choisir" /></SelectTrigger>
                  <SelectContent>
                    {FORMATS.map((f) => (
                      <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Durée (min)</label>
                <Input
                  className="mt-1 rounded-full"
                  type="number"
                  min={15}
                  value={form.duration ?? ''}
                  onChange={(e) => setForm({ ...form, duration: e.target.value ? Number(e.target.value) : undefined })}
                />
              </div>
              <div>
                <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Participants</label>
                <Input
                  className="mt-1 rounded-full"
                  type="number"
                  min={0}
                  value={form.participants ?? ''}
                  onChange={(e) => setForm({ ...form, participants: e.target.value ? Number(e.target.value) : undefined })}
                />
              </div>
            </div>
          )}

          {/* Description */}
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Notes</label>
            <Textarea
              className="mt-1 rounded-xl"
              rows={2}
              placeholder="Détail, contexte, livrables..."
              value={form.description ?? ''}
              onChange={(e) => setForm({ ...form, description: e.target.value || undefined })}
            />
          </div>

          {/* Visible client */}
          <label className="flex items-center gap-2 text-sm text-ink-soft cursor-pointer">
            <input
              type="checkbox"
              checked={form.visibleToClient}
              onChange={(e) => setForm({ ...form, visibleToClient: e.target.checked })}
              className="h-4 w-4 rounded border-teale-border-strong accent-[#1A2433]"
            />
            Visible côté portail client
          </label>

          <DialogFooter className="flex-row justify-between sm:justify-between">
            {initial && onDelete ? (
              <button
                type="button"
                className="teale-btn"
                style={{ color: 'var(--status-risk)', borderColor: 'var(--status-risk)' }}
                onClick={() => {
                  if (confirm('Supprimer cette action ?')) onDelete()
                }}
              >
                Supprimer
              </button>
            ) : <span />}
            <div className="flex gap-2">
              <button type="button" className="teale-btn" onClick={onClose}>Annuler</button>
              <button type="submit" className="teale-btn teale-btn-primary" disabled={!form.name.trim()}>
                {initial ? 'Enregistrer' : 'Ajouter'}
              </button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function buildInitialForm(initial?: PlannedAction | null, defaults?: { month: ActionMonth; type: ActionType }): ActionFormValues {
  if (initial) {
    return {
      name: initial.name,
      type: initial.type,
      month: initial.month,
      scheduledDate: initial.scheduledDate,
      status: initial.status,
      description: initial.description,
      participants: initial.metadata?.participants,
      duration: initial.metadata?.duration,
      format: initial.metadata?.format,
      visibleToClient: initial.metadata?.visibleToClient ?? true,
      kitId: initial.metadata?.kitId,
      atelierId: initial.metadata?.atelierId,
    }
  }
  return {
    name: '',
    type: defaults?.type ?? 'kit',
    month: defaults?.month ?? 1,
    status: 'planned',
    visibleToClient: true,
  }
}
