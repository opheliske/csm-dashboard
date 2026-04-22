import { useState } from 'react'
import { Plus, BookOpen, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { Button } from '../../ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../ui/dialog'
import { Input } from '../../ui/input'
import { Textarea } from '../../ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select'
import { formatDate, cn } from '../../../lib/utils'
import { useCatalogueAteliers } from '../../../hooks/useCatalogueAteliers'
import type { AtelierClient, StatutAtelier, Phase, Client, CatalogueAtelier } from '../../../types'

const PHASES: Phase[] = ['Kickoff', 'Onboarding', 'Run', 'Renew']
const STATUTS: StatutAtelier[] = ['prévu', 'réalisé', 'annulé']

function StatutIcon({ statut }: { statut: StatutAtelier }) {
  if (statut === 'réalisé') return <CheckCircle2 className="h-4 w-4 text-emerald-500" />
  if (statut === 'annulé') return <XCircle className="h-4 w-4 text-red-400" />
  return <Clock className="h-4 w-4 text-blue-400" />
}

function SelectAtelierModal({ open, onClose, onSave, currentPhase }: {
  open: boolean; onClose: () => void
  onSave: (a: Omit<AtelierClient, 'id'>) => void
  currentPhase: Phase
}) {
  const { ateliers } = useCatalogueAteliers()
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<CatalogueAtelier | null>(null)
  const [form, setForm] = useState({
    dateProgrammee: new Date().toISOString().split('T')[0],
    statut: 'prévu' as StatutAtelier,
    participants: 0,
    feedback: '',
    phase: currentPhase,
  })

  const filtered = ateliers.filter(
    (a) =>
      a.titre.toLowerCase().includes(search.toLowerCase()) ||
      a.thematique.toLowerCase().includes(search.toLowerCase())
  )

  function handleSave() {
    if (!selected) return
    onSave({ atelierId: selected.id, ...form })
    setSelected(null); setSearch('')
    setForm({ dateProgrammee: new Date().toISOString().split('T')[0], statut: 'prévu', participants: 0, feedback: '', phase: currentPhase })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader><DialogTitle>Sélectionner un atelier</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} />
          <div className="max-h-56 overflow-y-auto space-y-2 pr-1">
            {filtered.map((atelier) => (
              <button
                key={atelier.id}
                type="button"
                onClick={() => setSelected(atelier)}
                className={`w-full text-left rounded-lg border p-3 transition-colors hover:bg-accent ${selected?.id === atelier.id ? 'border-primary bg-primary/5' : ''}`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">{atelier.titre}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{atelier.animateur} · {atelier.duree} min · {atelier.format}</p>
                  </div>
                  <span className="shrink-0 text-xs rounded bg-muted px-1.5 py-0.5">{atelier.thematique}</span>
                </div>
              </button>
            ))}
          </div>
          {selected && (
            <div className="border-t pt-3 grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Date programmée</label>
                <Input className="mt-1" type="date" value={form.dateProgrammee} onChange={(e) => setForm({ ...form, dateProgrammee: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Statut</label>
                <Select value={form.statut} onValueChange={(v) => setForm({ ...form, statut: v as StatutAtelier })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{STATUTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Nb participants</label>
                <Input className="mt-1" type="number" min={0} value={form.participants} onChange={(e) => setForm({ ...form, participants: Number(e.target.value) })} />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Phase</label>
                <Select value={form.phase} onValueChange={(v) => setForm({ ...form, phase: v as Phase })}>
                  <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                  <SelectContent>{PHASES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="col-span-2">
                <label className="text-xs font-medium text-muted-foreground">Feedback</label>
                <Textarea className="mt-1" rows={2} value={form.feedback} onChange={(e) => setForm({ ...form, feedback: e.target.value })} />
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={handleSave} disabled={!selected}>Ajouter</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

interface AteliersTabProps { client: Client; onAddAtelier: (a: Omit<AtelierClient, 'id'>) => void }

export function AteliersTab({ client, onAddAtelier }: AteliersTabProps) {
  const [open, setOpen] = useState(false)
  const { getAtelier } = useCatalogueAteliers()

  const sorted = [...client.ateliers].sort(
    (a, b) => new Date(b.dateProgrammee).getTime() - new Date(a.dateProgrammee).getTime()
  )

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{client.ateliers.length} atelier{client.ateliers.length !== 1 ? 's' : ''}</p>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Ajouter un atelier
        </Button>
      </div>

      {sorted.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center text-muted-foreground">
          <BookOpen className="h-8 w-8 mb-2 opacity-40" />
          <p className="text-sm">Aucun atelier programmé.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sorted.map((at) => {
            const atelier = getAtelier(at.atelierId)
            return (
              <div key={at.id} className={cn('rounded-xl border p-4 hover:shadow-sm transition-shadow', at.statut === 'annulé' && 'opacity-60')}>
                <div className="flex items-start gap-3">
                  <StatutIcon statut={at.statut} />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{atelier?.titre ?? 'Atelier inconnu'}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatDate(at.dateProgrammee)}
                      {at.participants > 0 && ` · ${at.participants} participants`}
                      {atelier && ` · ${atelier.format} · ${atelier.duree} min`}
                    </p>
                    {at.feedback && (
                      <p className="mt-2 text-sm text-muted-foreground bg-muted/50 rounded-lg p-2.5">{at.feedback}</p>
                    )}
                  </div>
                  <span className="text-xs rounded bg-muted px-1.5 py-0.5 shrink-0">{at.phase}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <SelectAtelierModal
        open={open} onClose={() => setOpen(false)}
        onSave={(a) => { onAddAtelier(a); setOpen(false) }}
        currentPhase={client.phaseActuelle}
      />
    </div>
  )
}
