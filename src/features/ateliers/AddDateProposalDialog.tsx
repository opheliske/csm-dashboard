import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog'
import { Input } from '../../components/ui/input'
import { validateProposalDate, MIN_PROPOSAL_LEAD_DAYS } from './atelierRules'

// =============================================================================
// AddDateProposalDialog — modale pour proposer une nouvelle date (1 seule)
// Validation 30 jours côté UI ET côté hook.
// =============================================================================

interface AddDateProposalDialogProps {
  open: boolean
  onClose: () => void
  onSubmit: (proposal: { date: string; startTime: string; endTime: string }) => void
}

export function AddDateProposalDialog({ open, onClose, onSubmit }: AddDateProposalDialogProps) {
  const [date, setDate] = useState('')
  const [startTime, setStartTime] = useState('14:00')
  const [endTime, setEndTime] = useState('15:30')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (open) {
      setDate('')
      setStartTime('14:00')
      setEndTime('15:30')
      setError(null)
    }
  }, [open])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    const validation = validateProposalDate(date)
    if (!validation.ok) {
      setError(validation.reason ?? 'Date invalide')
      return
    }
    if (startTime >= endTime) {
      setError("L'heure de fin doit être après l'heure de début.")
      return
    }
    onSubmit({ date, startTime, endTime })
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle className="font-display font-semibold text-xl">
            Proposer une date
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
              Date *
            </label>
            <Input
              className="mt-1 rounded-full"
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
            <p className="text-[11px] text-ink-muted mt-1">
              La date doit être au moins {MIN_PROPOSAL_LEAD_DAYS} jours après aujourd'hui.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Début</label>
              <Input
                className="mt-1 rounded-full"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </div>
            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">Fin</label>
              <Input
                className="mt-1 rounded-full"
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-status-risk-bg text-status-risk text-[12px] font-medium">
              {error}
            </div>
          )}

          <DialogFooter>
            <button type="button" className="teale-btn" onClick={onClose}>Annuler</button>
            <button type="submit" className="teale-btn teale-btn-primary" disabled={!date}>
              Proposer
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
