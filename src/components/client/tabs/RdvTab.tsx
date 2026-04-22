import { useState } from 'react'
import { Plus, Calendar, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { Button } from '../../ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../ui/dialog'
import { Input } from '../../ui/input'
import { Textarea } from '../../ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select'
import { formatDateTime, cn } from '../../../lib/utils'
import type { Rdv, StatutRdv, Phase, Client } from '../../../types'

const PHASES: Phase[] = ['Kickoff', 'Onboarding', 'Run', 'Renew']
const STATUTS: StatutRdv[] = ['prévu', 'réalisé', 'annulé']
const TYPES = ['Kick-off', 'Suivi mensuel', 'QBR', 'Réunion de crise', 'Renouvellement', 'Autre']

function StatutIcon({ statut }: { statut: StatutRdv }) {
  if (statut === 'réalisé') return <CheckCircle2 className="h-4 w-4 text-emerald-500" />
  if (statut === 'annulé') return <XCircle className="h-4 w-4 text-red-400" />
  return <Clock className="h-4 w-4 text-blue-400" />
}

function AddRdvModal({
  open, onClose, onSave, currentPhase,
}: {
  open: boolean; onClose: () => void
  onSave: (rdv: Omit<Rdv, 'id'>) => void
  currentPhase: Phase
}) {
  const [form, setForm] = useState({
    date: '', type: 'Suivi mensuel', objet: '',
    participants: '', compteRendu: '', statut: 'prévu' as StatutRdv,
    phase: currentPhase,
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSave({
      ...form,
      participants: form.participants.split(',').map((s) => s.trim()).filter(Boolean),
    })
    setForm({ date: '', type: 'Suivi mensuel', objet: '', participants: '', compteRendu: '', statut: 'prévu', phase: currentPhase })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader><DialogTitle>Planifier un RDV</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Date & heure *</label>
              <Input className="mt-1" type="datetime-local" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Type</label>
              <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Objet *</label>
            <Input className="mt-1" required value={form.objet} onChange={(e) => setForm({ ...form, objet: e.target.value })} placeholder="ex: Suivi activation M+3" />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Participants (séparés par des virgules)</label>
            <Input className="mt-1" value={form.participants} onChange={(e) => setForm({ ...form, participants: e.target.value })} placeholder="ex: Marie Dupont (DRH), Sophie Lambert (CSM)" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Statut</label>
              <Select value={form.statut} onValueChange={(v) => setForm({ ...form, statut: v as StatutRdv })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{STATUTS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Phase</label>
              <Select value={form.phase} onValueChange={(v) => setForm({ ...form, phase: v as Phase })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent>{PHASES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground">Compte-rendu</label>
            <Textarea className="mt-1" rows={3} value={form.compteRendu} onChange={(e) => setForm({ ...form, compteRendu: e.target.value })} placeholder="Notes du RDV..." />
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

interface RdvTabProps { client: Client; onAddRdv: (rdv: Omit<Rdv, 'id'>) => void }

export function RdvTab({ client, onAddRdv }: RdvTabProps) {
  const [open, setOpen] = useState(false)

  const sorted = [...client.rdv].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )
  const upcoming = sorted.filter((r) => r.statut === 'prévu')
  const past = sorted.filter((r) => r.statut !== 'prévu')

  function RdvCard({ rdv }: { rdv: Rdv }) {
    return (
      <div className={cn(
        'rounded-xl border p-4 transition-shadow hover:shadow-sm',
        rdv.statut === 'annulé' && 'opacity-60'
      )}>
        <div className="flex items-start gap-3">
          <div className="mt-0.5"><StatutIcon statut={rdv.statut} /></div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-medium text-sm">{rdv.objet}</span>
              <span className="text-xs rounded bg-muted px-1.5 py-0.5">{rdv.type}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">{formatDateTime(rdv.date)}</p>
            {rdv.participants.length > 0 && (
              <p className="text-xs text-muted-foreground mt-1">👥 {rdv.participants.join(' · ')}</p>
            )}
            {rdv.compteRendu && (
              <p className="mt-2 text-sm text-muted-foreground bg-muted/50 rounded-lg p-2.5 leading-relaxed">{rdv.compteRendu}</p>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{client.rdv.length} RDV au total</p>
        <Button size="sm" onClick={() => setOpen(true)}>
          <Plus className="h-4 w-4" />
          Planifier un RDV
        </Button>
      </div>

      {client.rdv.length === 0 ? (
        <div className="flex flex-col items-center py-10 text-center text-muted-foreground">
          <Calendar className="h-8 w-8 mb-2 opacity-40" />
          <p className="text-sm">Aucun RDV enregistré.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {upcoming.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">À venir</p>
              <div className="space-y-2">{upcoming.map((r) => <RdvCard key={r.id} rdv={r} />)}</div>
            </div>
          )}
          {past.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Passés</p>
              <div className="space-y-2">{past.map((r) => <RdvCard key={r.id} rdv={r} />)}</div>
            </div>
          )}
        </div>
      )}

      <AddRdvModal
        open={open} onClose={() => setOpen(false)}
        onSave={(rdv) => { onAddRdv(rdv); setOpen(false) }}
        currentPhase={client.phaseActuelle}
      />
    </div>
  )
}
