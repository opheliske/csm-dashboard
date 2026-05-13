import { Search } from 'lucide-react'
import { Input } from '../../../../components/ui/input'
import { cn } from '../../../../lib/utils'
import { getSpeaker, speakerInitials } from '../../data/speakers'
import type { Workshop, WorkshopCategory, WorkshopCategoryId, WorkshopFormat } from '../../types'

// =============================================================================
// Catalogue côté client : controls + sections + cards.
// =============================================================================

// ─── Catalog controls (search + filters) ──────────────────────────────────

interface CatalogControlsProps {
  search: string
  onSearchChange: (v: string) => void
  format: WorkshopFormat | 'all'
  onFormatChange: (v: WorkshopFormat | 'all') => void
  selectedCats: WorkshopCategoryId[]
  onToggleCat: (id: WorkshopCategoryId) => void
  categories: WorkshopCategory[]
}

const FORMAT_FILTERS: { value: WorkshopFormat | 'all'; label: string }[] = [
  { value: 'all',        label: 'Tous formats' },
  { value: 'conference', label: 'Conférence' },
  { value: 'atelier',    label: 'Atelier' },
]

export function CatalogControls({
  search, onSearchChange, format, onFormatChange,
  selectedCats, onToggleCat, categories,
}: CatalogControlsProps) {
  return (
    <div className="space-y-3 mb-5">
      <div className="flex gap-3 flex-wrap items-center">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
          <Input
            className="pl-10 rounded-full bg-white border-teale-border h-[40px]"
            placeholder="Rechercher un atelier…"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {FORMAT_FILTERS.map(({ value, label }) => (
            <ChipButton
              key={value}
              active={format === value}
              onClick={() => onFormatChange(value)}
            >
              {label}
            </ChipButton>
          ))}
        </div>
      </div>

      <div className="flex gap-1.5 flex-wrap">
        {categories.map((c) => {
          const active = selectedCats.includes(c.id)
          return (
            <CategoryChip
              key={c.id}
              category={c}
              active={active}
              onClick={() => onToggleCat(c.id)}
            />
          )
        })}
        {selectedCats.length > 0 && (
          <button
            type="button"
            onClick={() => selectedCats.forEach(onToggleCat)}
            className="text-[12px] font-medium text-ink-soft hover:text-[#1A2433] px-2"
          >
            ✕ Réinitialiser
          </button>
        )}
      </div>
    </div>
  )
}

function ChipButton({
  active, onClick, children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'px-3.5 py-2 rounded-full border text-[12.5px] font-medium inline-flex items-center gap-1.5 transition-all',
        active
          ? 'bg-[#1A2433] text-white border-[#1A2433]'
          : 'bg-white text-ink-soft border-teale-border hover:border-teale-border-strong'
      )}
    >
      {children}
    </button>
  )
}

function CategoryChip({
  category, active, onClick,
}: {
  category: WorkshopCategory
  active: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all border',
        active ? 'text-white border-transparent' : 'bg-white text-ink-soft border-teale-border hover:border-teale-border-strong'
      )}
      style={active ? { background: category.color } : undefined}
    >
      <span aria-hidden>{category.icon}</span>
      {category.name}
    </button>
  )
}

// ─── Category section + card ─────────────────────────────────────────────

interface CatalogCategorySectionProps {
  category: WorkshopCategory
  workshops: Workshop[]
  onPick: (w: Workshop) => void
}

export function CatalogCategorySection({ category, workshops, onPick }: CatalogCategorySectionProps) {
  if (workshops.length === 0) return null
  return (
    <section className="mb-7">
      <div className="flex items-center gap-3 mb-3.5">
        <div
          className="w-9 h-9 rounded-[10px] grid place-items-center text-base flex-shrink-0"
          style={{ background: `${category.color}1F`, color: category.color }}
        >
          {category.icon}
        </div>
        <div className="flex-1 min-w-0">
          <p
            className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-muted"
            style={{ color: category.color }}
          >
            Catégorie {category.number}
          </p>
          <h3 className="font-display font-semibold text-[18px] tracking-[-0.005em] text-[#1A2433] leading-tight">
            {category.name}
          </h3>
          <p className="text-[12.5px] text-ink-muted mt-0.5 max-w-3xl">{category.description}</p>
        </div>
        <span className="text-[11px] font-bold text-ink-muted flex-shrink-0">
          {workshops.length} atelier{workshops.length > 1 ? 's' : ''}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
        {workshops.map((w) => (
          <CatalogWorkshopCard
            key={w.id}
            workshop={w}
            category={category}
            onPick={() => onPick(w)}
          />
        ))}
      </div>
    </section>
  )
}

function CatalogWorkshopCard({
  workshop, category, onPick,
}: {
  workshop: Workshop
  category: WorkshopCategory
  onPick: () => void
}) {
  const fmt = workshop.formats[0]
  const fmtLabel = fmt
    ? `${fmt.type === 'conference' ? 'Conférence' : 'Atelier'} · ${fmt.duration === 60 ? '1 h' : fmt.duration === 90 ? '1 h 30' : `${fmt.duration} min`}`
    : null
  const visibleSpeakers = workshop.speakers.slice(0, 3).map(getSpeaker).filter(Boolean)
  const remaining = Math.max(0, workshop.speakers.length - 3)

  return (
    <button
      type="button"
      onClick={onPick}
      className={cn(
        'group bg-white border border-teale-border rounded-[14px] p-4 flex flex-col gap-2 text-left h-full',
        'hover:shadow-teale hover:border-teale-border-strong transition-all'
      )}
    >
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
          style={{ background: `${category.color}1F`, color: category.color }}
        >
          {category.icon} {category.number}
        </span>
        {fmtLabel && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-cream text-ink-soft border border-teale-border">
            {fmtLabel}
          </span>
        )}
      </div>

      <h4 className="font-display font-semibold text-[16px] text-[#1A2433] leading-tight">
        {workshop.title}
      </h4>
      <p className="text-[12.5px] text-ink-soft line-clamp-3 flex-1">
        {workshop.shortDescription}
      </p>

      <div className="pt-2 border-t border-teale-border flex items-center justify-between">
        <div className="flex items-center -space-x-1.5">
          {visibleSpeakers.map((s) => s && (
            <span
              key={s.id}
              title={s.name}
              className="w-6 h-6 rounded-full bg-cream border-2 border-white grid place-items-center text-[9px] font-bold text-[#1A2433]"
            >
              {speakerInitials(s.name)}
            </span>
          ))}
          {remaining > 0 && (
            <span className="w-6 h-6 rounded-full bg-cream border-2 border-white grid place-items-center text-[9px] font-bold text-ink-soft">
              +{remaining}
            </span>
          )}
        </div>
        <span className="text-[11.5px] font-semibold text-[#1A2433] inline-flex items-center gap-1 group-hover:underline">
          Demander →
        </span>
      </div>
    </button>
  )
}
