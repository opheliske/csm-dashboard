import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import type { Client, Phase, NiveauSante } from '../../types'

interface AddClientModalProps {
  open: boolean
  onClose: () => void
  onSave: (data: Omit<Client, 'id' | 'historiqueSante' | 'opportunitesUpsell' | 'notes' | 'rdv' | 'kitsPartages' | 'ateliers'>) => void
}

const PHASES: Phase[] = ['Kickoff', 'Onboarding', 'Run', 'Renew']
const SANTE: NiveauSante[] = ['Excellent', 'Bon', 'À surveiller', 'À risque']

export function AddClientModal({ open, onClose, onSave }: AddClientModalProps) {
  const [form, setForm] = useState({
    nom: '',
    secteur: '',
    nbCollaborateurs: 0,
    dateDebutContrat: '',
    dateFinContrat: '',
    dateChurnNotice: '',
    phaseActuelle: 'Kickoff' as Phase,
    santeActuelle: 'Bon' as NiveauSante,
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSave({
      ...form,
      dateChurnNotice: form.dateChurnNotice || undefined,
    })
    setForm({
      nom: '', secteur: '', nbCollaborateurs: 0,
      dateDebutContrat: '', dateFinContrat: '', dateChurnNotice: '',
      phaseActuelle: 'Kickoff', santeActuelle: 'Bon',
    })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Ajouter un client</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="text-xs font-medium text-muted-foreground">Nom de l'entreprise *</label>
              <Input
                className="mt-1"
                required
                value={form.nom}
                onChange={(e) => setForm({ ...form, nom: e.target.value })}
                placeholder="ex: Acme Corp"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Secteur *</label>
              <Input
                className="mt-1"
                required
                value={form.secteur}
                onChange={(e) => setForm({ ...form, secteur: e.target.value })}
                placeholder="ex: Technologie"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Nb collaborateurs *</label>
              <Input
                className="mt-1"
                type="number"
                required
                min={1}
                value={form.nbCollaborateurs || ''}
                onChange={(e) => setForm({ ...form, nbCollaborateurs: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Début contrat *</label>
              <Input
                className="mt-1"
                type="date"
                required
                value={form.dateDebutContrat}
                onChange={(e) => setForm({ ...form, dateDebutContrat: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Fin contrat *</label>
              <Input
                className="mt-1"
                type="date"
                required
                value={form.dateFinContrat}
                onChange={(e) => setForm({ ...form, dateFinContrat: e.target.value })}
              />
            </div>
            <div className="col-span-2">
              <label className="text-xs font-medium text-muted-foreground">
                Date churn notice <span className="font-normal">(optionnel — défaut : fin contrat - 90j)</span>
              </label>
              <Input
                className="mt-1"
                type="date"
                value={form.dateChurnNotice}
                onChange={(e) => setForm({ ...form, dateChurnNotice: e.target.value })}
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Phase</label>
              <Select
                value={form.phaseActuelle}
                onValueChange={(v) => setForm({ ...form, phaseActuelle: v as Phase })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PHASES.map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Santé initiale</label>
              <Select
                value={form.santeActuelle}
                onValueChange={(v) => setForm({ ...form, santeActuelle: v as NiveauSante })}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SANTE.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>Annuler</Button>
            <Button type="submit">Créer le client</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
