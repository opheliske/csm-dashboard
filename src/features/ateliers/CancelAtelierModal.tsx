import { useState } from 'react'
import { AlertTriangle, Ban } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../components/ui/dialog'
import { Textarea } from '../../components/ui/textarea'
import { getCancellationPolicy } from './atelierRules'
import type { Atelier } from '../../types'

// =============================================================================
// CancelAtelierModal — annulation contextuelle (J-30 warn / J-7 forbidden)
// =============================================================================

interface CancelAtelierModalProps {
  open: boolean
  atelier: Atelier | null
  onClose: () => void
  onConfirm: (reason: string) => void
}

export function CancelAtelierModal({ open, atelier, onClose, onConfirm }: CancelAtelierModalProps) {
  const [reason, setReason] = useState('')

  if (!atelier || !atelier.confirmedDate) return null

  const decision = getCancellationPolicy(atelier.confirmedDate)
  const dateLabel = (() => {
    try {
      return format(parseISO(atelier.confirmedDate), 'd MMMM yyyy', { locale: fr })
    } catch {
      return atelier.confirmedDate
    }
  })()

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display font-semibold text-xl flex items-center gap-2">
            {decision.policy === 'forbidden' ? (
              <Ban className="h-5 w-5 text-status-risk" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-status-notice" />
            )}
            {decision.policy === 'forbidden'
              ? 'Annulation impossible'
              : "Annuler l'atelier ?"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="text-[13px] text-ink-soft">
            Atelier <strong className="text-[#1A2433]">« {atelier.topic} »</strong> prévu le{' '}
            <strong className="text-[#1A2433]">{dateLabel}</strong>.
          </div>

          <div
            className={
              decision.policy === 'forbidden'
                ? 'p-3 rounded-xl bg-status-risk-bg text-status-risk text-[12.5px] leading-relaxed font-medium'
                : decision.policy === 'warn-quota'
                ? 'p-3 rounded-xl bg-status-notice-bg text-status-notice text-[12.5px] leading-relaxed font-medium'
                : 'p-3 rounded-xl bg-cream text-ink-soft text-[12.5px] leading-relaxed'
            }
          >
            {decision.message}
          </div>

          {decision.policy !== 'forbidden' && (
            <div>
              <label className="text-xs font-bold text-ink-soft uppercase tracking-wide">
                Motif (optionnel)
              </label>
              <Textarea
                className="mt-1 rounded-xl"
                rows={2}
                placeholder="Pourquoi cette annulation ?"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          )}
        </div>

        <DialogFooter>
          <button type="button" className="teale-btn" onClick={onClose}>
            {decision.policy === 'forbidden' ? 'Fermer' : 'Garder l\'atelier'}
          </button>
          {decision.policy !== 'forbidden' && (
            <button
              type="button"
              className="teale-btn teale-btn-primary"
              style={{ background: 'var(--status-risk)', borderColor: 'var(--status-risk)' }}
              onClick={() => {
                onConfirm(reason.trim())
                setReason('')
              }}
            >
              Confirmer l'annulation
            </button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
