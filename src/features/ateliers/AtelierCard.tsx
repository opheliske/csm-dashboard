import { useState } from 'react'
import { format, parseISO, formatDistanceToNow } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Plus, CheckCircle2, Bell, Trash2, CalendarX } from 'lucide-react'
import { cn } from '../../lib/utils'
import type { Atelier, Client, AtelierAuthorType } from '../../types'
import { WorkflowSteps } from './WorkflowSteps'
import { DateProposalList } from './DateProposalList'
import { AtelierThread } from './AtelierThread'
import { LivestormPanel } from './LivestormPanel'
import { AddDateProposalDialog } from './AddDateProposalDialog'
import { CancelAtelierModal } from './CancelAtelierModal'
import { RequestNewDatesDialog } from './RequestNewDatesDialog'
import { AtelierCommunicationPanel } from './AtelierCommunicationPanel'
import { AtelierFeedbackPanel } from './AtelierFeedbackPanel'
import { useAteliers, type NewProposalInput, type AddCommentInput } from '../../hooks/useAteliers'

// =============================================================================
// AtelierCard — vue principale d'un atelier (CSM ou client).
// =============================================================================

interface AtelierCardProps {
  atelier: Atelier
  client?: Client
  /** 'csm' = peut valider les propositions + annuler ; 'client' = peut proposer + commenter */
  viewMode: AtelierAuthorType
  /** Identité de l'auteur courant pour les commentaires */
  currentAuthor: { id: string; name: string }
}

const STATUS_PILL: Record<string, { label: string; tone: 'run' | 'notice' | 'info' | 'risk' }> = {
  'pending-date':   { label: 'En attente de date', tone: 'notice' },
  'date-confirmed': { label: 'Confirmé',           tone: 'run' },
  'happening':      { label: 'En cours',           tone: 'info' },
  'done':           { label: 'Terminé',            tone: 'run' },
  'cancelled':      { label: 'Annulé',             tone: 'risk' },
}

const TOPIC_EMOJI = '🧘'

export function AtelierCard({ atelier, client, viewMode, currentAuthor }: AtelierCardProps) {
  const {
    addProposal, validateProposal, rejectProposal, cancelAtelier, addComment,
    requestNewDates, markAsDone,
  } = useAteliers()
  const [proposalDialog, setProposalDialog] = useState(false)
  const [cancelDialog, setCancelDialog] = useState(false)
  const [requestDatesDialog, setRequestDatesDialog] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const pill = STATUS_PILL[atelier.status]
  const isCsm = viewMode === 'csm'

  function handleAddProposal(input: NewProposalInput) {
    setSubmitError(null)
    try {
      addProposal(atelier.id, input, viewMode)
      setProposalDialog(false)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Erreur'
      setSubmitError(msg)
    }
  }

  function handleValidate(proposalId: string) {
    void validateProposal(atelier.id, proposalId, client)
  }

  function handleReject(proposalId: string) {
    rejectProposal(atelier.id, proposalId)
  }

  function handleCancel(reason: string) {
    cancelAtelier(atelier.id, reason || undefined)
    setCancelDialog(false)
  }

  function handleRequestNewDates(message: string) {
    requestNewDates(atelier.id, message, currentAuthor)
    setRequestDatesDialog(false)
  }

  function handleSendComment(message: string) {
    const input: AddCommentInput = {
      authorId: currentAuthor.id,
      authorName: currentAuthor.name,
      authorType: viewMode,
      message,
    }
    addComment(atelier.id, input)
  }

  // Métadonnées affichées dans le header
  const metaParts: string[] = []
  if (atelier.confirmedDate) {
    try {
      const d = parseISO(atelier.confirmedDate)
      const dt = format(d, 'd MMMM yyyy', { locale: fr })
      const time = `${atelier.proposals.find((p) => p.status === 'accepted')?.startTime ?? ''} → ${atelier.proposals.find((p) => p.status === 'accepted')?.endTime ?? ''}`
      metaParts.push(`${dt} · ${time}`)
    } catch { /* ignore */ }
  } else {
    try {
      metaParts.push(`Demandé ${formatDistanceToNow(parseISO(atelier.createdAt), { locale: fr, addSuffix: true })}`)
    } catch { /* ignore */ }
  }
  metaParts.push(`Format ${atelier.format} · ${atelier.duration} min`)
  if (atelier.expectedParticipants) {
    if (atelier.status === 'date-confirmed' || atelier.status === 'done') {
      metaParts.push(`${atelier.livestormSubscribers} inscrits / ${atelier.expectedParticipants} max`)
    } else {
      metaParts.push(`~${atelier.expectedParticipants} participants attendus`)
    }
  }

  const isReminderRecent = atelier.lastReminderAt ? recentReminderLabel(atelier.lastReminderAt) : null

  return (
    <article className="bg-white border border-teale-border rounded-teale overflow-hidden mb-4">
      {/* Header */}
      <div className="grid grid-cols-[auto_1fr_auto] gap-4 items-center px-[22px] py-[18px] border-b border-teale-border">
        <div
          className="w-12 h-12 rounded-[14px] grid place-items-center text-2xl flex-shrink-0"
          style={{ background: 'var(--teale-gradient-soft)' }}
        >
          {TOPIC_EMOJI}
        </div>
        <div className="min-w-0">
          <div className="font-display text-[18px] font-semibold text-[#1A2433] mb-0.5 truncate">
            Atelier — {atelier.topic}
          </div>
          <div className="text-[12.5px] text-ink-muted flex gap-2 items-center flex-wrap">
            {metaParts.map((p, i) => (
              <span key={i} className="flex items-center gap-2">
                {i > 0 && <span className="w-[3px] h-[3px] bg-ink-muted rounded-full opacity-50" />}
                <span>{p}</span>
              </span>
            ))}
          </div>
        </div>
        {pill && (
          <span className={cn('status-pill', pill.tone)}>
            <span className="dot" />
            {pill.label}
          </span>
        )}
      </div>

      {/* Workflow steps */}
      <WorkflowSteps status={atelier.status} />

      {/* Reminder strip (auto) */}
      {atelier.status === 'pending-date' && isReminderRecent && (
        <div className="flex items-center gap-2.5 px-[22px] py-2.5 bg-status-info-bg border-b border-teale-border text-[12.5px] text-status-info font-medium">
          <Bell className="h-4 w-4" />
          {isReminderRecent}
        </div>
      )}

      {/* Care notif */}
      {atelier.careTeamNotifiedAt && atelier.status !== 'cancelled' && (
        <div className="flex items-center gap-2.5 px-[22px] py-2.5 bg-status-run-bg border-b border-teale-border text-[12.5px] text-status-run font-medium">
          <CheckCircle2 className="h-4 w-4" />
          Équipe Care notifiée le {(() => {
            try { return format(parseISO(atelier.careTeamNotifiedAt), 'd MMMM', { locale: fr }) } catch { return '—' }
          })()}
        </div>
      )}

      {/* Cancelled banner */}
      {atelier.status === 'cancelled' && (
        <div className="flex items-center gap-2.5 px-[22px] py-2.5 bg-status-risk-bg border-b border-teale-border text-[12.5px] text-status-risk font-medium">
          <Trash2 className="h-4 w-4" />
          Atelier annulé
          {atelier.countsAgainstQuota ? ' · décompté du quota' : ''}
          {atelier.cancelReason ? ` · ${atelier.cancelReason}` : ''}
        </div>
      )}

      {/* Body : propositions de dates si pending-date */}
      {atelier.status === 'pending-date' && (
        <div className="px-[22px] py-5">
          <div className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold mb-3">
            Dates proposées par {client?.nom ?? 'le client'}
          </div>
          <DateProposalList
            proposals={atelier.proposals}
            canValidate={isCsm}
            onValidate={handleValidate}
            onReject={handleReject}
          />
          {isCsm && atelier.proposals.some((p) => p.status === 'pending') && (
            <button
              type="button"
              onClick={() => setRequestDatesDialog(true)}
              className="mt-3 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-ink-soft hover:text-[#1A2433]"
            >
              <CalendarX className="h-3.5 w-3.5" />
              Aucune ne convient — demander d'autres dates
            </button>
          )}
          {!isCsm && atelier.proposals.length < 4 && (
            <button
              type="button"
              onClick={() => setProposalDialog(true)}
              className="mt-3 w-full px-3.5 py-3 border-[1.5px] border-dashed border-teale-border-strong rounded-xl text-[13px] font-medium text-ink-muted hover:border-[#1A2433] hover:text-[#1A2433] transition-colors"
            >
              + Proposer une date supplémentaire
            </button>
          )}
          {submitError && (
            <p className="mt-3 text-[12px] text-status-risk font-medium">{submitError}</p>
          )}
        </div>
      )}

      {/* LiveStorm panel si confirmé */}
      {atelier.status === 'date-confirmed' && <LivestormPanel atelier={atelier} />}

      {/* Communication (kit + PDF) — visible dès la date confirmée */}
      {(atelier.status === 'date-confirmed' || atelier.status === 'happening' || atelier.status === 'done') && (
        <AtelierCommunicationPanel atelier={atelier} viewMode={viewMode} />
      )}

      {/* Feedback post-atelier */}
      {atelier.status === 'done' && (
        <AtelierFeedbackPanel atelier={atelier} viewMode={viewMode} />
      )}

      {/* Fil de discussion */}
      <AtelierThread
        comments={atelier.comments}
        currentAuthor={{ ...currentAuthor, type: viewMode }}
        onSend={atelier.status === 'cancelled' || atelier.status === 'done' ? undefined : handleSendComment}
      />

      {/* Footer actions */}
      {(atelier.status === 'pending-date' || atelier.status === 'date-confirmed') && (
        <div className="flex justify-between items-center px-[22px] py-3.5 border-t border-teale-border bg-cream gap-2 flex-wrap">
          {atelier.status === 'date-confirmed' && atelier.confirmedDate ? (
            <button
              type="button"
              onClick={() => setCancelDialog(true)}
              className="teale-btn"
              style={{ color: 'var(--status-risk)', borderColor: 'var(--status-risk)' }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Annuler l'atelier
            </button>
          ) : (
            <span />
          )}
          {atelier.status === 'pending-date' && !isCsm && (
            <button
              type="button"
              onClick={() => setProposalDialog(true)}
              className="teale-btn teale-btn-primary"
            >
              <Plus className="h-3.5 w-3.5" />
              Proposer une date
            </button>
          )}
          {atelier.status === 'pending-date' && isCsm && (
            <span className="text-[12px] text-ink-muted">
              En attente que le client propose ou ajuste les dates.
            </span>
          )}
          {atelier.status === 'date-confirmed' && isCsm && (
            <button
              type="button"
              onClick={() => markAsDone(atelier.id)}
              className="teale-btn teale-btn-primary"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Marquer comme terminé
            </button>
          )}
        </div>
      )}

      {/* Modales */}
      <AddDateProposalDialog
        open={proposalDialog}
        onClose={() => setProposalDialog(false)}
        onSubmit={handleAddProposal}
      />
      <CancelAtelierModal
        open={cancelDialog}
        atelier={atelier}
        onClose={() => setCancelDialog(false)}
        onConfirm={handleCancel}
      />
      <RequestNewDatesDialog
        open={requestDatesDialog}
        onClose={() => setRequestDatesDialog(false)}
        onConfirm={handleRequestNewDates}
      />
    </article>
  )
}

function recentReminderLabel(iso: string): string | null {
  try {
    const ago = formatDistanceToNow(parseISO(iso), { locale: fr, addSuffix: true })
    return `Rappel automatique envoyé ${ago} · prochain rappel dans 7 jours sans réponse`
  } catch {
    return null
  }
}
