import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Inbox, ExternalLink, CheckCircle2, XCircle, Hourglass, Calendar, Users, MessageSquare, Sparkles, ArrowRight } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useClients } from '../hooks/useClients'
import { useCatalogueAteliers } from '../hooks/useCatalogueAteliers'
import { useAteliers } from '../hooks/useAteliers'
import { useAppToast } from '../components/layout/Layout'
import { Card, CardContent } from '../components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '../components/ui/dialog'
import { Textarea } from '../components/ui/textarea'
import { formatDate, cn } from '../lib/utils'
import type { AtelierRequest, StatutDemandeAtelier, Atelier } from '../types'

const STATUT_CONFIG: Record<StatutDemandeAtelier, { label: string; bg: string; icon: React.ReactNode }> = {
  demandé:   { label: 'En attente', bg: 'bg-orange-100 text-orange-700', icon: <Hourglass className="h-3.5 w-3.5" /> },
  approuvé:  { label: 'Approuvée',  bg: 'bg-emerald-100 text-emerald-700', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
  rejeté:    { label: 'Refusée',    bg: 'bg-red-100 text-red-700', icon: <XCircle className="h-3.5 w-3.5" /> },
  planifié:  { label: 'Planifiée',  bg: 'bg-sky-100 text-sky-700', icon: <CheckCircle2 className="h-3.5 w-3.5" /> },
}

const FILTERS: { value: 'all' | 'pending' | StatutDemandeAtelier; label: string }[] = [
  { value: 'pending',  label: 'À traiter' },
  { value: 'all',      label: 'Toutes' },
  { value: 'approuvé', label: 'Approuvées' },
  { value: 'planifié', label: 'Planifiées' },
  { value: 'rejeté',   label: 'Refusées' },
]

interface FlatRequest extends AtelierRequest {
  clientId: string
  clientNom: string
}

export default function Demandes() {
  const { clients, updateAtelierRequest, deleteAtelierRequest } = useClients()
  const { ateliers } = useCatalogueAteliers()
  const { ateliers: workflowAteliers } = useAteliers()
  const { addToast } = useAppToast()

  const [filter, setFilter] = useState<'all' | 'pending' | StatutDemandeAtelier>('pending')
  const [dialog, setDialog] = useState<{ clientId: string; reqId: string; action: 'approuver' | 'rejeter' | 'planifier' } | null>(null)
  const [msg, setMsg] = useState('')

  // Demandes "workflow" — Atelier en attente d'action CSM (proposition client)
  const pendingClientAteliers = useMemo(() => {
    const clientById: Record<string, string> = {}
    clients.forEach((c) => { clientById[c.id] = c.nom })
    return workflowAteliers
      .filter((a) =>
        a.status === 'pending-date'
        && a.proposals.some((p) => p.proposedBy === 'client' && p.status === 'pending')
      )
      .map((a) => ({ atelier: a, clientNom: clientById[a.clientId] ?? 'Client inconnu' }))
      .sort((a, b) => b.atelier.createdAt.localeCompare(a.atelier.createdAt))
  }, [workflowAteliers, clients])

  // Aplatir toutes les demandes legacy
  const all: FlatRequest[] = clients.flatMap((c) =>
    (c.atelierRequests ?? []).map((r) => ({ ...r, clientId: c.id, clientNom: c.nom }))
  )

  const filtered = filter === 'all'
    ? all
    : filter === 'pending'
      ? all.filter((r) => r.statut === 'demandé')
      : all.filter((r) => r.statut === filter)

  const sorted = [...filtered].sort((a, b) => {
    const order = (s: StatutDemandeAtelier) => s === 'demandé' ? 0 : s === 'approuvé' ? 1 : s === 'planifié' ? 2 : 3
    if (order(a.statut) !== order(b.statut)) return order(a.statut) - order(b.statut)
    return b.dateCreation.localeCompare(a.dateCreation)
  })

  const counts = {
    pending:  all.filter((r) => r.statut === 'demandé').length,
    approved: all.filter((r) => r.statut === 'approuvé').length,
  }

  function handleConfirm() {
    if (!dialog) return
    const map: Record<typeof dialog.action, StatutDemandeAtelier> = {
      approuver: 'approuvé',
      rejeter:   'rejeté',
      planifier: 'planifié',
    }
    updateAtelierRequest(dialog.clientId, dialog.reqId, {
      statut: map[dialog.action],
      reponseCSM: msg || undefined,
      dateTraitement: new Date().toISOString().split('T')[0],
    })
    addToast('Demande mise à jour')
    setDialog(null); setMsg('')
  }

  return (
    <div className="animate-fade-in pb-10 space-y-6">

      {/* Header */}
      <div>
        <h1 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433] flex items-center gap-2">
          <Inbox className="h-6 w-6 text-[#1A2433]" />
          Demandes clients
        </h1>
        <p className="text-[12.5px] text-ink-muted mt-0.5">
          {pendingClientAteliers.length + counts.pending} demande{pendingClientAteliers.length + counts.pending !== 1 ? 's' : ''} en attente
          {' · '}{counts.approved} approuvée{counts.approved !== 1 ? 's' : ''}
        </p>
      </div>

      {/* ── Demandes d'ateliers (workflow) ─────────────────────────────────── */}
      {pendingClientAteliers.length > 0 && (
        <section className="bg-white border border-status-risk-bg rounded-teale overflow-hidden">
          <header className="px-5 py-3 bg-status-risk-bg flex items-center gap-2.5">
            <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] rounded-full bg-status-risk text-white text-[11px] font-bold px-1.5">
              {pendingClientAteliers.length}
            </span>
            <span className="font-display font-semibold text-[14px] text-status-risk flex items-center gap-1.5">
              <Sparkles className="h-4 w-4" />
              Nouvelles demandes d'ateliers — action requise
            </span>
          </header>
          <ul className="divide-y divide-teale-border">
            {pendingClientAteliers.map(({ atelier, clientNom }) => (
              <PendingAtelierRow key={atelier.id} atelier={atelier} clientNom={clientNom} />
            ))}
          </ul>
        </section>
      )}

      {/* Filtres */}
      <div className="client-tabs">
        {FILTERS.map(({ value, label }) => {
          const count = value === 'all' ? all.length : value === 'pending' ? counts.pending : all.filter((r) => r.statut === value).length
          return (
            <button
              key={value}
              type="button"
              onClick={() => setFilter(value)}
              className={cn('tab', filter === value && 'active')}
            >
              {label}
              <span className="count">{count}</span>
            </button>
          )
        })}
      </div>

      {/* Liste */}
      {sorted.length === 0 ? (
        <Card className="rounded-teale border border-teale-border bg-white shadow-sm">
          <CardContent className="p-10 text-center">
            <Inbox className="h-10 w-10 mx-auto text-ink-300 mb-3" />
            <p className="font-display font-bold text-lg text-ink-900">Aucune demande dans cette catégorie</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {sorted.map((r) => {
            const atelier = ateliers.find((a) => a.id === r.atelierId)
            const cfg = STATUT_CONFIG[r.statut]
            return (
              <Card key={r.id} className="rounded-teale border border-teale-border bg-white shadow-sm">
                <CardContent className="p-5">
                  <div className="flex items-start gap-3 flex-wrap">
                    <span className={cn('px-2.5 py-1 rounded-full text-xs font-bold flex items-center gap-1', cfg.bg)}>
                      {cfg.icon}
                      {cfg.label}
                    </span>
                    <div className="flex-1 min-w-0">
                      <Link to={`/client/${r.clientId}`} className="text-xs font-bold text-[#1A2433] hover:underline flex items-center gap-1">
                        {r.clientNom}
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                      <p className="font-bold text-base text-ink-900 mt-0.5">{atelier?.titre ?? 'Atelier inconnu'}</p>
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
                          onClick={() => setDialog({ clientId: r.clientId, reqId: r.id, action: 'approuver' })}
                          className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-700 text-xs font-bold hover:bg-emerald-200"
                        >
                          Approuver
                        </button>
                        <button
                          onClick={() => setDialog({ clientId: r.clientId, reqId: r.id, action: 'rejeter' })}
                          className="px-3 py-1.5 rounded-xl bg-red-100 text-red-700 text-xs font-bold hover:bg-red-200"
                        >
                          Refuser
                        </button>
                      </div>
                    )}
                    {r.statut === 'approuvé' && (
                      <button
                        onClick={() => setDialog({ clientId: r.clientId, reqId: r.id, action: 'planifier' })}
                        className="px-3 py-1.5 rounded-xl bg-sky-100 text-sky-700 text-xs font-bold hover:bg-sky-200 shrink-0"
                      >
                        Marquer planifié
                      </button>
                    )}
                    <button
                      onClick={() => { deleteAtelierRequest(r.clientId, r.id); addToast('Demande supprimée', 'info') }}
                      className="text-xs text-ink-300 hover:text-red-500 px-2 py-1.5 shrink-0"
                    >
                      Supprimer
                    </button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      {/* Dialog réponse CSM */}
      <Dialog open={!!dialog} onOpenChange={(v) => !v && setDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {dialog?.action === 'approuver' && 'Approuver la demande'}
              {dialog?.action === 'rejeter'   && 'Refuser la demande'}
              {dialog?.action === 'planifier' && 'Marquer comme planifié'}
            </DialogTitle>
          </DialogHeader>
          <div>
            <label className="text-xs font-bold text-ink-500 uppercase tracking-wide">Message visible par le client</label>
            <Textarea className="mt-1 rounded-xl" rows={3} value={msg}
              placeholder={dialog?.action === 'rejeter' ? 'Expliquez pourquoi...' : 'Date proposée, suite des opérations...'}
              onChange={(e) => setMsg(e.target.value)} />
          </div>
          <DialogFooter>
            <button className="btn-secondary" onClick={() => { setDialog(null); setMsg('') }}>Annuler</button>
            <button className="btn-primary" onClick={handleConfirm}>Confirmer</button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// ─── Sous-composant : ligne demande workflow Atelier ──────────────────────

function PendingAtelierRow({ atelier, clientNom }: { atelier: Atelier; clientNom: string }) {
  const proposals = atelier.proposals.filter((p) => p.status === 'pending')
  const since = (() => {
    try { return format(parseISO(atelier.createdAt), 'd MMM', { locale: fr }) } catch { return '' }
  })()
  return (
    <li>
      <Link
        to={`/client/${atelier.clientId}`}
        className="flex items-center gap-3 px-5 py-3 hover:bg-cream transition-colors"
      >
        <div className="w-9 h-9 rounded-xl bg-status-risk-bg grid place-items-center text-base flex-shrink-0">
          🧘
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="font-semibold text-[14px] text-[#1A2433] truncate">{atelier.topic}</span>
            <span className="text-[12px] text-ink-soft">·</span>
            <span className="text-[12px] text-ink-soft">{clientNom}</span>
          </div>
          <div className="text-[11.5px] text-ink-muted mt-0.5">
            {proposals.length} date{proposals.length > 1 ? 's' : ''} proposée{proposals.length > 1 ? 's' : ''}
            {' · '}
            Format {atelier.format} · {atelier.duration} min
            {' · '}
            Demandé le {since}
          </div>
        </div>
        <span className="text-[12px] font-semibold text-[#1A2433] flex items-center gap-1 flex-shrink-0">
          Traiter <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </Link>
    </li>
  )
}
