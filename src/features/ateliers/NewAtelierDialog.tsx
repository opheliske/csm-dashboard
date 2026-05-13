import { useEffect, useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog'
import { Input } from '../../components/ui/input'
import { Textarea } from '../../components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { useCatalogueAteliers } from '../../hooks/useCatalogueAteliers'
import { validateProposalsList, MIN_PROPOSAL_LEAD_DAYS } from './atelierRules'
import type { AtelierFormat, FormatAtelier } from '../../types'
import type { NewAtelierInput } from '../../hooks/useAteliers'

const FORMATS: { value: AtelierFormat; label: string }[] = [
  { value: 'hybride',     label: 'Hybride' },
  { value: 'présentiel',  label: 'Présentiel' },
  { value: 'distanciel',  label: 'Distanciel' },
]

const CUSTOM_VALUE = '__custom__'

function mapCatalogFormat(f: FormatAtelier): AtelierFormat {
  if (f === 'visio') return 'distanciel'
  return f
}

interface NewAtelierDialogProps {
  open: boolean
  onClose: () => void
  /** Pré-rempli avec ce clientId (sinon non géré ici — on suppose connu côté caller) */
  clientId: string
  onSubmit: (input: NewAtelierInput) => void
  /** Sujet pré-rempli (ex : depuis une carte du catalogue) */
  initialTopic?: string
  initialDescription?: string
}

export function NewAtelierDialog({
  open, onClose, clientId, onSubmit, initialTopic, initialDescription,
}: NewAtelierDialogProps) {
  const { ateliers: catalogue } = useCatalogueAteliers()
  const [topic, setTopic] = useState('')
  const [description, setDescription] = useState('')
  const [format, setFormat] = useState<AtelierFormat>('hybride')
  const [duration, setDuration] = useState(90)
  const [participants, setParticipants] = useState<number | ''>('')
  const [proposals, setProposals] = useState<{ date: string; startTime: string; endTime: string }[]>([
    { date: '', startTime: '14:00', endTime: '15:30' },
  ])
  const [catalogId, setCatalogId] = useState<string>(CUSTOM_VALUE)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setTopic(initialTopic ?? '')
      setDescription(initialDescription ?? '')
      setFormat('hybride')
      setDuration(90)
      setParticipants('')
      setProposals([{ date: '', startTime: '14:00', endTime: '15:30' }])
      setCatalogId(CUSTOM_VALUE)
      setError(null)
    }
  }, [open, initialTopic, initialDescription])

  function selectCatalog(id: string) {
    setCatalogId(id)
    if (id === CUSTOM_VALUE) return
    const found = catalogue.find((a) => a.id === id)
    if (!found) return
    setTopic(found.titre)
    if (!description) setDescription(found.description)
    setFormat(mapCatalogFormat(found.format))
    setDuration(found.duree)
  }

  function updateProposal(idx: number, patch: Partial<typeof proposals[number]>) {
    setProposals((prev) => prev.map((p, i) => (i === idx ? { ...p, ...patch } : p)))
  }

  function addProposalRow() {
    if (proposals.length >= 4) return
    setProposals((prev) => [...prev, { date: '', startTime: '14:00', endTime: '15:30' }])
  }

  function removeProposalRow(idx: number) {
    if (proposals.length <= 1) return
    setProposals((prev) => prev.filter((_, i) => i !== idx))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const validation = validateProposalsList(proposals)
    if (!validation.ok) {
      setError(validation.reason ?? 'Propositions invalides')
      return
    }
    onSubmit({
      clientId,
      topic: topic.trim(),
      description: description.trim() || undefined,
      format,
      duration,
      expectedParticipants: typeof participants === 'number' ? participants : undefined,
      proposals,
    })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display font-semibold text-xl">
            Demander un atelier
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Catalogue */}
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
              Choisir depuis le catalogue
            </label>
            <Select value={catalogId} onValueChange={selectCatalog}>
              <SelectTrigger className="mt-1 rounded-full">
                <SelectValue placeholder="Sélectionner un atelier..." />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={CUSTOM_VALUE}>✏️ Atelier personnalisé</SelectItem>
                {catalogue.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.titre} · {a.duree} min
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
              Thème *
            </label>
            <Input
              className="mt-1 rounded-full"
              required
              placeholder="ex. Sommeil et énergie"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
            />
          </div>

          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
              Description
            </label>
            <Textarea
              className="mt-1 rounded-xl"
              rows={2}
              placeholder="Brief, objectifs, attentes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Format</label>
              <Select value={format} onValueChange={(v) => setFormat(v as AtelierFormat)}>
                <SelectTrigger className="mt-1 rounded-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {FORMATS.map((f) => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Durée (min)</label>
              <Input
                className="mt-1 rounded-full"
                type="number"
                min={15}
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Participants</label>
              <Input
                className="mt-1 rounded-full"
                type="number"
                min={0}
                placeholder="—"
                value={participants}
                onChange={(e) => setParticipants(e.target.value ? Number(e.target.value) : '')}
              />
            </div>
          </div>

          {/* Propositions de dates */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
                Dates proposées · {proposals.length}/4
              </label>
              <button
                type="button"
                disabled={proposals.length >= 4}
                onClick={addProposalRow}
                className="text-[11px] font-semibold text-[#1A2433] hover:underline disabled:opacity-40 disabled:no-underline"
              >
                <Plus className="h-3 w-3 inline" /> Ajouter
              </button>
            </div>
            <p className="text-[11px] text-ink-muted mb-2">
              Chaque date doit être au moins {MIN_PROPOSAL_LEAD_DAYS} jours après aujourd'hui.
            </p>

            <div className="space-y-2">
              {proposals.map((p, i) => (
                <div key={i} className="grid grid-cols-[1fr_auto_auto_auto] gap-2 items-center">
                  <Input
                    type="date"
                    className="rounded-full"
                    required
                    value={p.date}
                    onChange={(e) => updateProposal(i, { date: e.target.value })}
                  />
                  <Input
                    type="time"
                    className="rounded-full"
                    value={p.startTime}
                    onChange={(e) => updateProposal(i, { startTime: e.target.value })}
                  />
                  <Input
                    type="time"
                    className="rounded-full"
                    value={p.endTime}
                    onChange={(e) => updateProposal(i, { endTime: e.target.value })}
                  />
                  <button
                    type="button"
                    onClick={() => removeProposalRow(i)}
                    disabled={proposals.length <= 1}
                    className="p-1.5 rounded-md text-ink-muted hover:text-status-risk hover:bg-status-risk-bg disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-ink-muted"
                    aria-label="Retirer cette date"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-status-risk-bg text-status-risk text-[12px] font-medium">
              {error}
            </div>
          )}

          <DialogFooter>
            <button type="button" className="teale-btn" onClick={onClose}>Annuler</button>
            <button type="submit" className="teale-btn teale-btn-primary" disabled={!topic.trim()}>
              Demander l'atelier
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
