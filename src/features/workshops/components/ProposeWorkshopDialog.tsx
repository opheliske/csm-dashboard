import { useEffect, useMemo, useState } from 'react'
import { Plus, Trash2, Search } from 'lucide-react'
import { useClients } from '../../../hooks/useClients'
import { useAteliers } from '../../../hooks/useAteliers'
import { useAppToast } from '../../../components/layout/Layout'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '../../../components/ui/dialog'
import { Input } from '../../../components/ui/input'
import { MIN_PROPOSAL_LEAD_DAYS } from '../../ateliers/atelierRules'
import type { Workshop, WorkshopDelivery } from '../types'
import type { AtelierFormat } from '../../../types'

function mapDelivery(d: WorkshopDelivery): AtelierFormat {
  if (d === 'visio') return 'distanciel'
  return d
}

interface ProposeWorkshopDialogProps {
  open: boolean
  workshop: Workshop
  onClose: () => void
}

interface ProposalDraft {
  date: string
  startTime: string
  endTime: string
}

function isoFromDaysFromNow(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

function endTimeFromDuration(start: string, durationMin: number): string {
  const [h, m] = start.split(':').map(Number)
  const total = h * 60 + m + durationMin
  const eh = Math.floor(total / 60) % 24
  const em = total % 60
  return `${String(eh).padStart(2, '0')}:${String(em).padStart(2, '0')}`
}

export function ProposeWorkshopDialog({ open, workshop, onClose }: ProposeWorkshopDialogProps) {
  const { clients } = useClients()
  const { createAtelier } = useAteliers()
  const { addToast } = useAppToast()

  const formatSpec = workshop.formats[0]
  const defaultDuration = formatSpec.duration
  const defaultDelivery = formatSpec.delivery[0]
  const expectedParticipants = formatSpec.maxParticipants

  const [clientSearch, setClientSearch] = useState('')
  const [selectedClientId, setSelectedClientId] = useState<string>('')
  const [theme, setTheme] = useState('')
  const [proposals, setProposals] = useState<ProposalDraft[]>(() => [
    { date: isoFromDaysFromNow(MIN_PROPOSAL_LEAD_DAYS + 5), startTime: '14:00', endTime: endTimeFromDuration('14:00', defaultDuration) },
  ])
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setClientSearch('')
      setSelectedClientId('')
      setTheme('')
      setProposals([{ date: isoFromDaysFromNow(MIN_PROPOSAL_LEAD_DAYS + 5), startTime: '14:00', endTime: endTimeFromDuration('14:00', defaultDuration) }])
      setError(null)
    }
  }, [open, defaultDuration])

  const filteredClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase()
    if (!q) return clients.slice(0, 6)
    return clients.filter((c) => c.nom.toLowerCase().includes(q)).slice(0, 6)
  }, [clientSearch, clients])

  const selectedClient = clients.find((c) => c.id === selectedClientId)

  function addProposal() {
    if (proposals.length >= 4) return
    setProposals((prev) => [
      ...prev,
      { date: isoFromDaysFromNow(MIN_PROPOSAL_LEAD_DAYS + 12), startTime: '14:00', endTime: endTimeFromDuration('14:00', defaultDuration) },
    ])
  }

  function updateProposal(idx: number, patch: Partial<ProposalDraft>) {
    setProposals((prev) => prev.map((p, i) => {
      if (i !== idx) return p
      const next = { ...p, ...patch }
      if (patch.startTime != null) next.endTime = endTimeFromDuration(patch.startTime, defaultDuration)
      return next
    }))
  }

  function removeProposal(idx: number) {
    setProposals((prev) => prev.filter((_, i) => i !== idx))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!selectedClientId) { setError('Sélectionne un client.'); return }
    try {
      createAtelier(
        {
          clientId: selectedClientId,
          topic: workshop.title,
          description: theme.trim()
            ? `${workshop.shortDescription} · Thématique trimestrielle : ${theme.trim()}`
            : workshop.shortDescription,
          format: mapDelivery(defaultDelivery),
          duration: defaultDuration,
          expectedParticipants,
          proposals,
        },
        'csm',
      )
      addToast(`Atelier proposé à ${selectedClient?.nom ?? 'client'}`)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de création')
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-xl">
            Proposer cet atelier au client
          </DialogTitle>
        </DialogHeader>

        <p className="text-[12.5px] text-ink-soft -mt-1">
          {workshop.title} · {defaultDuration} min
        </p>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* ── Client ─────────────────────────────────────────────────── */}
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Client *</label>
            {selectedClient ? (
              <div className="mt-1 flex items-center justify-between bg-cream border border-teale-border rounded-xl px-3 py-2">
                <span className="font-semibold text-[13px] text-[#1A2433]">{selectedClient.nom}</span>
                <button
                  type="button"
                  onClick={() => { setSelectedClientId(''); setClientSearch('') }}
                  className="text-[11px] text-ink-soft hover:text-status-risk font-medium"
                >
                  Changer
                </button>
              </div>
            ) : (
              <>
                <div className="relative mt-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
                  <Input
                    className="pl-9 rounded-xl"
                    placeholder="Rechercher un client…"
                    value={clientSearch}
                    onChange={(e) => setClientSearch(e.target.value)}
                  />
                </div>
                {filteredClients.length > 0 && (
                  <div className="mt-1.5 bg-white border border-teale-border rounded-xl divide-y divide-teale-border">
                    {filteredClients.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setSelectedClientId(c.id)}
                        className="w-full text-left px-3 py-2 text-[13px] hover:bg-cream"
                      >
                        <span className="font-semibold text-[#1A2433]">{c.nom}</span>
                        <span className="text-ink-muted text-[11.5px] ml-2">{c.secteur}</span>
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* ── Thématique trimestrielle ───────────────────────────────── */}
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
              Thématique trimestrielle (optionnel)
            </label>
            <Input
              className="mt-1 rounded-xl"
              placeholder="Ex : Q2 — Gestion du stress"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
            />
            <p className="text-[11px] text-ink-muted mt-1">
              Pour aligner l'atelier sur le planning trimestriel du client.
            </p>
          </div>

          {/* ── Dates proposées ────────────────────────────────────────── */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
                Dates proposées (1 à 4)
              </label>
              {proposals.length < 4 && (
                <button
                  type="button"
                  onClick={addProposal}
                  className="text-[12px] font-semibold text-[#1A2433] hover:underline inline-flex items-center gap-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Ajouter
                </button>
              )}
            </div>
            <div className="space-y-2">
              {proposals.map((p, i) => (
                <div key={i} className="grid grid-cols-[1fr_auto_auto_auto] gap-2 items-center">
                  <input
                    type="date"
                    required
                    value={p.date}
                    onChange={(e) => updateProposal(i, { date: e.target.value })}
                    className="border border-teale-border rounded-lg px-2.5 py-1.5 text-[13px]"
                  />
                  <input
                    type="time"
                    required
                    value={p.startTime}
                    onChange={(e) => updateProposal(i, { startTime: e.target.value })}
                    className="border border-teale-border rounded-lg px-2.5 py-1.5 text-[13px] w-[100px]"
                  />
                  <span className="text-[13px] text-ink-muted font-medium">→ {p.endTime}</span>
                  {proposals.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeProposal(i)}
                      className="p-1.5 rounded-lg text-ink-muted hover:bg-status-risk-bg hover:text-status-risk"
                      aria-label="Retirer cette date"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-[11px] text-ink-muted mt-1.5">
              Chaque date doit être au minimum à J+{MIN_PROPOSAL_LEAD_DAYS} pour respecter le délai de réservation.
            </p>
          </div>

          {error && (
            <p className="text-[12px] text-status-risk font-medium bg-status-risk-bg rounded-lg p-2">
              {error}
            </p>
          )}

          <DialogFooter>
            <button type="button" className="btn-secondary" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn-primary" disabled={!selectedClientId}>
              Envoyer la proposition
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
