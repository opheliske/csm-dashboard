import { useState } from 'react'
import { formatDistanceToNow, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { cn } from '../../lib/utils'
import type { AtelierComment, AtelierAuthorType } from '../../types'

// =============================================================================
// AtelierThread — fil de discussion CSM ↔ client
// =============================================================================

interface AtelierThreadProps {
  comments: AtelierComment[]
  currentAuthor: { id: string; name: string; type: AtelierAuthorType }
  onSend?: (message: string) => void
}

export function AtelierThread({ comments, currentAuthor, onSend }: AtelierThreadProps) {
  const [message, setMessage] = useState('')

  function handleSend() {
    const trimmed = message.trim()
    if (!trimmed || !onSend) return
    onSend(trimmed)
    setMessage('')
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-t border-teale-border px-[22px] py-4">
      <div className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold mb-3">
        Fil de discussion · {comments.length} message{comments.length > 1 ? 's' : ''}
      </div>

      {comments.length === 0 && (
        <p className="text-[12.5px] text-ink-muted italic mb-3">
          Aucun message. Le premier mot va caler les détails 👇
        </p>
      )}

      <div className="space-y-1">
        {comments.map((c) => (
          <ThreadMessage key={c.id} comment={c} />
        ))}
      </div>

      {onSend && (
        <div className="mt-3">
          <textarea
            className="w-full px-3.5 py-2.5 bg-cream border border-teale-border rounded-xl text-[13px] resize-none focus:outline-none focus:ring-2 focus:ring-[rgba(26,36,51,0.18)] font-sans"
            placeholder={`Écrire un message en tant que ${currentAuthor.name}…`}
            rows={2}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-[11px] text-ink-muted">
              Envoyer avec <kbd className="px-1 py-0.5 rounded text-[10px] bg-cream border border-teale-border-strong font-mono">⌘ + Entrée</kbd>
            </span>
            <button
              type="button"
              className="teale-cta"
              onClick={handleSend}
              disabled={!message.trim()}
              style={{ opacity: message.trim() ? 1 : 0.5 }}
            >
              Envoyer
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function ThreadMessage({ comment }: { comment: AtelierComment }) {
  const initials = comment.authorName
    .split(/\s+/)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2)
  const isCsm = comment.authorType === 'csm'
  let timeAgo = ''
  try {
    timeAgo = formatDistanceToNow(parseISO(comment.createdAt), { locale: fr, addSuffix: true })
  } catch {
    /* ignore */
  }

  return (
    <div className="grid grid-cols-[auto_1fr] gap-3 py-2.5 items-start">
      <div
        className={cn(
          'w-[30px] h-[30px] rounded-full grid place-items-center font-bold text-[11px] flex-shrink-0',
          isCsm ? 'bg-[#1A2433] text-white' : 'text-[#1A2433]'
        )}
        style={!isCsm ? { background: 'var(--teale-gradient-soft)' } : undefined}
      >
        {initials}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2 mb-0.5 flex-wrap">
          <span className="font-semibold text-[13px] text-[#1A2433]">
            {comment.authorName}
          </span>
          {isCsm && <span className="text-[10px] text-ink-muted">(CSM)</span>}
          <span className="text-[11px] text-ink-muted">{timeAgo}</span>
        </div>
        <div className="text-[13px] text-[#1A2433] leading-relaxed whitespace-pre-wrap">
          {comment.message}
        </div>
      </div>
    </div>
  )
}
