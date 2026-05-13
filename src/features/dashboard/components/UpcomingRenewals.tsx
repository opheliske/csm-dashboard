import { useMemo } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useClients } from '../../../hooks/useClients'
import {
  getUpcomingRenewals,
  calculateAtRiskARR,
  formatArrCompact,
  clientInitials,
  type RenewalBucket,
  type UpcomingRenewal,
} from '../utils/renewals'
import type { Client } from '../../../types'

// =============================================================================
// UpcomingRenewals — section dashboard, focus uniquement sur les contrats À VENIR.
// (les contrats échus sont volontairement exclus)
// =============================================================================

export function UpcomingRenewals() {
  const { clients } = useClients()
  const activeClients = useMemo(() => clients.filter((c) => !c.archivedAt), [clients])

  const renewals = useMemo(() => getUpcomingRenewals(activeClients), [activeClients])
  const atRiskArr = useMemo(() => calculateAtRiskARR(activeClients), [activeClients])

  const byBucket = useMemo(() => {
    const m: Record<RenewalBucket, UpcomingRenewal[]> = { imminent: [], soon: [], later: [] }
    for (const r of renewals) m[r.bucket].push(r)
    return m
  }, [renewals])

  const counts = {
    imminent: byBucket.imminent.length,
    soon:     byBucket.soon.length,
    later:    byBucket.later.length,
    next90:   byBucket.imminent.length + byBucket.soon.length,
  }

  const allEmpty = renewals.length === 0

  return (
    <section className="mb-8">
      {/* Title + voir tous les contrats */}
      <div className="flex items-baseline justify-between mb-4 flex-wrap gap-2">
        <h2 className="font-display font-semibold text-[18px] tracking-[-0.005em] text-[#1A2433]">
          Prochains renouvellements
        </h2>
        <Link
          to="/clients?tab=renewing"
          className="text-ink-soft text-[12.5px] font-medium hover:text-[#1A2433]"
        >
          Voir tous les contrats →
        </Link>
      </div>

      <div className="renewals-card">
        {/* Stats — 3 cellules */}
        <div className="renewals-stats">
          <div className="renew-stat warn">
            <div className="renew-stat-num">{counts.imminent}</div>
            <div className="renew-stat-label">à renouveler dans &lt; 30 j</div>
          </div>
          <div className="renew-stat success">
            <div className="renew-stat-num">{counts.next90}</div>
            <div className="renew-stat-label">dans les 90 prochains jours</div>
          </div>
          <div className="renew-stat">
            <div className="renew-stat-num">{formatArrCompact(atRiskArr)}</div>
            <div className="renew-stat-label">d'ARR à sécuriser</div>
          </div>
        </div>

        {/* Timeline */}
        <div className="renewals-timeline">
          {allEmpty ? (
            <div className="renewals-empty-global">
              <span className="emoji" aria-hidden>🌿</span>
              Aucun renouvellement prévu dans les prochains mois
            </div>
          ) : (
            <>
              {/* Zone labels */}
              <div className="zone-labels">
                <div className="zone-label imminent">À venir &lt; 30 j<span className="count">{counts.imminent}</span></div>
                <div className="zone-label soon">&lt; 90 j<span className="count">{counts.soon}</span></div>
                <div className="zone-label">+ 90 j<span className="count">{counts.later}</span></div>
              </div>

              {/* Track ribbon */}
              <div className="timeline-track">
                <div className="track-segment imminent" />
                <div className="track-segment soon" />
                <div className="track-segment later" />
                <div className="today-mark" aria-label="Aujourd'hui" />
              </div>

              {/* Pins */}
              <div className="renewals-pins">
                <PinsZone bucket="imminent" items={byBucket.imminent} />
                <PinsZone bucket="soon"     items={byBucket.soon} />
                <PinsZone bucket="later"    items={byBucket.later} />
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

// ─── Sous-composants ───────────────────────────────────────────────────────

function PinsZone({ bucket, items }: { bucket: RenewalBucket; items: UpcomingRenewal[] }) {
  if (items.length === 0) {
    return (
      <div className="pins-zone">
        <div className="pin-empty">
          <div className="pin-empty-emoji" aria-hidden>✨</div>
          <div>Rien en vue</div>
        </div>
      </div>
    )
  }
  return (
    <div className="pins-zone">
      {items.map((r) => (
        <RenewalPin key={r.client.id} renewal={r} bucket={bucket} />
      ))}
    </div>
  )
}

function RenewalPin({ renewal, bucket }: { renewal: UpcomingRenewal; bucket: RenewalBucket }) {
  const navigate = useNavigate()
  const { client, daysUntil } = renewal

  function openClient() {
    navigate(`/client/${client.id}`)
  }

  function openQbr(e: React.MouseEvent) {
    e.stopPropagation()
    navigate(`/client/${client.id}?action=qbr`)
  }

  return (
    <article
      className={`renewal-pin ${bucket}`}
      onClick={openClient}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') openClient() }}
    >
      <div className="pin-avatar-circle">{clientInitials(client.nom)}</div>
      <div className="pin-arr-big">{formatArrCompact(client.arr ?? 0)}</div>
      <div className="pin-client" title={client.nom}>{client.nom}</div>
      <div className="pin-badge">{daysLabel(daysUntil)}</div>
      <div className="pin-date-text">{formatContractDate(client)}</div>
      <button type="button" className="pin-cta" onClick={openQbr}>
        Préparer QBR →
      </button>
    </article>
  )
}

function daysLabel(daysUntil: number): string {
  if (daysUntil === 0) return "Aujourd'hui"
  if (daysUntil === 1) return 'Demain'
  return `Dans ${daysUntil} j`
}

function formatContractDate(client: Client): string {
  try {
    return format(parseISO(client.dateFinContrat), 'd MMM yyyy', { locale: fr })
  } catch {
    return client.dateFinContrat
  }
}
