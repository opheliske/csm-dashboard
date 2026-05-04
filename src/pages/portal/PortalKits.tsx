import { useMemo, useState } from 'react'
import {
  Library, Search, Mail, Globe, Calendar, Download, ExternalLink,
  ChevronDown, ChevronUp, CheckCircle2, Sparkles, Megaphone, ArrowRight,
} from 'lucide-react'
import { format, parseISO, isFuture, differenceInDays } from 'date-fns'
import { fr } from 'date-fns/locale'
import { usePortalClient } from '../../components/portal/usePortalClient'
import { useCatalogueKits } from '../../hooks/useCatalogueKits'
import { Card, CardContent } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select'
import { formatDate, cn } from '../../lib/utils'
import {
  TEALE_NEWS, NEWS_CATEGORY_LABEL, NEWS_CATEGORY_TONE, LETS_TALK_SESSIONS,
  type TealeNewsItem,
} from '../../data/tealeNews'
import type { CatalogueKit, CibleKit, FormatKit } from '../../types'

// =============================================================================
// Knowledge Base RH — bibliothèque de ressources + actualités Teale
// =============================================================================

const FORMATS: { value: FormatKit; label: string; icon: React.ReactNode }[] = [
  { value: 'email',             label: 'Email',             icon: <Mail className="h-3.5 w-3.5" /> },
  { value: 'intranet',          label: 'Intranet',          icon: <Globe className="h-3.5 w-3.5" /> },
  { value: 'invitation-agenda', label: 'Invitation agenda', icon: <Calendar className="h-3.5 w-3.5" /> },
]

const CIBLES: { value: CibleKit; label: string; emoji: string }[] = [
  { value: 'tous',     label: 'Tous',     emoji: '🌍' },
  { value: 'managers', label: 'Managers', emoji: '🎯' },
  { value: 'salaries', label: 'Salariés', emoji: '👥' },
  { value: 'codir',    label: 'Codir',    emoji: '💼' },
]

const FORMAT_STYLE: Record<string, string> = {
  email:               'bg-status-info-bg text-status-info',
  intranet:            'bg-status-notice-bg text-status-notice',
  'invitation-agenda': 'bg-status-run-bg text-status-run',
  PDF:                 'bg-status-risk-bg text-status-risk',
  vidéo:               'bg-status-info-bg text-status-info',
  webinaire:           'bg-status-run-bg text-status-run',
}

const CIBLE_STYLE: Record<CibleKit, string> = {
  tous:     'bg-status-info-bg text-status-info',
  managers: 'bg-status-notice-bg text-status-notice',
  salaries: 'bg-status-run-bg text-status-run',
  codir:    'bg-cream text-ink-soft border border-teale-border',
}

/** Emoji par thématique (pour les tuiles catégories) */
const THEME_EMOJI: Record<string, string> = {
  Lancement:        '🚀',
  Onboarding:       '🌱',
  Sensibilisation:  '💡',
  Activation:       '⚡',
  "Let's Talk":     '💬',
  Reporting:        '📊',
  Renouvellement:   '🔄',
  Autre:            '📎',
}

const ALL_CATEGORY = '__all__'

// =============================================================================
// Page
// =============================================================================

export default function PortalKits() {
  const client = usePortalClient()
  const { kits } = useCatalogueKits()
  const [search, setSearch] = useState('')
  const [filterFormat, setFilterFormat] = useState<string>('all')
  const [filterTheme, setFilterTheme] = useState<string>(ALL_CATEGORY)

  if (!client) return null

  const themes = useMemo(() => Array.from(new Set(kits.map((k) => k.thematique))), [kits])
  const sharedKitIds = new Set((client.kitsPartages ?? []).map((kp) => kp.kitId))

  // Compteur kits par thématique pour les tuiles
  const themeCounts = useMemo(() => {
    const map: Record<string, number> = {}
    kits.forEach((k) => { map[k.thematique] = (map[k.thematique] ?? 0) + 1 })
    return map
  }, [kits])

  const filtered = kits.filter((k) => {
    const s = search.toLowerCase()
    const matchSearch = !s || k.titre.toLowerCase().includes(s) || k.description.toLowerCase().includes(s)
    const matchFormat = filterFormat === 'all' || k.format === filterFormat
    const matchTheme  = filterTheme === ALL_CATEGORY || k.thematique === filterTheme
    return matchSearch && matchFormat && matchTheme
  })

  const sharedRecent = (client.kitsPartages ?? [])
    .map((kp) => ({ kp, kit: kits.find((k) => k.id === kp.kitId) }))
    .filter((x) => x.kit)
    .sort((a, b) => b.kp.datePartage.localeCompare(a.kp.datePartage))

  const featuredNews = TEALE_NEWS.filter((n) => n.featured).slice(0, 2)
  const otherNews = TEALE_NEWS.filter((n) => !n.featured).slice(0, 3)
  const upcomingLetsTalk = LETS_TALK_SESSIONS
    .filter((lt) => isFuture(parseISO(lt.date)))
    .slice(0, 3)

  function selectCategory(theme: string) {
    setFilterTheme((current) => (current === theme ? ALL_CATEGORY : theme))
    setSearch('')
    document.getElementById('library')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="animate-fade-in space-y-8">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section
        className="rounded-teale-lg p-6 md:p-8 relative overflow-hidden bg-white border border-teale-border"
      >
        <div
          className="absolute -top-12 -right-12 w-56 h-56 rounded-full opacity-30 blur-3xl pointer-events-none"
          style={{ background: 'var(--teale-gradient)' }}
        />
        <div className="relative flex items-start gap-4">
          <div
            className="w-12 h-12 rounded-2xl grid place-items-center text-2xl flex-shrink-0"
            style={{ background: 'var(--teale-gradient)' }}
          >
            📚
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted mb-1">
              Knowledge Base RH
            </p>
            <h2 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433] leading-tight">
              Toutes les ressources pour communiquer santé mentale
            </h2>
            <p className="text-[13.5px] text-ink-soft mt-2 max-w-3xl">
              Kits de communication, actualités Teale, calendrier des Let's Talk : tout ce qu'il
              faut pour animer la santé mentale auprès de vos collaborateurs.
            </p>
            <div className="mt-4 flex gap-4 text-xs text-ink-muted">
              <span><strong className="text-[#1A2433]">{kits.length}</strong> ressources</span>
              <span>·</span>
              <span><strong className="text-[#1A2433]">{themes.length}</strong> thématiques</span>
              <span>·</span>
              <span><strong className="text-[#1A2433]">{TEALE_NEWS.length}</strong> actualités</span>
            </div>
          </div>
        </div>
      </section>

      {/* ── Actualités Teale ─────────────────────────────────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="font-display font-semibold text-xl text-[#1A2433] flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-[#1A2433]" />
            Actualités Teale
          </h3>
          <span className="text-[12.5px] text-ink-muted">Communication & nouveautés</span>
        </div>

        {/* Featured news (2 colonnes) */}
        {featuredNews.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {featuredNews.map((news) => (
              <FeaturedNewsCard key={news.id} news={news} />
            ))}
          </div>
        )}

        {/* Let's Talk + autres news (compact) */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_minmax(0,2fr)] gap-4">
          {/* Let's Talk timeline */}
          {upcomingLetsTalk.length > 0 && (
            <div className="bg-white border border-teale-border rounded-teale p-5">
              <h4 className="font-display font-semibold text-base text-[#1A2433] mb-3 flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Prochains Let's Talk
              </h4>
              <div className="space-y-3">
                {upcomingLetsTalk.map((lt) => {
                  const days = differenceInDays(parseISO(lt.date), new Date())
                  return (
                    <div key={lt.id} className="flex items-start gap-3">
                      <div className="w-12 text-center shrink-0">
                        <div className="font-display text-[18px] font-semibold text-[#1A2433] leading-none">
                          {format(parseISO(lt.date), 'd', { locale: fr })}
                        </div>
                        <div className="text-[10px] uppercase tracking-wide text-ink-muted mt-0.5">
                          {format(parseISO(lt.date), 'MMM', { locale: fr })}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-semibold text-[13px] text-[#1A2433] leading-tight">{lt.titre}</p>
                          <span className="status-pill info shrink-0">
                            <span className="dot" />
                            J-{days}
                          </span>
                        </div>
                        {lt.description && (
                          <p className="text-[11.5px] text-ink-muted mt-0.5 line-clamp-2">{lt.description}</p>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Autres actualités */}
          {otherNews.length > 0 && (
            <div className="bg-white border border-teale-border rounded-teale divide-y divide-teale-border">
              {otherNews.map((news) => (
                <NewsRow key={news.id} news={news} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── Parcourir par thématique ─────────────────────────────────────── */}
      <section>
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="font-display font-semibold text-xl text-[#1A2433] flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#1A2433]" />
            Parcourir par thématique
          </h3>
          {filterTheme !== ALL_CATEGORY && (
            <button
              type="button"
              onClick={() => setFilterTheme(ALL_CATEGORY)}
              className="text-[12.5px] text-ink-soft hover:text-[#1A2433] font-medium"
            >
              ✕ Réinitialiser le filtre
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {themes.map((theme) => (
            <button
              key={theme}
              type="button"
              onClick={() => selectCategory(theme)}
              className={cn(
                'text-left bg-white border rounded-teale p-4 transition-all hover:-translate-y-0.5 hover:shadow-teale',
                filterTheme === theme ? 'border-[#1A2433]' : 'border-teale-border'
              )}
            >
              <div className="text-2xl mb-2">{THEME_EMOJI[theme] ?? '📎'}</div>
              <div className="font-semibold text-sm text-[#1A2433] leading-tight">{theme}</div>
              <div className="text-[11px] text-ink-muted mt-0.5">
                {themeCounts[theme]} ressource{themeCounts[theme] > 1 ? 's' : ''}
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ── Partagés avec vous ───────────────────────────────────────────── */}
      {sharedRecent.length > 0 && (
        <section>
          <h3 className="font-display font-semibold text-xl text-[#1A2433] mb-4 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-status-run" />
            Déjà partagés avec vous
          </h3>
          <div className="bg-white border border-teale-border rounded-teale divide-y divide-teale-border">
            {sharedRecent.slice(0, 5).map(({ kp, kit }) => (
              <div key={kp.id} className="flex items-center gap-3 px-4 py-3">
                <div className="w-9 h-9 rounded-xl grid place-items-center text-base shrink-0 bg-cream">
                  {THEME_EMOJI[kit!.thematique] ?? '📎'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-[#1A2433] truncate">{kit!.titre}</p>
                  <p className="text-[11.5px] text-ink-muted">
                    Partagé le {formatDate(kp.datePartage)} · via {kp.canal}
                  </p>
                </div>
                <span className="status-pill run shrink-0">
                  <span className="dot" />
                  Disponible
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Bibliothèque complète ────────────────────────────────────────── */}
      <section id="library">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
          <h3 className="font-display font-semibold text-xl text-[#1A2433] flex items-center gap-2">
            <Library className="h-5 w-5 text-[#1A2433]" />
            Bibliothèque complète
            {filterTheme !== ALL_CATEGORY && (
              <span className="text-ink-muted font-normal font-sans text-sm">· {filterTheme}</span>
            )}
          </h3>
          <span className="text-[12.5px] text-ink-muted">
            {filtered.length} ressource{filtered.length > 1 ? 's' : ''}
          </span>
        </div>

        {/* Filtres */}
        <div className="flex gap-3 flex-wrap mb-4">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <Input
              className="pl-9 rounded-full bg-white border-teale-border"
              placeholder="Rechercher dans la knowledge base..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={filterFormat} onValueChange={setFilterFormat}>
            <SelectTrigger className="w-44 rounded-full bg-white border-teale-border"><SelectValue placeholder="Format" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous formats</SelectItem>
              {FORMATS.map((f) => <SelectItem key={f.value} value={f.value}>{f.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={filterTheme} onValueChange={setFilterTheme}>
            <SelectTrigger className="w-44 rounded-full bg-white border-teale-border"><SelectValue placeholder="Thématique" /></SelectTrigger>
            <SelectContent>
              <SelectItem value={ALL_CATEGORY}>Toutes</SelectItem>
              {themes.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Grille */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-teale-border rounded-teale p-10 text-center">
            <Library className="h-10 w-10 mx-auto text-ink-muted mb-3" />
            <p className="font-display font-semibold text-lg text-[#1A2433]">
              Aucune ressource ne correspond à votre recherche.
            </p>
            <p className="text-sm text-ink-muted mt-1">
              Essayez d'élargir les filtres ou de réinitialiser la thématique.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((kit) => (
              <KitCard key={kit.id} kit={kit} alreadyShared={sharedKitIds.has(kit.id)} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}

// =============================================================================
// Sous-composants
// =============================================================================

function FeaturedNewsCard({ news }: { news: TealeNewsItem }) {
  const tone = NEWS_CATEGORY_TONE[news.category]
  return (
    <article
      className="bg-white border border-teale-border rounded-teale-lg p-5 relative overflow-hidden"
    >
      <div
        className="absolute -bottom-12 -right-12 w-40 h-40 rounded-full opacity-20 blur-3xl pointer-events-none"
        style={{ background: 'var(--teale-gradient-soft)' }}
      />
      <div className="relative">
        <div className="flex items-center gap-2 mb-2">
          <span className={cn('status-pill', tone)}>
            <span className="dot" />
            {NEWS_CATEGORY_LABEL[news.category]}
          </span>
          <span className="text-[11px] text-ink-muted">{formatDate(news.date)}</span>
        </div>
        <div className="flex items-start gap-3">
          <span className="text-3xl leading-none flex-shrink-0">{news.emoji}</span>
          <div className="min-w-0">
            <h4 className="font-display font-semibold text-base text-[#1A2433] leading-tight">
              {news.title}
            </h4>
            <p className="text-[13px] text-ink-soft mt-1.5">{news.summary}</p>
            {news.link && (
              <a
                href={news.link}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#1A2433] hover:underline"
              >
                En savoir plus
                <ArrowRight className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  )
}

function NewsRow({ news }: { news: TealeNewsItem }) {
  const tone = NEWS_CATEGORY_TONE[news.category]
  return (
    <div className="flex items-start gap-3 px-4 py-3.5">
      <span className="text-2xl leading-none flex-shrink-0 mt-0.5">{news.emoji}</span>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap mb-1">
          <span className={cn('status-pill', tone)}>
            <span className="dot" />
            {NEWS_CATEGORY_LABEL[news.category]}
          </span>
          <span className="text-[11px] text-ink-muted">{formatDate(news.date)}</span>
        </div>
        <h4 className="font-semibold text-[13.5px] text-[#1A2433] leading-tight">{news.title}</h4>
        <p className="text-[12.5px] text-ink-soft mt-0.5 line-clamp-2">{news.summary}</p>
      </div>
    </div>
  )
}

function KitCard({ kit, alreadyShared }: { kit: CatalogueKit; alreadyShared?: boolean }) {
  const [expanded, setExpanded] = useState(false)
  const cibleCfg = CIBLES.find((c) => c.value === (kit.cible ?? 'tous'))!
  const formatLabel = FORMATS.find((f) => f.value === kit.format)?.label ?? kit.format

  function handleDownload() {
    const content = [
      `# ${kit.titre}`,
      `Format : ${formatLabel} | Audience : ${cibleCfg.label} | Thématique : ${kit.thematique}`,
      '',
      kit.description,
      '',
      kit.contenu ?? '',
    ].join('\n')
    const blob = new Blob([content], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${kit.titre.replace(/\s+/g, '_')}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Card className="bg-white rounded-teale border border-teale-border shadow-sm hover:shadow-teale transition-all">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-2 flex-wrap mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-bold', FORMAT_STYLE[kit.format] ?? 'bg-cream text-ink-soft')}>
              {formatLabel}
            </span>
            <span className={cn('px-2.5 py-0.5 rounded-full text-xs font-bold', CIBLE_STYLE[kit.cible ?? 'tous'])}>
              {cibleCfg.emoji} {cibleCfg.label}
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cream text-ink-soft">
              {THEME_EMOJI[kit.thematique] ?? '📎'} {kit.thematique}
            </span>
          </div>
          {alreadyShared && (
            <span className="status-pill run">
              <span className="dot" />
              Déjà partagé
            </span>
          )}
        </div>

        <h3 className="font-display font-semibold text-base text-[#1A2433] leading-tight">{kit.titre}</h3>
        <p className="mt-1 text-sm text-ink-soft">{kit.description}</p>

        {kit.imageUrls && kit.imageUrls.length > 0 && (
          <div className="mt-3 flex gap-2 flex-wrap">
            {kit.imageUrls.map((url, i) => (
              <img
                key={i}
                src={url}
                alt=""
                className="h-16 w-24 object-cover rounded-xl border border-teale-border"
                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }}
              />
            ))}
          </div>
        )}

        {kit.contenu && (
          <div className="mt-3">
            <button
              onClick={() => setExpanded((v) => !v)}
              className="flex items-center gap-1 text-xs font-bold text-[#1A2433] hover:underline"
            >
              {expanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
              {expanded ? 'Masquer le contenu' : 'Voir le contenu'}
            </button>
            {expanded && (
              <pre className="mt-2 text-xs text-ink-soft bg-cream rounded-xl p-4 whitespace-pre-wrap font-sans leading-relaxed max-h-48 overflow-y-auto">
                {kit.contenu}
              </pre>
            )}
          </div>
        )}

        <div className="mt-4 flex items-center gap-3">
          {kit.lien && (
            <a
              href={kit.lien}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs font-bold text-[#1A2433] hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Accéder au kit
            </a>
          )}
          <button
            onClick={handleDownload}
            className="flex items-center gap-1 text-xs font-bold text-ink-soft hover:text-[#1A2433] ml-auto"
          >
            <Download className="h-3.5 w-3.5" />
            Télécharger
          </button>
        </div>
      </CardContent>
    </Card>
  )
}
