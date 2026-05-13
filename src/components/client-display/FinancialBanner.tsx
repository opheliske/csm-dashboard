import { differenceInDays, format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { cn } from '../../lib/utils'
import { useClients } from '../../hooks/useClients'
import { useAppToast } from '../layout/Layout'
import { InlineEditNumber, InlineEditDate } from '../ui/InlineEdit'
import { formatArrCompact } from '../../features/dashboard/utils/renewals'
import type { Client } from '../../types'

// =============================================================================
// FinancialBanner — 4 cellules : ARR / Licences / Tokens / Renouvellement
// ARR et Renouvellement sont éditables inline. Alerte ambre si tokens < 25 %.
// =============================================================================

interface FinancialBannerProps {
  client: Client
  /** 'compact' = padding réduit (sur ClientCard) / 'full' = sur fiche détail */
  variant?: 'compact' | 'full'
}

export function FinancialBanner({ client, variant = 'compact' }: FinancialBannerProps) {
  const { updateClient } = useClients()
  const { addToast } = useAppToast()

  const lic = client.licenses
  const licUsedPct = lic && lic.total > 0 ? Math.round((lic.used / lic.total) * 100) : null
  const tk = client.tokens
  const tkRemaining = tk ? tk.allocated - tk.consumed : null
  const tkPctRemaining = tk && tk.allocated > 0 ? (tk.allocated - tk.consumed) / tk.allocated : null
  const tkWarn = tkPctRemaining != null && tkPctRemaining < 0.25 && tk!.allocated > 0

  function setArr(next: number | null) {
    updateClient(client.id, { arr: next ?? undefined })
    addToast('ARR mis à jour')
  }

  function setEndDate(next: string) {
    updateClient(client.id, { dateFinContrat: next })
    addToast('Date de renouvellement mise à jour')
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-cream border-y border-teale-border">
      <FinCell label="ARR" sub="contrat annuel" variant={variant}>
        <InlineEditNumber
          value={client.arr ?? null}
          onChange={setArr}
          format={formatArrCompact}
          parse={parseArrInput}
          ariaLabel="Modifier l'ARR"
          displayClass={cn(
            'font-display font-semibold leading-none tracking-[-0.01em] text-[#1A2433] inline-block',
            variant === 'compact' ? 'text-[20px]' : 'text-[24px]'
          )}
        />
      </FinCell>

      <FinCell
        label="Licences"
        sub={licUsedPct != null ? `${licUsedPct} % utilisées` : undefined}
        variant={variant}
      >
        <span
          className={cn(
            'font-display font-semibold leading-none tracking-[-0.01em] text-[#1A2433]',
            variant === 'compact' ? 'text-[20px]' : 'text-[24px]'
          )}
        >
          {lic ? `${lic.used.toLocaleString('fr-FR')} / ${lic.total.toLocaleString('fr-FR')}` : '—'}
        </span>
      </FinCell>

      <FinCell
        label={tk?.unit === 'tokens' ? 'Tokens' : 'Tokens (LT)'}
        sub={
          tk && tk.allocated > 0
            ? tkWarn
              ? `${tkRemaining?.toLocaleString('fr-FR')} ${tk.unit} · à recharger`
              : `${Math.round(((tkRemaining ?? 0) / tk.allocated) * 100)} % restants`
            : 'aucun token contractuel'
        }
        variant={variant}
      >
        <span
          className={cn(
            'font-display font-semibold leading-none tracking-[-0.01em]',
            variant === 'compact' ? 'text-[20px]' : 'text-[24px]',
            tkWarn ? 'text-status-notice' : 'text-[#1A2433]'
          )}
        >
          {tk && tk.allocated > 0
            ? `${tk.consumed.toLocaleString('fr-FR')} / ${tk.allocated.toLocaleString('fr-FR')}`
            : '—'}
        </span>
      </FinCell>

      <FinCell label="Renouvellement" sub={renewalSubLabel(client.dateFinContrat)} variant={variant}>
        <InlineEditDate
          value={client.dateFinContrat}
          onChange={setEndDate}
          ariaLabel="Modifier la date de renouvellement"
          displayClass={cn(
            'font-display font-semibold leading-none tracking-[-0.01em] text-[#1A2433] inline-block',
            variant === 'compact' ? 'text-[20px]' : 'text-[24px]'
          )}
          renderDisplay={() => formatRenewalDate(client.dateFinContrat)}
        />
      </FinCell>
    </div>
  )
}

function FinCell({ label, sub, children, variant }: {
  label: string
  sub?: string
  children: React.ReactNode
  variant: 'compact' | 'full'
}) {
  return (
    <div
      className={cn(
        'border-r border-b border-teale-border last:border-r-0 lg:border-b-0',
        variant === 'compact' ? 'px-[18px] py-3' : 'px-5 py-4'
      )}
    >
      <div className="text-[10px] uppercase tracking-[0.06em] text-ink-muted font-bold mb-1">
        {label}
      </div>
      {children}
      {sub && <div className="text-[11px] text-ink-muted mt-1">{sub}</div>}
    </div>
  )
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Parse "1.5 M€" / "350 k€" / "1500000" / "1 500 000". Tolerant. */
function parseArrInput(raw: string): number | null {
  const s = raw.trim().replace(/\s+/g, '').replace(',', '.').replace('€', '').toLowerCase()
  if (!s) return null
  const m = s.match(/^(\d+(?:\.\d+)?)(m|k)?$/)
  if (!m) return null
  const n = parseFloat(m[1])
  if (!Number.isFinite(n)) return null
  if (m[2] === 'm') return Math.round(n * 1_000_000)
  if (m[2] === 'k') return Math.round(n * 1_000)
  return Math.round(n)
}

function formatRenewalDate(iso: string): string {
  try {
    return format(parseISO(iso), 'd MMM yyyy', { locale: fr })
  } catch {
    return '—'
  }
}

function renewalSubLabel(iso: string): string | undefined {
  try {
    const days = differenceInDays(parseISO(iso), new Date())
    if (days === 0) return "aujourd'hui"
    if (days > 0) return `dans ${days} j`
    return `échu il y a ${Math.abs(days)} j`
  } catch {
    return undefined
  }
}
