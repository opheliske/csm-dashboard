import { useEffect, useMemo, useRef, useState } from 'react'
import { Send, MessageCircle } from 'lucide-react'
import { format, isSameDay, parseISO, isToday, isYesterday } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useClientChat } from './useClientChat'
import { useCsmProfile } from '../../hooks/useCsmProfile'
import { Textarea } from '../../components/ui/textarea'
import { cn } from '../../lib/utils'
import type { ChatAuthorType, ChatMessage } from './types'
import type { Client } from '../../types'

interface ClientChatPanelProps {
  client: Client
  viewMode: ChatAuthorType
  /** Hauteur max de la zone messages (string CSS, ex "60vh"). */
  maxHeight?: string
}

// =============================================================================
// ClientChatPanel — vue unique réutilisée côté CSM (fiche client) et côté
// portail (page Messages). L'apparence des bulles s'adapte automatiquement à
// `viewMode` : les messages "moi" sont à droite (couleur ink), les autres à
// gauche (couleur cream).
// =============================================================================

export function ClientChatPanel({ client, viewMode, maxHeight = '60vh' }: ClientChatPanelProps) {
  const { messages, send, markAllReadBy } = useClientChat(client.id)
  const { profile: csmProfile } = useCsmProfile()
  const [draft, setDraft] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  // Auteur courant
  const currentAuthor = useMemo(() => {
    if (viewMode === 'csm') {
      return { id: 'csm-1', name: csmProfile.fullName }
    }
    const primary = client.contacts?.find((c) => c.isPrimary) ?? client.contacts?.[0]
    return primary
      ? { id: primary.id, name: primary.name }
      : { id: 'client-default', name: client.nom }
  }, [viewMode, csmProfile.fullName, client])

  // Marquer comme lus à l'ouverture
  useEffect(() => {
    markAllReadBy(viewMode)
  }, [markAllReadBy, viewMode, messages.length])

  // Scroll auto vers le bas à l'arrivée d'un nouveau message
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages.length])

  // Groupes par jour
  const groups = useMemo(() => groupByDay(messages), [messages])

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!draft.trim()) return
    send({
      authorType: viewMode,
      authorId: currentAuthor.id,
      authorName: currentAuthor.name,
      content: draft,
    })
    setDraft('')
    inputRef.current?.focus()
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSubmit(e as unknown as React.FormEvent)
    }
  }

  const otherSideLabel = viewMode === 'csm' ? client.nom : `${csmProfile.fullName} · CSM Teale`

  return (
    <div className="bg-white border border-teale-border rounded-teale overflow-hidden flex flex-col">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-teale-border bg-cream/50 flex items-center gap-2.5">
        <div
          className="w-9 h-9 rounded-full grid place-items-center text-white text-[12px] font-bold flex-shrink-0"
          style={{ background: 'var(--teale-gradient)' }}
        >
          <MessageCircle className="h-4 w-4" />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-[13.5px] text-[#1A2433] truncate">{otherSideLabel}</p>
          <p className="text-[11.5px] text-ink-muted">Conversation directe · réponses en moins de 24 h</p>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-5 py-4 space-y-3"
        style={{ maxHeight }}
      >
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-ink-muted py-8">
            <MessageCircle className="h-8 w-8 mb-2 opacity-40" />
            <p className="font-display font-semibold text-base text-[#1A2433]">Pas encore de message</p>
            <p className="text-[12.5px] mt-1">
              {viewMode === 'csm'
                ? "Démarrez la conversation avec votre client."
                : "Démarrez la conversation avec votre CSM."}
            </p>
          </div>
        ) : (
          groups.map(({ key, label, items }) => (
            <div key={key} className="space-y-2">
              <DaySeparator label={label} />
              {items.map((m) => (
                <Bubble key={m.id} message={m} mine={m.authorType === viewMode} />
              ))}
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="border-t border-teale-border p-3 flex items-end gap-2 bg-white">
        <Textarea
          ref={inputRef}
          rows={1}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Écrire un message…  (Entrée pour envoyer · Maj+Entrée pour aller à la ligne)"
          className="resize-none rounded-xl text-[13px] min-h-[44px] max-h-32"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          className="btn-primary !px-3.5 !py-2.5 self-stretch flex-shrink-0"
          aria-label="Envoyer le message"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  )
}

// ─── Sous-composants ──────────────────────────────────────────────────────

function Bubble({ message, mine }: { message: ChatMessage; mine: boolean }) {
  const time = (() => {
    try { return format(parseISO(message.createdAt), 'HH:mm', { locale: fr }) } catch { return '' }
  })()

  return (
    <div className={cn('flex flex-col', mine ? 'items-end' : 'items-start')}>
      <div className={cn(
        'max-w-[75%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed whitespace-pre-wrap break-words',
        mine
          ? 'bg-[#1A2433] text-white rounded-br-sm'
          : 'bg-cream text-[#1A2433] rounded-bl-sm border border-teale-border'
      )}>
        {!mine && (
          <p className="text-[10.5px] font-bold uppercase tracking-wide text-ink-muted mb-1">
            {message.authorName}
          </p>
        )}
        {message.content}
      </div>
      <span className="text-[10.5px] text-ink-muted mt-1 px-1">{time}</span>
    </div>
  )
}

function DaySeparator({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-2 my-3">
      <div className="flex-1 h-px bg-teale-border" />
      <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-muted">
        {label}
      </span>
      <div className="flex-1 h-px bg-teale-border" />
    </div>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────

function dayLabel(d: Date): string {
  if (isToday(d)) return "Aujourd'hui"
  if (isYesterday(d)) return 'Hier'
  return format(d, 'EEEE d MMMM', { locale: fr })
}

interface DayGroup {
  key: string
  label: string
  items: ChatMessage[]
}

function groupByDay(messages: ChatMessage[]): DayGroup[] {
  const out: DayGroup[] = []
  for (const m of messages) {
    let d: Date
    try { d = parseISO(m.createdAt) } catch { continue }
    const last = out[out.length - 1]
    if (last && isSameDay(parseISO(last.items[0].createdAt), d)) {
      last.items.push(m)
    } else {
      out.push({ key: d.toDateString(), label: dayLabel(d), items: [m] })
    }
  }
  return out
}
