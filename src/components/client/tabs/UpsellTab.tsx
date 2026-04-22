import { useState } from 'react'
import { Plus, TrendingUp, Euro, Trash2 } from 'lucide-react'
import { Button } from '../../ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../ui/dialog'
import { Input } from '../../ui/input'
import { Textarea } from '../../ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select'
import { formatDate, cn } from '../../../lib/utils'
import type { OpportuniteUpsell, StatutUpsell, Client } from '../../../types'

const STATUTS: StatutUpsell[] = ['en_cours', 'gagné', 'perdu']
const STATUT_LABELS: Record<StatutUpsell, string> = { en_cours: 'En cours', gagné: 'Gagné', perdu: 'Perdu' }
const STATUT_COLORS: Record<StatutUpsell, string> = {
  en_cours: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300',
  gagné: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300',
  perdu: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300',
}

function AddUpsellModal({ open, onClose, onSave }: {
  open: boolean; onClose: () => void
  onSave: (u: Omit<OpportuniteUpsell, 'id'>) => void
}) {
  const [form, setForm] = useState({
    titre: '', montantEstime: 0, probabilite: 50,
    statut: 'en_cours' as StatutUpsell,
    dateCreation: new Date().toISOString().split('T')[0],
    notes: '',
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSave(form)
    setForm({ titre: '', montantEstime: 0, probabilite: 50, statut: 'en_cours', dateCreation: new Date().toISOString().split('T')[0], notes: '' })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Nouvelle opportunité upsell</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs font-medium text-muted-foreground">Titre *</label>
            <Input className="mt-1" required value={form.titre} onChange={(e) => setForm({ ...form, titre: e.target.value })} placeholder="ex: Extension 50 collaborateurs supplémentaires" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Montant estimé (€)</label>
              <Input className="mt-1" type="number" min={0} value={form.montantEstime} onChange={(e) => setForm({ ...form, montantEstime: Number(e.target.value) })} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Probabilité (%)</label>
              <Input className="mt-1" type="number" min={0} max={100} value={form.probabilite} onChange={(e) => setForm({ ...form, probabilite: Number(e.target.value) })} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Statut</label>
              <Select value={form.statut} onValueChange={(v) => setForm({ ...form, statut: v as StatutUpsell })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{STATUTS.map((s) => <SelectItem key={s} value={s}>{STATUT_LABELS[s]}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Date création</label>
              <Input className="mt-1" type="date" value={form.dateCreation} onChange={(e) => setForm({ ...form, dateCreation: e.target.value })} />
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Notes</label>
            <Textarea className="mt-1" rows={3} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
            <Button type="submit">Créer</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

interface UpsellTabProps {
  client: Client
  onAddUpsell: (u: Omit<OpportuniteUpsell, 'id'>) => void
  onDeleteUpsell: (id: string) => void
  onUpdateUpsell: (id: string, data: Partial<OpportuniteUpsell>) => void
}

export function UpsellTab({ client, onAddUpsell, onDeleteUpsell, onUpdateUpsell }: UpsellTabProps) {
  const [open, setOpen] = useState(false)

  const totalPotentiel = client.opportunitesUpsell
    .filter((u) => u.statut === 'en_cours')
    .reduce((acc, u) => acc + u.montantEstime * (u.probabilite / 100), 0)

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            {client.opportunitesUpsell.length} opportunité{client.opportunitesUpsell.length !== 1 ? 's' : ''}
          </p>
          {totalPotentiel > 0 && (
            <p className="text-xs text-muted-foreground mt-0.5">
              Potentiel pondéré : <span className="font-semibold text-foreground">{Math.round(totalPotentiel).toLocaleString('fr-FR')} €</span>
            </p>
          )}
        </div>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Nouvelle opportunité
        </Button>
      </div>

      {client.opportunitesUpsell.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center text-muted-foreground">
          <TrendingUp className="h-8 w-8 mb-2 opacity-40" />
          <p className="text-sm">Aucune opportunité identifiée.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {client.opportunitesUpsell.map((u) => (
            <div key={u.id} className="group rounded-xl border bg-card p-4 hover:shadow-sm transition-shadow">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-sm">{u.titre}</p>
                    <span className={cn('text-xs rounded-md px-2 py-0.5', STATUT_COLORS[u.statut])}>
                      {STATUT_LABELS[u.statut]}
                    </span>
                  </div>
                  <div className="mt-2 flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-1 font-semibold">
                      <Euro className="h-3.5 w-3.5 text-muted-foreground" />
                      {u.montantEstime.toLocaleString('fr-FR')} €
                    </span>
                    <span className="text-muted-foreground">{u.probabilite}% de probabilité</span>
                    <span className="text-xs text-muted-foreground">{formatDate(u.dateCreation)}</span>
                  </div>
                  {/* Barre de probabilité */}
                  <div className="mt-2 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full bg-primary transition-all"
                      style={{ width: `${u.probabilite}%` }}
                    />
                  </div>
                  {u.notes && <p className="mt-2 text-sm text-muted-foreground">{u.notes}</p>}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Select value={u.statut} onValueChange={(v) => onUpdateUpsell(u.id, { statut: v as StatutUpsell })}>
                    <SelectTrigger className="h-7 text-xs w-28"><SelectValue /></SelectTrigger>
                    <SelectContent>{STATUTS.map((s) => <SelectItem key={s} value={s}>{STATUT_LABELS[s]}</SelectItem>)}</SelectContent>
                  </Select>
                  <button onClick={() => onDeleteUpsell(u.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive ml-1">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <AddUpsellModal
        open={open} onClose={() => setOpen(false)}
        onSave={(u) => { onAddUpsell(u); setOpen(false) }}
      />
    </div>
  )
}
