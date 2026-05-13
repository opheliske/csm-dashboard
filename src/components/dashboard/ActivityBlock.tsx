import { memo } from 'react'
import { formatDistanceToNow, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useActivity } from '../../hooks/useActivity'
import type { ActivityEvent, ActivityEventType } from '../../types'

// =============================================================================
// ActivityBlock — fil d'événements (10 derniers, lecture seule).
// =============================================================================

const TYPE_EMOJI: Record<ActivityEventType, string> = {
  'listing-uploaded':   '📋',
  'workshop-requested': '🧘',
  'kit-sent':           '📧',
  'note-added':         '📝',
  'qbr-completed':      '📊',
  'meeting-held':       '🤝',
}

export function ActivityBlock() {
  const { events } = useActivity()
  const items = events.slice(0, 10)

  return (
    <section>
      <header className="flex items-center justify-between mb-2">
        <h3 className="font-display font-semibold text-[16px] text-[#1A2433] flex items-center gap-2">
          <span aria-hidden>⚡</span>
          Activité récente
        </h3>
      </header>

      {items.length === 0 ? (
        <p className="text-[12.5px] text-ink-muted italic">Aucune activité récente.</p>
      ) : (
        <div>
          {items.map((ev) => (
            <ActivityItem key={ev.id} event={ev} />
          ))}
        </div>
      )}
    </section>
  )
}

const ActivityItem = memo(function ActivityItem({ event }: { event: ActivityEvent }) {
  return (
    <div className="activity-item">
      <div className="feed-bullet" aria-hidden>{TYPE_EMOJI[event.type]}</div>
      <div className="min-w-0">
        <div
          className="activity-text"
          dangerouslySetInnerHTML={{ __html: event.description }}
        />
        <div className="activity-time">
          {event.clientName && <span>{event.clientName} · </span>}
          {formatRelative(event.createdAt)}
        </div>
      </div>
    </div>
  )
})

function formatRelative(iso: string): string {
  try {
    return formatDistanceToNow(parseISO(iso), { locale: fr, addSuffix: true })
  } catch {
    return ''
  }
}
