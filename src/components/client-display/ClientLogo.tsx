import type { Client } from '../../types'

// =============================================================================
// ClientLogo — image client si fournie, sinon initiales sur gradient soft
// =============================================================================

interface ClientLogoProps {
  client: Pick<Client, 'logo' | 'nom'>
  size?: number          // px (carré) — par défaut 56
  className?: string
}

export function computeInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2)
}

export function ClientLogo({ client, size = 56, className = '' }: ClientLogoProps) {
  const radius = Math.round(size * 0.25) // ~14px pour 56
  const fontSize = Math.round(size * 0.32)

  if (client.logo) {
    return (
      <img
        src={client.logo}
        alt={`Logo ${client.nom}`}
        className={`object-cover border border-teale-border flex-shrink-0 bg-white ${className}`}
        style={{ width: size, height: size, borderRadius: radius }}
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = 'none'
        }}
      />
    )
  }

  return (
    <div
      className={`grid place-items-center font-display font-semibold text-[#1A2433] flex-shrink-0 ${className}`}
      style={{
        width: size,
        height: size,
        borderRadius: radius,
        background: 'var(--teale-gradient-soft)',
        fontSize,
      }}
      aria-label={`Initiales ${client.nom}`}
    >
      {computeInitials(client.nom)}
    </div>
  )
}
