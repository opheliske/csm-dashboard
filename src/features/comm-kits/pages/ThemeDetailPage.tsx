import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, BookOpen, Calendar } from 'lucide-react'
import { useAnnualThemes } from '../hooks/useAnnualThemes'
import { useCommKits } from '../hooks/useCommKits'
import { useCommKitsContext } from '../CommKitsContext'
import { KitCard } from '../components/KitCard'
import { MONTH_NAMES_FR } from '../types'

// =============================================================================
// ThemeDetailPage — détail d'un thème annuel.
// =============================================================================

export default function ThemeDetailPage() {
  const { themeSlug } = useParams<{ themeSlug: string }>()
  const { findBySlug } = useAnnualThemes()
  const { findById } = useCommKits()
  const { basePath, mode } = useCommKitsContext()

  const theme = themeSlug ? findBySlug(themeSlug) : undefined
  if (!theme) return <NotFound basePath={basePath} />

  const suggestedKits = theme.suggestedKitIds.map(findById).filter(Boolean) as ReturnType<typeof findById>[]

  return (
    <div className="animate-fade-in pb-10 space-y-6">
      <Link
        to={`${basePath}/animation-annuelle`}
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-soft hover:text-[#1A2433]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Retour au calendrier annuel
      </Link>

      {/* Hero teinté */}
      <section
        className="rounded-teale-lg p-6 md:p-8 relative overflow-hidden border border-teale-border"
        style={{ background: `linear-gradient(135deg, ${theme.color}33, ${theme.color}11)` }}
      >
        <div className="relative">
          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted mb-1">
            {MONTH_NAMES_FR[theme.month - 1]}
          </p>
          <h1 className="font-display font-semibold text-[28px] tracking-[-0.01em] text-[#1A2433] leading-tight flex items-center gap-3">
            <span aria-hidden className="text-3xl">{theme.emoji}</span>
            {theme.name}
          </h1>
          <p className="text-[14px] text-ink-soft mt-2 max-w-3xl">{theme.description}</p>
        </div>
      </section>

      {/* Pourquoi ce mois */}
      {theme.longDescription && (
        <section className="bg-white border border-teale-border rounded-teale p-5 md:p-6">
          <h2 className="font-display font-semibold text-[16px] text-[#1A2433] mb-2">Pourquoi ce mois ?</h2>
          <p className="text-[13.5px] text-ink-soft leading-relaxed">{theme.longDescription}</p>
        </section>
      )}

      {/* Kits suggérés */}
      <section>
        <h2 className="font-display font-semibold text-[18px] text-[#1A2433] mb-3">
          Kits suggérés
        </h2>
        {suggestedKits.length === 0 ? (
          <div className="bg-white border border-teale-border rounded-teale p-6 text-center text-ink-muted text-[13px]">
            Aucun kit lié pour l'instant.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {suggestedKits.map((k) => k && <KitCard key={k.id} kit={k} variant="full" />)}
          </div>
        )}
      </section>

      {/* Ateliers à proposer */}
      {theme.suggestedWorkshopIds && theme.suggestedWorkshopIds.length > 0 && (
        <section className="bg-white border border-teale-border rounded-teale p-5 md:p-6">
          <h2 className="font-display font-semibold text-[16px] text-[#1A2433] mb-3 flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Ateliers à proposer
          </h2>
          <div className="flex flex-col gap-2">
            {theme.suggestedWorkshopIds.map((wid) => (
              <Link
                key={wid}
                to={mode === 'csm' ? `/catalogue/ateliers/${wid}` : '#'}
                className="bg-cream border border-teale-border rounded-xl px-4 py-3 hover:border-teale-border-strong transition-colors flex items-center justify-between group"
              >
                <span className="text-[13.5px] font-semibold text-[#1A2433]">{wid}</span>
                <span className="text-[11.5px] text-ink-soft group-hover:text-[#1A2433]">
                  Voir l'atelier →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Plan de communication suggéré */}
      {theme.communicationPlan && theme.communicationPlan.length > 0 && (
        <section className="bg-white border border-teale-border rounded-teale p-5 md:p-6">
          <h2 className="font-display font-semibold text-[16px] text-[#1A2433] mb-3 flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            Plan de communication suggéré
          </h2>
          <ol className="space-y-3">
            {theme.communicationPlan.map((step) => (
              <li key={step.week} className="flex gap-3">
                <div
                  className="w-9 h-9 rounded-xl grid place-items-center flex-shrink-0 font-display font-semibold text-[12px]"
                  style={{ background: `${theme.color}1F`, color: theme.color }}
                >
                  S{step.week}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-[13.5px] text-[#1A2433]">{step.label}</p>
                  {step.kitIds && step.kitIds.length > 0 && (
                    <p className="text-[12px] text-ink-soft mt-0.5">
                      Kits : {step.kitIds.map((id) => findById(id)?.title ?? id).join(', ')}
                    </p>
                  )}
                  {step.workshopIds && step.workshopIds.length > 0 && (
                    <p className="text-[12px] text-ink-soft mt-0.5">
                      Atelier : {step.workshopIds.join(', ')}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </section>
      )}
    </div>
  )
}

function NotFound({ basePath }: { basePath: string }) {
  return (
    <div className="animate-fade-in py-16 text-center">
      <p className="font-display font-semibold text-xl text-[#1A2433]">Thème introuvable</p>
      <Link to={`${basePath}/animation-annuelle`} className="inline-flex items-center gap-1.5 text-sm text-[#1A2433] font-semibold mt-4 hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" />
        Retour au calendrier
      </Link>
    </div>
  )
}
