import { useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { useClients } from '../../../hooks/useClients'
import { useAnnualPlan } from '../../../hooks/useAnnualPlan'
import { useAppToast } from '../../../components/layout/Layout'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../../components/ui/dialog'
import { Input } from '../../../components/ui/input'
import { Textarea } from '../../../components/ui/textarea'
import type { CommKit } from '../types'
import type { ActionMonth, QuarterId } from '../../../types'

// =============================================================================
// ScheduleKitModal — CSM uniquement.
// Crée une PlannedAction (type 'kit') dans le planning trimestriel du client
// sélectionné, avec metadata.kitId pour relier au kit.
// =============================================================================

interface ScheduleKitModalProps {
  open: boolean
  kit: CommKit
  preselectedClientId?: string
  onClose: () => void
}

function quarterFromMonth(month: number): QuarterId {
  if (month <= 3) return 'Q1'
  if (month <= 6) return 'Q2'
  if (month <= 9) return 'Q3'
  return 'Q4'
}

function defaultDateString(): string {
  const d = new Date()
  d.setDate(d.getDate() + 7)
  return d.toISOString().slice(0, 10)
}

export function ScheduleKitModal({ open, kit, preselectedClientId, onClose }: ScheduleKitModalProps) {
  const { clients } = useClients()
  const { addAction } = useAnnualPlan()
  const { addToast } = useAppToast()

  const [clientSearch, setClientSearch] = useState('')
  const [clientId, setClientId] = useState<string>(preselectedClientId ?? '')
  const [scheduledDate, setScheduledDate] = useState<string>(defaultDateString())
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setClientSearch('')
      setClientId(preselectedClientId ?? '')
      setScheduledDate(defaultDateString())
      setNotes('')
      setError(null)
    }
  }, [open, preselectedClientId])

  const filteredClients = useMemo(() => {
    const q = clientSearch.trim().toLowerCase()
    if (!q) return clients.slice(0, 6)
    return clients.filter((c) => c.nom.toLowerCase().includes(q)).slice(0, 6)
  }, [clientSearch, clients])

  const selectedClient = clients.find((c) => c.id === clientId)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (!clientId) { setError('Sélectionne un client.'); return }
    if (!scheduledDate) { setError('Choisis une date.'); return }
    try {
      const d = new Date(scheduledDate)
      const month = (d.getMonth() + 1) as ActionMonth
      const year = d.getFullYear()
      addAction(clientId, year, {
        quarterId: quarterFromMonth(month),
        month,
        type: 'kit',
        name: kit.title,
        description: notes.trim() || kit.shortDescription,
        scheduledDate,
        status: 'planned',
        metadata: {
          kitId: kit.id,
          visibleToClient: false,   // visible côté client à la date prévue (règle existante)
        },
      })
      addToast(`Kit programmé pour ${selectedClient?.nom ?? 'le client'}`)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur de planification')
    }
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-xl">
            Programmer ce kit
          </DialogTitle>
        </DialogHeader>

        <p className="text-[12.5px] text-ink-soft -mt-1">{kit.title}</p>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Client */}
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Client *</label>
            {selectedClient ? (
              <div className="mt-1 flex items-center justify-between bg-cream border border-teale-border rounded-xl px-3 py-2">
                <span className="font-semibold text-[13px] text-[#1A2433]">{selectedClient.nom}</span>
                <button
                  type="button"
                  onClick={() => { setClientId(''); setClientSearch('') }}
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
                  <div className="mt-1.5 bg-white border border-teale-border rounded-xl divide-y divide-teale-border max-h-52 overflow-y-auto">
                    {filteredClients.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => setClientId(c.id)}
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

          {/* Date */}
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
              Date d'envoi *
            </label>
            <input
              type="date"
              required
              className="mt-1 w-full border border-teale-border-strong rounded-xl px-3 py-2 text-[13px] bg-white"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
            />
            {kit.recommendedSendTime && (
              <p className="text-[11px] text-ink-muted mt-1">
                Recommandé : {kit.recommendedSendTime}
              </p>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
              Notes (optionnel)
            </label>
            <Textarea
              className="mt-1 rounded-xl"
              rows={2}
              placeholder="Contexte, personnalisation, audience spécifique…"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          {error && (
            <p className="text-[12px] text-status-risk font-medium bg-status-risk-bg rounded-lg p-2">
              {error}
            </p>
          )}

          <DialogFooter>
            <button type="button" className="btn-secondary" onClick={onClose}>Annuler</button>
            <button type="submit" className="btn-primary" disabled={!clientId}>
              Programmer le kit
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
