import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog'
import { Textarea } from '../../components/ui/textarea'

interface RequestNewDatesDialogProps {
  open: boolean
  onClose: () => void
  onConfirm: (message: string) => void
}

const DEFAULT_MESSAGE =
  "Aucune des dates proposées ne convient pour le moment. Pourriez-vous en proposer d'autres ? Merci !"

export function RequestNewDatesDialog({ open, onClose, onConfirm }: RequestNewDatesDialogProps) {
  const [message, setMessage] = useState(DEFAULT_MESSAGE)

  useEffect(() => {
    if (open) setMessage(DEFAULT_MESSAGE)
  }, [open])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    onConfirm(message)
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display font-bold text-xl">
            Demander d'autres dates
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <p className="text-[13px] text-ink-soft">
            Toutes les dates proposées seront marquées comme refusées et le client recevra
            ce message dans le fil de discussion.
          </p>
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">
              Note pour le client
            </label>
            <Textarea
              className="mt-1 rounded-xl"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
          <DialogFooter>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Annuler
            </button>
            <button type="submit" className="btn-primary">
              Envoyer la demande
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
