import { useRef, useState } from 'react'
import { Upload, X } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../ui/dialog'
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import type { Client, Phase, NiveauSante } from '../../types'

const MAX_LOGO_SIZE = 200 * 1024 // 200 KB
const ACCEPTED_LOGO_TYPES = ['image/png', 'image/jpeg', 'image/svg+xml', 'image/webp']

interface AddClientModalProps {
  open: boolean
  onClose: () => void
  onSave: (data: Omit<Client, 'id' | 'historiqueSante' | 'opportunitesUpsell' | 'notes' | 'rdv' | 'kitsPartages' | 'ateliers'>) => void
}

const PHASES: Phase[] = ['Kickoff', 'Onboarding', 'Run', 'Renew']
const SANTE: NiveauSante[] = ['Excellent', 'Bon', 'À surveiller', 'À risque']

export function AddClientModal({ open, onClose, onSave }: AddClientModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [logoError, setLogoError] = useState<string | null>(null)
  const [form, setForm] = useState({
    nom: '',
    logo: '' as string,
    secteur: '',
    nbCollaborateurs: 0,
    dateDebutContrat: '',
    dateFinContrat: '',
    dateChurnNotice: '',
    phaseActuelle: 'Kickoff' as Phase,
    santeActuelle: 'Bon' as NiveauSante,
  })

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    setLogoError(null)
    const file = e.target.files?.[0]
    if (!file) return
    if (!ACCEPTED_LOGO_TYPES.includes(file.type)) {
      setLogoError('Format non supporté (PNG, JPG, SVG, WebP)')
      return
    }
    if (file.size > MAX_LOGO_SIZE) {
      setLogoError(`Fichier trop lourd (max ${Math.round(MAX_LOGO_SIZE / 1024)} KB)`)
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setForm((f) => ({ ...f, logo: String(reader.result) }))
    }
    reader.onerror = () => setLogoError("Erreur de lecture du fichier")
    reader.readAsDataURL(file)
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onSave({
      ...form,
      logo: form.logo || undefined,
      dateChurnNotice: form.dateChurnNotice || undefined,
    })
    setForm({
      nom: '', logo: '', secteur: '', nbCollaborateurs: 0,
      dateDebutContrat: '', dateFinContrat: '', dateChurnNotice: '',
      phaseActuelle: 'Kickoff', santeActuelle: 'Bon',
    })
    setLogoError(null)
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

            {/* Logo */}
            <div className="col-span-2">
              <label className="text-xs font-medium text-muted-foreground">Logo (optionnel)</label>
              <div className="mt-1 flex items-center gap-3">
                <div className="w-14 h-14 rounded-[14px] grid place-items-center flex-shrink-0 border border-teale-border bg-cream overflow-hidden">
                  {form.logo ? (
                    <img src={form.logo} alt="Aperçu logo" className="w-full h-full object-cover" />
                  ) : (
                    <span className="font-display font-semibold text-lg text-ink-muted">
                      {form.nom ? form.nom.split(/\s+/).map((p) => p[0] ?? '').join('').slice(0, 2).toUpperCase() : '·'}
                    </span>
                  )}
                </div>
                <div className="flex-1">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept={ACCEPTED_LOGO_TYPES.join(',')}
                    onChange={handleLogoChange}
                    className="hidden"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="teale-btn"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {form.logo ? 'Remplacer' : 'Importer'}
                    </button>
                    {form.logo && (
                      <button
                        type="button"
                        className="teale-btn"
                        onClick={() => { setForm({ ...form, logo: '' }); setLogoError(null) }}
                        aria-label="Retirer le logo"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-ink-muted mt-1">
                    PNG, JPG, SVG ou WebP — max 200 KB. Sinon les initiales seront utilisées.
                  </p>
                  {logoError && (
                    <p className="text-[11px] text-status-risk font-medium mt-1">{logoError}</p>
                  )}
                </div>
              </div>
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
