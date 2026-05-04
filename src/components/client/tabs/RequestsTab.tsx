import { useState } from 'react'
import { Inbox, CheckCircle2, XCircle, Hourglass, Calendar, Users, MessageSquare, Trash2 } from 'lucide-react'
import { Card, CardContent } from '../../ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../../ui/dialog'
import { Textarea } from '../../ui/textarea'
import { useCatalogueAteliers } from '../../../hooks/useCatalogueAteliers'
import { formatDate, cn } from '../../../lib/utils'
import type { AtelierRequest, StatutDemandeAtelier } from '../../../types'

const STATUT_CONFIG: Record<StatutDemandeAtelier, { label: string; bg: string; icon: React.ReactNode }> = {
  demandé:   { label: 'En attente',  bg: 'bg-orange-100 text-orange-700', icon: <Hourglass className="h-3.5 w-3.5" /> },
  approuvé:  { label: 'Approuvée',   bg: 'bg-emerald-100 text-emerald-700', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  rejeté:    { label: 'Refusée',     bg: 'bg-red-100 text-red-700', icon: <XCircle className="h-3.5 w-3.5" /> },
  planifié:  { label: 'Planifiée',   bg: 'bg-sky-100 text-sky-700', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
}

function ActionDialog({ open, onClose, onConfirm, action, defaultMsg }: {
  open: boolean
  onClose: () => void
  onConfirm: (message: string) => void
  action: 'approuver' | 'rejeter' | 'planifier'
  defaultMsg?: string
}) {
  const [msg, setMsg] = useState(defaultMsg ?? '')
  const titles = { approuver: 'Approuver la demande', rejeter: 'Refuser la demande', planifier: 'Marquer comme planifié' }
  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader><DialogTitle>{titles[action]}</DialogTitle></DialogHeader>
        <div>
          <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Message visible par le client</label>
          <Textarea className="mt-1 rounded-xl" rows={3} value={msg}
            placeholder={action === 'rejeter' ? 'Expliquez pourquoi...' : 'Date proposée, suite des opérations...'}
            onChange={(e) => setMsg(e.target.value)} />
        </div>
        <DialogFooter>
          <button className="btn-secondary" onClick={onClose}>Annuler</button>
          <button className="btn-primary" onClick={() => { onConfirm(msg); setMsg('') }}>Confirmer</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export function RequestsTab({ requests, onUpdate, onDelete, hideClientName }: {
  requests: AtelierRequest[]
  onUpdate: (id: string, data: Partial<AtelierRequest>) => void
  onDelete: (id: string) => void
  hideClientName?: boolean
}) {
  const { ateliers } = useCatalogueAteliers()
  const [dialogState, setDialogState] = useState<{ id: string; action: 'approuver' | 'rejeter' | 'planifier' } | null>(null)

  const sorted = [...requests].sort((a, b) => {
    // En attente en premier
    const order = (s: StatutDemandeAtelier) => s === 'demandé' ? 0 : s === 'approuvé' ? 1 : s === 'planifié' ? 2 : 3
    if (order(a.statut) !== order(b.statut)) return order(a.statut) - order(b.statut)
    return b.dateCreation.localeCompare(a.dateCreation)
  })

  function handleConfirm(message: string) {
    if (!dialogState) return
    const map: Record<typeof dialogState.action, StatutDemandeAtelier> = {
      approuver: 'approuvé',
      rejeter:   'rejeté',
      planifier: 'planifié',
    }
    onUpdate(dialogState.id, {
      statut: map[dialogState.action],
      reponseCSM: message || undefined,
      dateTraitement: new Date().toISOString().split('T')[0],
    })
    setDialogState(null)
  }

  if (sorted.length === 0) {
    return (
      <div className="flex flex-col items-center py-10 text-center text-ink-300">
        <Inbox className="h-8 w-8 mb-2 opacity-40" />
        <p className="text-sm">Aucune demande pour le moment.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {sorted.map((r) => {
        const atelier = ateliers.find((a) => a.id === r.atelierId)
        const cfg = STATUT_CONFIG[r.statut]
        return (
          <Card key={r.id} className="rounded-2xl border-white/60 bg-white/40">
            <CardContent className="p-4">
              <div className="flex items-start gap-3 flex-wrap">
                <span className={cn('px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1', cfg.bg)}>
                  {cfg.icon}
                  {cfg.label}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-sm text-ink-900">{atelier?.titre ?? 'Atelier inconnu'}</p>
                  <div className="text-xs text-ink-500 mt-1 flex items-center gap-3 flex-wrap">
                    <span>Demandée le {formatDate(r.dateCreation)}</span>
                    {r.dateProposee && <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{formatDate(r.dateProposee)}</span>}
                    {r.nbParticipantsEstime && <span className="flex items-center gap-1"><Users className="h-3 w-3" />{r.nbParticipantsEstime} pers.</span>}
                  </div>
                  {r.message && (
                    <p className="mt-2 text-xs text-ink-700 italic bg-white/60 rounded-xl px-2.5 py-1.5 flex items-start gap-1">
                      <MessageSquare className="h-3 w-3 mt-0.5 shrink-0 text-ink-300" />
                      {r.message}
                    </p>
                  )}
                  {r.reponseCSM && (
                    <p className="mt-2 text-xs text-emerald-700 bg-emerald-50 rounded-xl px-2.5 py-1.5">
                      💬 {r.reponseCSM}
                    </p>
                  )}
                </div>

                {/* Actions */}
                {r.statut === 'demandé' && (
                  <div className="flex gap-1 shrink-0">
                    <button
                      onClick={() => setDialogState({ id: r.id, action: 'approuver' })}
                      className="px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-700 text-xs font-bold hover:bg-emerald-200"
                    >
                      Approuver
                    </button>
                    <button
                      onClick={() => setDialogState({ id: r.id, action: 'rejeter' })}
                      className="px-2.5 py-1 rounded-xl bg-red-100 text-red-700 text-xs font-bold hover:bg-red-200"
                    >
                      Refuser
                    </button>
                  </div>
                )}
                {r.statut === 'approuvé' && (
                  <button
                    onClick={() => setDialogState({ id: r.id, action: 'planifier' })}
                    className="px-2.5 py-1 rounded-xl bg-sky-100 text-sky-700 text-xs font-bold hover:bg-sky-200 shrink-0"
                  >
                    Marquer planifié
                  </button>
                )}
                <button
                  onClick={() => onDelete(r.id)}
                  className="p-1.5 rounded-xl hover:bg-red-50 text-ink-300 hover:text-red-500 shrink-0"
                  title="Supprimer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </CardContent>
          </Card>
        )
      })}

      <ActionDialog
        open={!!dialogState}
        action={dialogState?.action ?? 'approuver'}
        onClose={() => setDialogState(null)}
        onConfirm={handleConfirm}
      />
      {/* hideClientName: prop placeholder - kept for forward compat with global Demandes page */}
      {hideClientName && null}
    </div>
  )
}
