import { cn } from '../../lib/utils'
import type { Client } from '../../types'

// =============================================================================
// FinancialBanner — 4 cellules (ARR / Licences / Tokens / Activation)
// Alerte ambre si tokens restants < 25 %.
// =============================================================================

interface FinancialBannerProps {
  client: Client
  /** 'compact' = padding réduit (sur ClientCard) / 'full' = sur fiche détail */
  variant?: 'compact' | 'full'
}

export function FinancialBanner({ client, variant = 'compact' }: FinancialBannerProps) {
  const arrK = client.arr != null ? Math.round(client.arr / 1000) : null
  const lic = client.licenses
  const licUsedPct = lic && lic.total > 0 ? Math.round((lic.used / lic.total) * 100) : null
  const tk = client.tokens
  const tkRemaining = tk ? tk.allocated - tk.consumed : null
  const tkPctRemaining = tk && tk.allocated > 0 ? (tk.allocated - tk.consumed) / tk.allocated : null
  const tkWarn = tkPctRemaining != null && tkPctRemaining < 0.25 && tk!.allocated > 0
  const activationCount =
    client.activationRate != null
      ? Math.round((client.activationRate / 100) * client.nbCollaborateurs)
      : null

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 bg-cream border-y border-teale-border">
      <FinCell
        label="ARR"
        value={arrK != null ? `${arrK} k€` : '—'}
        sub="contrat annuel"
        variant={variant}
      />
      <FinCell
        label="Licences"
        value={lic ? `${lic.used.toLocaleString('fr-FR')} / ${lic.total.toLocaleString('fr-FR')}` : '—'}
        sub={licUsedPct != null ? `${licUsedPct} % utilisées` : undefined}
        variant={variant}
      />
      <FinCell
        label={tk?.unit === 'tokens' ? 'Tokens' : 'Tokens (LT)'}
        value={
          tk && tk.allocated > 0
            ? `${tk.consumed.toLocaleString('fr-FR')} / ${tk.allocated.toLocaleString('fr-FR')}`
            : '—'
        }
        sub={
          tk && tk.allocated > 0
            ? tkWarn
              ? `${tkRemaining?.toLocaleString('fr-FR')} ${tk.unit} · à recharger`
              : `${Math.round(((tkRemaining ?? 0) / tk.allocated) * 100)} % restants`
            : 'aucun token contractuel'
        }
        valueClass={tkWarn ? 'text-status-notice' : undefined}
        variant={variant}
      />
      <FinCell
        label="Activation"
        value={client.activationRate != null ? `${client.activationRate} %` : '—'}
        sub={activationCount != null ? `${activationCount} collab. actifs` : undefined}
        variant={variant}
      />
    </div>
  )
}

function FinCell({ label, value, sub, valueClass, variant }: {
  label: string
  value: string
  sub?: string
  valueClass?: string
  variant: 'compact' | 'full'
}) {
  return (
    <div
      className={cn(
        'border-r border-teale-border last:border-r-0',
        variant === 'compact' ? 'px-[18px] py-3' : 'px-5 py-4'
      )}
    >
      <div className="text-[10px] uppercase tracking-[0.06em] text-ink-muted font-bold mb-1">
        {label}
      </div>
      <div
        className={cn(
          'font-display font-semibold leading-none tracking-[-0.01em] text-[#1A2433]',
          variant === 'compact' ? 'text-[20px]' : 'text-[24px]',
          valueClass
        )}
      >
        {value}
      </div>
      {sub && (
        <div className="text-[11px] text-ink-muted mt-1">{sub}</div>
      )}
    </div>
  )
}
