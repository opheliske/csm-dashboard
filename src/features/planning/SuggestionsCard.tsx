import type { QuarterId } from '../../types'
import { ACTION_TYPE_ICON, getSuggestionsForTheme, type SuggestedAction } from './planningUtils'

interface SuggestionsCardProps {
  themeName: string
  quarterId: QuarterId
  year: number
  onAdd: (suggestion: SuggestedAction) => void
}

export function SuggestionsCard({ themeName, quarterId, year, onAdd }: SuggestionsCardProps) {
  const suggestions = getSuggestionsForTheme(themeName, year, quarterId)

  return (
    <section className="bg-[#1A2433] text-white rounded-[18px] px-7 py-6 relative overflow-hidden mt-6">
      <div
        className="absolute -top-16 -right-16 w-56 h-56 rounded-full opacity-40 blur-[40px] pointer-events-none"
        style={{ background: 'var(--teale-gradient)' }}
      />

      <div className="relative">
        <div className="text-[10px] uppercase tracking-[0.1em] font-bold text-white/60 mb-1.5">
          Suggestions Teale
        </div>
        <div className="font-display text-[22px] font-semibold tracking-[-0.01em] mb-1.5">
          Pour bien démarrer le {quarterId} « {themeName} »
        </div>
        <p className="text-[13px] text-white/80 mb-[18px] max-w-[600px]">
          Voici 3 actions recommandées pour lancer la thématique sur ce trimestre, basées sur
          les meilleurs résultats observés chez d'autres clients.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
          {suggestions.map((sugg, i) => (
            <div key={i} className="bg-white/[0.08] backdrop-blur-sm rounded-xl p-3.5">
              <div className="font-semibold text-[13px] mb-1">
                {ACTION_TYPE_ICON[sugg.type]} {sugg.name}
              </div>
              <div className="text-[11.5px] text-white/65 mb-2.5">
                {sugg.description}
              </div>
              <button
                type="button"
                onClick={() => onAdd(sugg)}
                className="px-2.5 py-1 bg-white text-[#1A2433] rounded-full text-[11px] font-bold hover:bg-white/90 transition-colors"
              >
                + Ajouter au plan
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
