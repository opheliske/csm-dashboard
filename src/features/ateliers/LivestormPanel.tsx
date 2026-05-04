import { ExternalLink } from 'lucide-react'
import type { Atelier } from '../../types'

// =============================================================================
// LivestormPanel — bandeau d'inscription LiveStorm
// Affiché quand l'atelier a un livestormEventUrl (post-validation CSM).
// =============================================================================

interface LivestormPanelProps {
  atelier: Atelier
  expectedParticipants?: number
}

export function LivestormPanel({ atelier, expectedParticipants }: LivestormPanelProps) {
  if (!atelier.livestormEventUrl) return null

  const max = expectedParticipants ?? atelier.expectedParticipants
  return (
    <div
      className="border-t border-teale-border px-[22px] py-4"
      style={{ background: 'linear-gradient(135deg, rgba(255,127,0,0.04), transparent)' }}
    >
      <div className="flex items-center gap-3.5 flex-wrap">
        <div className="w-9 h-9 rounded-[10px] grid place-items-center text-white font-display font-bold text-base flex-shrink-0 bg-[#FF7F00]">
          L
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-[13.5px] text-[#1A2433] mb-0.5">
            Inscription LiveStorm activée
          </div>
          <div className="text-[12px] text-ink-muted">
            Lien d'inscription auto-envoyé · {atelier.livestormSubscribers} inscrit{atelier.livestormSubscribers > 1 ? 's' : ''}
            {max ? ` / ${max} max` : ''}
            {' · '}rappels J-3 et J-1 paramétrés
          </div>
        </div>
        <a
          href={atelier.livestormEventUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-1.5 rounded-full text-[12px] font-semibold text-white bg-[#FF7F00] hover:bg-[#E66F00] transition-colors inline-flex items-center gap-1.5"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          Voir l'événement
        </a>
      </div>
    </div>
  )
}
