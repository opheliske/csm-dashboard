import { useState } from 'react'
import { Plus, Activity } from 'lucide-react'
import { Button } from '../../ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../ui/dialog'
import { Textarea } from '../../ui/textarea'
import { Input } from '../../ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select'
import { SanteBadge } from '../../ui/sante-badge'
import { HealthChart } from '../HealthChart'
import { formatDate, SANTE_CONFIG } from '../../../lib/utils'
import type { HistoriqueSante, NiveauSante, Client } from '../../../types'

const NIVEAUX: NiveauSante[] = ['Excellent', 'Bon', 'À surveiller', 'À risque']

interface SanteTabProps {
  client: Client
  onAddSante: (sante: HistoriqueSante) => void
}

function LogSanteModal({ open, onClose, onSave }: {
  open: boolean; onClose: () => void
  onSave: (s: HistoriqueSante) => void
}) {
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    niveau: 'Bon' as NiveauSante,
    commentaire: '',
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSave(form)
    setForm({ date: new Date().toISOString().split('T')[0], niveau: 'Bon', commentaire: '' })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Logger un état de santé</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Date *</label>
              <Input className="mt-1" type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Niveau de santé *</label>
              <Select value={form.niveau} onValueChange={(v) => setForm({ ...form, niveau: v as NiveauSante })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {NIVEAUX.map((n) => (
                    <SelectItem key={n} value={n}>
                      <span className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${SANTE_CONFIG[n].dot}`} />
                        {n}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Commentaire</label>
            <Textarea className="mt-1" rows={3} value={form.commentaire} onChange={(e) => setForm({ ...form, commentaire: e.target.value })} placeholder="Contexte, raisons du changement..." />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
            <Button type="submit">Enregistrer</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function SanteTab({ client, onAddSante }: SanteTabProps) {
  const [open, setOpen] = useState(false)

  const sorted = [...client.historiqueSante].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )

  return (
    <div className="space-y-6">
      {/* Graphique */}
      <div className="rounded-xl border bg-card p-4">
        <p className="text-sm font-medium mb-4">Évolution de la santé client</p>
        <HealthChart historique={client.historiqueSante} />
      </div>

      {/* Historique */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Historique</p>
          <Button size="sm" onClick={() => setOpen(true)}>
            <Plus className="h-4 w-4" />
            Logger un état
          </Button>
        </div>

        {sorted.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center text-muted-foreground">
            <Activity className="h-8 w-8 mb-2 opacity-40" />
            <p className="text-sm">Aucun historique.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {sorted.map((h, i) => (
              <div key={i} className="flex items-start gap-3 rounded-lg border p-3">
                <SanteBadge niveau={h.niveau} className="shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-muted-foreground">{formatDate(h.date)}</p>
                  {h.commentaire && <p className="text-sm mt-0.5 leading-relaxed">{h.commentaire}</p>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <LogSanteModal
        open={open} onClose={() => setOpen(false)}
        onSave={(s) => { onAddSante(s); setOpen(false) }}
      />
    </div>
  )
}
