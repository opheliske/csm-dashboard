import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { Star, Users, Pencil } from 'lucide-react'
import { useAteliers } from '../../hooks/useAteliers'
import { Input } from '../../components/ui/input'
import { Textarea } from '../../components/ui/textarea'
import { cn } from '../../lib/utils'
import type { Atelier, AtelierAuthorType } from '../../types'

interface AtelierFeedbackPanelProps {
  atelier: Atelier
  viewMode: AtelierAuthorType
}

export function AtelierFeedbackPanel({ atelier, viewMode }: AtelierFeedbackPanelProps) {
  const isCsm = viewMode === 'csm'
  const { submitFeedback } = useAteliers()
  const hasFeedback = atelier.feedbackSubmittedAt != null

  const [editing, setEditing] = useState(!hasFeedback && !isCsm)
  const [participantsDraft, setParticipantsDraft] = useState<string>(
    atelier.actualParticipants?.toString() ?? ''
  )
  const [feedbackDraft, setFeedbackDraft] = useState<string>(atelier.feedback ?? '')
  const [ratingDraft, setRatingDraft] = useState<number>(atelier.rating ?? 0)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const n = Number(participantsDraft)
    if (!Number.isFinite(n) || n < 0) return
    submitFeedback(atelier.id, {
      actualParticipants: n,
      feedback: feedbackDraft.trim(),
      rating: ratingDraft > 0 ? ratingDraft : undefined,
    })
    setEditing(false)
  }

  // ─── Côté CSM : lecture seule ─────────────────────────────────────────
  if (isCsm) {
    return (
      <div className="border-t border-teale-border px-[22px] py-4 bg-cream/40">
        <SectionTitle />
        {hasFeedback ? (
          <div className="mt-3 space-y-3">
            <div className="flex items-center gap-4 flex-wrap">
              <ParticipantsBadge actual={atelier.actualParticipants} expected={atelier.expectedParticipants} />
              {atelier.rating != null && atelier.rating > 0 && (
                <RatingStars value={atelier.rating} readonly />
              )}
              {atelier.feedbackSubmittedAt && (
                <span className="text-[11.5px] text-ink-muted">
                  Soumis le {safeFormat(atelier.feedbackSubmittedAt)}
                </span>
              )}
            </div>
            {atelier.feedback && (
              <blockquote className="bg-white border border-teale-border rounded-xl p-3.5 text-[13px] text-ink-soft leading-relaxed whitespace-pre-wrap">
                <Star className="h-4 w-4 text-status-notice inline-block mr-1.5 -mt-0.5" />
                {atelier.feedback}
              </blockquote>
            )}
          </div>
        ) : (
          <p className="text-[12.5px] text-ink-muted mt-1">
            En attente du retour du client (nombre de participants + note + feedback).
          </p>
        )}
      </div>
    )
  }

  // ─── Côté client : récap modifiable ──────────────────────────────────
  if (!editing && hasFeedback) {
    return (
      <div className="border-t border-teale-border px-[22px] py-4 bg-cream/40">
        <div className="flex items-start justify-between gap-3 flex-wrap mb-2">
          <SectionTitle />
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="text-[12px] font-semibold text-ink-soft hover:text-[#1A2433] inline-flex items-center gap-1"
          >
            <Pencil className="h-3.5 w-3.5" />
            Modifier
          </button>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <ParticipantsBadge actual={atelier.actualParticipants} expected={atelier.expectedParticipants} />
          {atelier.rating != null && atelier.rating > 0 && (
            <RatingStars value={atelier.rating} readonly />
          )}
        </div>
        {atelier.feedback && (
          <blockquote className="mt-3 bg-white border border-teale-border rounded-xl p-3.5 text-[13px] text-ink-soft leading-relaxed whitespace-pre-wrap">
            <Star className="h-4 w-4 text-status-notice inline-block mr-1.5 -mt-0.5" />
            {atelier.feedback}
          </blockquote>
        )}
      </div>
    )
  }

  // ─── Côté client : formulaire ────────────────────────────────────────
  return (
    <form
      onSubmit={handleSubmit}
      className="border-t border-teale-border px-[22px] py-5 bg-cream/40 space-y-3"
    >
      <SectionTitle />
      <p className="text-[12.5px] text-ink-soft">
        Partagez votre retour, votre note et le nombre de participants présents — votre CSM y aura accès.
      </p>

      <div>
        <label className="text-[11px] font-bold text-ink-muted uppercase tracking-wide">
          Note
        </label>
        <div className="mt-1.5">
          <RatingStars value={ratingDraft} onChange={setRatingDraft} />
        </div>
      </div>

      <div>
        <label className="text-[11px] font-bold text-ink-muted uppercase tracking-wide flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5" />
          Participants présents
        </label>
        <Input
          className="mt-1 rounded-xl bg-white max-w-[160px]"
          type="number"
          min={0}
          required
          value={participantsDraft}
          onChange={(e) => setParticipantsDraft(e.target.value)}
        />
      </div>
      <div>
        <label className="text-[11px] font-bold text-ink-muted uppercase tracking-wide">
          Feedback
        </label>
        <Textarea
          className="mt-1 rounded-xl bg-white"
          rows={4}
          placeholder="Comment s'est passé l'atelier ? Réactions des participants, points forts, axes d'amélioration..."
          value={feedbackDraft}
          onChange={(e) => setFeedbackDraft(e.target.value)}
        />
      </div>
      <div className="flex items-center gap-2">
        <button type="submit" className="btn-primary">
          {hasFeedback ? 'Enregistrer' : 'Envoyer mon retour'}
        </button>
        {hasFeedback && (
          <button type="button" className="btn-secondary" onClick={() => setEditing(false)}>
            Annuler
          </button>
        )}
      </div>
    </form>
  )
}

// ─── Sous-composants ──────────────────────────────────────────────────────

export function RatingStars({
  value, onChange, readonly,
}: {
  value: number
  onChange?: (next: number) => void
  readonly?: boolean
}) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => {
        const active = n <= value
        const Btn = readonly ? 'span' : 'button'
        return (
          <Btn
            key={n}
            {...(readonly ? {} : { type: 'button' as const, onClick: () => onChange?.(n) })}
            aria-label={readonly ? `${value} / 5` : `Noter ${n} étoile${n > 1 ? 's' : ''}`}
            className={cn(
              'inline-flex items-center justify-center',
              !readonly && 'cursor-pointer hover:scale-110 transition-transform p-0.5'
            )}
          >
            <Star
              className={cn(
                'h-4 w-4',
                active ? 'fill-status-notice text-status-notice' : 'text-ink-muted'
              )}
            />
          </Btn>
        )
      })}
      {value > 0 && (
        <span className="ml-1.5 text-[12px] font-semibold text-ink-soft">
          {value.toFixed(1).replace('.0', '')} / 5
        </span>
      )}
    </div>
  )
}

function SectionTitle() {
  return (
    <div className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold">
      Feedback & participation
    </div>
  )
}

function ParticipantsBadge({ actual, expected }: { actual?: number; expected?: number }) {
  if (actual == null) return null
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-status-info-bg text-status-info text-[12.5px] font-semibold">
      <Users className="h-3.5 w-3.5" />
      {actual} participant{actual > 1 ? 's' : ''} présent{actual > 1 ? 's' : ''}
      {expected ? ` / ${expected} attendu${expected > 1 ? 's' : ''}` : ''}
    </span>
  )
}

function safeFormat(iso: string): string {
  try {
    return format(parseISO(iso), 'd MMMM yyyy', { locale: fr })
  } catch {
    return '—'
  }
}
