import { Link } from 'react-router-dom'
import { useAnnualThemes } from '../hooks/useAnnualThemes'
import { useCommKits } from '../hooks/useCommKits'
import { useCommKitsContext } from '../CommKitsContext'
import { MONTH_NAMES_FR, type AnnualTheme } from '../types'

interface AnnualCalendarGridProps {
  /** 'compact' = preview sur la home (plus petit), 'full' = page dédiée */
  variant?: 'compact' | 'full'
}

export function AnnualCalendarGrid({ variant = 'full' }: AnnualCalendarGridProps) {
  const { byMonthMap } = useAnnualThemes()
  const { findById } = useCommKits()
  const { basePath } = useCommKitsContext()
  const map = byMonthMap()
  const currentMonth = new Date().getMonth() + 1

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
      {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => {
        const themes = map.get(month) ?? []
        const isCurrent = month === currentMonth
        return (
          <MonthCell
            key={month}
            month={month}
            themes={themes}
            isCurrent={isCurrent}
            variant={variant}
            basePath={basePath}
            findKitTitle={(id) => findById(id)?.title ?? null}
          />
        )
      })}
    </div>
  )
}

function MonthCell({
  month, themes, isCurrent, variant, basePath, findKitTitle,
}: {
  month: number
  themes: AnnualTheme[]
  isCurrent: boolean
  variant: 'compact' | 'full'
  basePath: string
  findKitTitle: (id: string) => string | null
}) {
  return (
    <div
      className="bg-white border border-teale-border rounded-teale p-3.5 flex flex-col gap-2"
      style={isCurrent ? { borderColor: 'var(--teale-ink)' } : undefined}
    >
      <div className="flex items-baseline justify-between">
        <h3 className="font-display font-semibold text-[14px] text-[#1A2433] uppercase tracking-[0.04em]">
          {MONTH_NAMES_FR[month - 1]}
        </h3>
        {isCurrent && (
          <span className="text-[9px] font-bold uppercase tracking-wide bg-[#1A2433] text-white px-1.5 py-0.5 rounded-full">
            En cours
          </span>
        )}
      </div>

      {themes.length === 0 ? (
        <p className="text-[11.5px] text-ink-muted italic">Pas de thème prévu.</p>
      ) : (
        <div className="space-y-2">
          {themes.map((t) => (
            <Link
              key={t.id}
              to={`${basePath}/animation-annuelle/${t.slug}`}
              className="block group"
            >
              <div
                className="flex items-center gap-1.5 text-[12px] font-semibold leading-tight"
                style={{ color: t.color }}
              >
                <span aria-hidden>{t.emoji}</span>
                <span className="group-hover:underline">{t.name}</span>
              </div>
              {variant === 'full' && t.suggestedKitIds.length > 0 && (
                <ul className="mt-1 ml-5 space-y-0.5">
                  {t.suggestedKitIds.slice(0, 2).map((kid) => {
                    const title = findKitTitle(kid)
                    if (!title) return null
                    return (
                      <li key={kid} className="text-[11px] text-ink-soft truncate">
                        · {title}
                      </li>
                    )
                  })}
                </ul>
              )}
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
