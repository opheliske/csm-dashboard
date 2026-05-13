import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Users, Clock, Sparkles, GraduationCap } from 'lucide-react'
import { useWorkshops } from '../hooks/useWorkshops'
import { getSpeaker, speakerInitials } from '../data/speakers'
import { cn } from '../../../lib/utils'
import { Input } from '../../../components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../../components/ui/select'
import type { Workshop, WorkshopCategory, WorkshopCategoryId, WorkshopFormat } from '../types'

// =============================================================================
// WorkshopsCatalogPage — catalogue 2025 (20 ateliers, 5 catégories).
// =============================================================================

const ALL = 'all' as const

export default function WorkshopsCatalogPage() {
  const { workshops, categories, filter } = useWorkshops()
  const [selectedCats, setSelectedCats] = useState<WorkshopCategoryId[]>([])
  const [format, setFormat] = useState<WorkshopFormat | 'all'>(ALL)
  const [duration, setDuration] = useState<number | 'all'>(ALL)
  const [search, setSearch] = useState('')

  const filtered = useMemo(
    () => filter({
      categories: selectedCats.length > 0 ? selectedCats : undefined,
      format, duration, search,
    }),
    [filter, selectedCats, format, duration, search]
  )

  const byCategory = useMemo(() => {
    const m = new Map<WorkshopCategoryId, Workshop[]>()
    for (const w of filtered) {
      const arr = m.get(w.categoryId) ?? []
      arr.push(w)
      m.set(w.categoryId, arr)
    }
    return m
  }, [filtered])

  function toggleCat(id: WorkshopCategoryId) {
    setSelectedCats((prev) => prev.includes(id) ? prev.filter((c) => c !== id) : [...prev, id])
  }

  return (
    <div className="animate-fade-in pb-10 space-y-8">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section
        className="rounded-teale-lg p-6 md:p-8 relative overflow-hidden bg-white border border-teale-border"
      >
        <div
          className="absolute -top-12 -right-12 w-56 h-56 rounded-full opacity-30 blur-3xl pointer-events-none"
          style={{ background: 'var(--teale-gradient)' }}
        />
        <div className="relative">
          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted mb-1">
            Catalogue Teale 2025
          </p>
          <h1 className="font-display font-semibold text-[28px] tracking-[-0.01em] text-[#1A2433] leading-tight">
            Catalogue d'interventions collectives
          </h1>
          <p className="text-[13.5px] text-ink-soft mt-2 max-w-3xl">
            20 ateliers et conférences répartis en 5 catégories pour sensibiliser, outiller et
            accompagner vos collaborateurs sur la santé mentale.
          </p>
          <div className="mt-4 flex gap-4 text-xs text-ink-muted flex-wrap">
            <span><strong className="text-[#1A2433]">{workshops.length}</strong> ateliers</span>
            <span>·</span>
            <span><strong className="text-[#1A2433]">{categories.length}</strong> catégories</span>
            <span>·</span>
            <span><strong className="text-[#1A2433]">2</strong> formats (conférence / atelier)</span>
          </div>
        </div>
      </section>

      {/* ── Filtres ──────────────────────────────────────────────────────── */}
      <section className="space-y-3">
        <div className="flex gap-3 flex-wrap items-center">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <Input
              className="pl-9 rounded-full bg-white border-teale-border"
              placeholder="Rechercher un atelier…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={format} onValueChange={(v) => setFormat(v as WorkshopFormat | 'all')}>
            <SelectTrigger className="w-44 rounded-full bg-white border-teale-border"><SelectValue placeholder="Format" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous formats</SelectItem>
              <SelectItem value="conference">Conférence</SelectItem>
              <SelectItem value="atelier">Atelier</SelectItem>
            </SelectContent>
          </Select>
          <Select value={String(duration)} onValueChange={(v) => setDuration(v === 'all' ? 'all' : Number(v))}>
            <SelectTrigger className="w-40 rounded-full bg-white border-teale-border"><SelectValue placeholder="Durée" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes durées</SelectItem>
              <SelectItem value="60">1 h</SelectItem>
              <SelectItem value="90">1 h 30</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex gap-1.5 flex-wrap">
          {categories.map((c) => {
            const active = selectedCats.includes(c.id)
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => toggleCat(c.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold transition-all border',
                  active
                    ? 'text-white border-transparent'
                    : 'bg-white text-ink-soft border-teale-border hover:border-[#1A2433] hover:text-[#1A2433]'
                )}
                style={active ? { background: c.color } : undefined}
              >
                <span aria-hidden>{c.icon}</span>
                {c.name}
              </button>
            )
          })}
          {selectedCats.length > 0 && (
            <button
              type="button"
              onClick={() => setSelectedCats([])}
              className="text-[12px] font-medium text-ink-soft hover:text-[#1A2433] px-2"
            >
              ✕ Réinitialiser
            </button>
          )}
        </div>
      </section>

      {/* ── 5 sections par catégorie ─────────────────────────────────────── */}
      {filtered.length === 0 ? (
        <div className="bg-white border border-teale-border rounded-teale p-10 text-center">
          <Sparkles className="h-10 w-10 mx-auto text-ink-muted mb-3" />
          <p className="font-display font-semibold text-lg text-[#1A2433]">
            Aucun atelier ne correspond à votre recherche.
          </p>
          <p className="text-sm text-ink-muted mt-1">
            Essayez d'élargir les filtres.
          </p>
        </div>
      ) : (
        categories.map((cat) => {
          const items = byCategory.get(cat.id) ?? []
          if (items.length === 0) return null
          return (
            <section key={cat.id} className="space-y-4">
              <CategoryHeader category={cat} count={items.length} />
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {items.map((w) => (
                  <WorkshopCard key={w.id} workshop={w} category={cat} />
                ))}
              </div>
            </section>
          )
        })
      )}

      {/* ── Footer méthodologique ────────────────────────────────────────── */}
      <MethodologyFooter />
    </div>
  )
}

// ─── Sous-composants ──────────────────────────────────────────────────────

function CategoryHeader({ category, count }: { category: WorkshopCategory; count: number }) {
  return (
    <div className="flex items-start gap-4">
      <div
        className="w-12 h-12 rounded-2xl grid place-items-center text-2xl flex-shrink-0"
        style={{ background: `${category.color}1F`, color: category.color }}
      >
        {category.icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span
            className="text-[11px] font-bold uppercase tracking-[0.1em]"
            style={{ color: category.color }}
          >
            Catégorie {category.number}
          </span>
          <span className="text-[11px] text-ink-muted">· {count} atelier{count > 1 ? 's' : ''}</span>
        </div>
        <h2 className="font-display font-semibold text-[20px] tracking-[-0.01em] text-[#1A2433] leading-tight mt-0.5">
          {category.name}
        </h2>
        <p className="text-[13px] text-ink-soft mt-1 max-w-3xl">{category.description}</p>
      </div>
    </div>
  )
}

function WorkshopCard({ workshop, category }: { workshop: Workshop; category: WorkshopCategory }) {
  const visibleSpeakers = workshop.speakers.slice(0, 3).map(getSpeaker).filter(Boolean)
  const remaining = Math.max(0, workshop.speakers.length - 3)
  const formatLabels = workshop.formats.map(formatLabel)

  return (
    <Link
      to={`/catalogue/ateliers/${workshop.slug}`}
      className="group bg-white border border-teale-border rounded-teale p-5 flex flex-col gap-3 hover:shadow-teale hover:border-teale-border-strong transition-all"
    >
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold"
          style={{ background: `${category.color}1F`, color: category.color }}
        >
          <span aria-hidden>{category.icon}</span> {category.number}
        </span>
        {formatLabels.map((label, i) => (
          <span
            key={i}
            className="px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold bg-cream text-ink-soft border border-teale-border"
          >
            {label}
          </span>
        ))}
      </div>

      <h3 className="font-display font-semibold text-[16px] text-[#1A2433] leading-tight">
        {workshop.title}
      </h3>
      <p className="text-[13px] text-ink-soft line-clamp-3 flex-1">{workshop.shortDescription}</p>

      <div className="flex items-center justify-between pt-2 border-t border-teale-border">
        <div className="flex items-center -space-x-1.5">
          {visibleSpeakers.map((s) => (
            <span
              key={s!.id}
              title={s!.name}
              className="w-7 h-7 rounded-full bg-cream border-2 border-white grid place-items-center text-[10px] font-bold text-[#1A2433]"
            >
              {speakerInitials(s!.name)}
            </span>
          ))}
          {remaining > 0 && (
            <span className="w-7 h-7 rounded-full bg-cream border-2 border-white grid place-items-center text-[10px] font-bold text-ink-soft">
              +{remaining}
            </span>
          )}
        </div>
        <span className="text-[12px] font-semibold text-[#1A2433] group-hover:underline">
          Voir détails →
        </span>
      </div>
    </Link>
  )
}

function MethodologyFooter() {
  return (
    <section className="bg-white border border-teale-border rounded-teale-lg p-6 md:p-7 mt-2">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl grid place-items-center bg-status-info-bg text-status-info">
          <GraduationCap className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display font-semibold text-[18px] text-[#1A2433]">
            Nos méthodes pédagogiques
          </h3>
          <p className="text-[13px] text-ink-soft mt-0.5">
            Conçues pour optimiser l'apprentissage, la rétention et l'application des compétences.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
        <MethodTile
          icon={<Users className="h-4 w-4" />}
          title="Apprentissage collaboratif"
          desc="Échanges avec l'expert et entre participants, sondages, partage d'expérience."
        />
        <MethodTile
          icon={<Sparkles className="h-4 w-4" />}
          title="Apprentissage actif"
          desc="Questions, mises en situation, études de cas, exercices et conseils pratiques."
        />
        <MethodTile
          icon={<Clock className="h-4 w-4" />}
          title="Répétition & ancrage"
          desc="Quiz, programmes digitaux, connaissances partagées via différents canaux."
        />
      </div>

      <div className="mt-5 pt-4 border-t border-teale-border text-[12.5px] text-ink-soft">
        <strong className="text-[#1A2433]">Excellence et rigueur</strong> · formations co-créées avec
        des psychologues, cliniciens et coachs experts, certifiées Qualiopi (32 critères qualité),
        reposant sur les sciences cognitives et comportementales.
      </div>
    </section>
  )
}

function MethodTile({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="bg-cream border border-teale-border rounded-xl p-4">
      <div className="flex items-center gap-2 mb-1.5 text-[#1A2433]">
        {icon}
        <span className="font-semibold text-[13px]">{title}</span>
      </div>
      <p className="text-[12px] text-ink-soft leading-relaxed">{desc}</p>
    </div>
  )
}

export function formatLabel(spec: { type: 'conference' | 'atelier'; duration: number }): string {
  const t = spec.type === 'conference' ? 'Conférence' : 'Atelier'
  const d = spec.duration === 60 ? '1 h' : spec.duration === 90 ? '1 h 30' : `${spec.duration} min`
  return `${t} · ${d}`
}
