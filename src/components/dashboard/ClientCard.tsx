import { Link } from 'react-router-dom'
import { cn } from '../../lib/utils'
import type { Client } from '../../types'
import {
  getCardStatus,
  getStatusPills,
  getMetaItems,
  getContextualCTA,
  getPastActions,
  getUpcomingActions,
  getUpsellDisplay,
  type ActionItem,
} from '../../lib/clientPresentation'
import { ClientLogo } from '../client-display/ClientLogo'
import { FinancialBanner } from '../client-display/FinancialBanner'
import { ProductsBanner } from '../client-display/ProductsBanner'
import { ContactsRow } from '../client-display/ContactsRow'

// =============================================================================
// ClientCard — carte enrichie d'un compte client (Phase 2)
// Zones empilées : header (logo + nom + pills + CTA)
//                  ↓ bandeau financier (4 cellules)
//                  ↓ bandeau produits (formule + modules)
//                  ↓ bandeau upsell (conditionnel)
//                  ↓ bloc contacts (3 cellules)
//                  ↓ timeline 2 colonnes
// =============================================================================

interface ClientCardProps {
  client: Client
}

export function ClientCard({ client }: ClientCardProps) {
  const status = getCardStatus(client)
  const pills = getStatusPills(client)
  const meta = getMetaItems(client)
  const cta = getContextualCTA(client)
  const pastActions = getPastActions(client)
  const upcomingActions = getUpcomingActions(client)
  const upsell = getUpsellDisplay(client)
  const contacts = (client.contacts ?? []).slice(0, 3)

  return (
    <article
      className={cn(
        'account-card bg-white border border-teale-border rounded-teale mb-3 overflow-hidden transition-all hover:shadow-teale hover:border-teale-border-strong',
        status
      )}
    >
      {/* ── Zone 1 : Header ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-[auto_1fr_auto] gap-3.5 items-center px-[18px] py-4">
        <ClientLogo client={client} size={56} />

        <div className="min-w-0">
          <div className="flex items-center gap-2.5 mb-0.5 flex-wrap">
            <Link
              to={`/client/${client.id}`}
              className="font-semibold text-[15.5px] tracking-[-0.005em] text-[#1A2433] hover:underline"
            >
              {client.nom}
            </Link>
            {pills.map((p, i) => (
              <span key={i} className={cn('status-pill', p.tone)}>
                <span className="dot" />
                {p.label}
              </span>
            ))}
          </div>
          <div className="text-xs text-ink-muted flex gap-2 items-center flex-wrap">
            {meta.map((m, i) => (
              <span key={i} className="flex items-center gap-2">
                {i > 0 && <span className="w-[3px] h-[3px] bg-ink-muted rounded-full opacity-50" />}
                <span>{m}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <Link to={`/client/${client.id}`} className="teale-cta">
            {cta.label}
          </Link>
          {cta.sub && (
            <span className={cn('text-[11px] font-medium', cta.subUrgent ? 'text-status-risk font-semibold' : 'text-ink-muted')}>
              {cta.sub}
            </span>
          )}
        </div>
      </div>

      {/* ── Zone 2 : Bandeau financier ──────────────────────────────────────── */}
      <FinancialBanner client={client} variant="compact" />

      {/* ── Zone 3 : Bandeau Produits ───────────────────────────────────────── */}
      <ProductsBanner client={client} />

      {/* ── Zone 4 : Bandeau Upsell (conditionnel) ──────────────────────────── */}
      {upsell && (
        <div
          className="flex items-center gap-3 px-[18px] py-3 border-b border-teale-border text-[13px]"
          style={{ background: 'linear-gradient(90deg, rgba(47,143,92,0.08), rgba(47,143,92,0.02))' }}
        >
          <div className="w-7 h-7 rounded-lg bg-status-run-bg text-status-run grid place-items-center text-sm flex-shrink-0">
            ↗
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[11px] uppercase tracking-[0.06em] text-status-run font-bold mb-0.5">
              {upsell.title}
            </div>
            <div className="text-[12.5px] text-ink-soft">{upsell.detail}</div>
            <div className="w-20 h-1 bg-status-run-bg/60 rounded-full overflow-hidden mt-1.5">
              <div
                className="h-full bg-status-run rounded-full transition-all"
                style={{ width: `${(upsell.stage / 4) * 100}%` }}
              />
            </div>
            <div className="text-[10.5px] text-status-run font-semibold mt-1">
              Étape {upsell.stage}/4 · {upsell.stageLabel}
            </div>
          </div>
          <div className="text-right">
            <div className="font-display text-[22px] font-semibold text-status-run leading-none tracking-[-0.02em]">
              +{upsell.amountKEur} k€
            </div>
            <div className="text-[10.5px] text-status-run font-semibold mt-0.5">
              {upsell.period}
            </div>
          </div>
        </div>
      )}

      {/* ── Zone 5 : Contacts (3 cellules) ──────────────────────────────────── */}
      <ContactsRow contacts={contacts} />

      {/* ── Zone 6 : Timeline ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2">
        <ActivityCol label="← 3 dernières actions" items={pastActions} variant="past" />
        <div className="md:border-l border-teale-border md:border-t-0 border-t">
          <ActivityCol label="Prochaines actions →" items={upcomingActions} variant="future" />
        </div>
      </div>
    </article>
  )
}

// =============================================================================
// Sous-composant local : colonne d'activité (timeline)
// =============================================================================

function ActivityCol({
  label,
  items,
  variant,
}: {
  label: string
  items: ActionItem[]
  variant: 'past' | 'future'
}) {
  return (
    <div className="px-[18px] py-3.5">
      <div className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold mb-2.5 flex items-center gap-1.5">
        {label}
      </div>
      {items.length === 0 ? (
        <div className="text-[12.5px] text-ink-muted italic">Aucune activité</div>
      ) : (
        items.map((item, i) => (
          <div key={i} className="grid grid-cols-[auto_1fr] gap-2.5 py-1 items-start text-[12.5px]">
            <div
              className={cn(
                'activity-bullet',
                variant === 'past' ? 'past' : item.priority === 'urgent' ? 'future-urgent' : item.priority === 'warn' ? 'future-warn' : 'future'
              )}
            />
            <div className="min-w-0">
              <div className="text-[#1A2433] font-medium leading-snug">{item.title}</div>
              <div className="text-[11.5px] text-ink-muted font-medium mt-0.5">{item.date}</div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}
