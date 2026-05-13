import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft, Calendar, Clock, Copy, Download, Share2, FileText, ExternalLink, Lightbulb,
} from 'lucide-react'
import { useCommKits, isKitNew } from '../hooks/useCommKits'
import { useCommKitsContext, useIsCsmMode } from '../CommKitsContext'
import { ScheduleKitModal } from '../components/ScheduleKitModal'
import { KitCard } from '../components/KitCard'
import { useAppToast } from '../../../components/layout/Layout'
import { formatDate, cn } from '../../../lib/utils'
import { SECTION_META, FORMAT_META, AUDIENCE_META, type CommKit, type KitFile } from '../types'

// =============================================================================
// KitDetailPage — détail d'un kit, accessible CSM et client (sync).
// Actions admin (Programmer) visibles seulement en mode CSM.
// =============================================================================

export default function KitDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { findBySlug, findById } = useCommKits()
  const { basePath, clientId } = useCommKitsContext()
  const isCsm = useIsCsmMode()
  const [scheduleOpen, setScheduleOpen] = useState(false)
  const { addToast } = useAppToast()

  const kit = slug ? findBySlug(slug) : undefined
  if (!kit) return <NotFound basePath={basePath} />

  const meta = SECTION_META[kit.section]
  const isNew = isKitNew(kit)

  function handleShare() {
    const url = `${window.location.origin}${basePath}/${kit!.slug}`
    void navigator.clipboard?.writeText(url).then(() => addToast('Lien copié'))
  }

  function handleDownloadAll() {
    addToast(`${kit!.files.length} fichier${kit!.files.length > 1 ? 's' : ''} prêt${kit!.files.length > 1 ? 's' : ''} à télécharger`)
  }

  return (
    <div className="animate-fade-in pb-10">
      <Link
        to={basePath}
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-soft hover:text-[#1A2433] mb-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Retour à la bibliothèque
      </Link>

      {/* Hero kit */}
      <section className="bg-white border border-teale-border rounded-teale-lg p-6 md:p-8 mb-6">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold"
            style={{ background: `${meta.color}1F`, color: meta.color }}
          >
            {meta.emoji} {meta.label}
          </span>
          {kit.audience.slice(0, 2).map((a) => (
            <span key={a} className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-cream text-ink-soft">
              {AUDIENCE_META[a].emoji} {AUDIENCE_META[a].label}
            </span>
          ))}
          {isNew && (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-status-info-bg text-status-info">
              ✨ Nouveau
            </span>
          )}
          <span className="text-[11px] text-ink-muted">Publié le {formatDate(kit.publishedAt, 'd MMM yyyy')}</span>
        </div>
        <h1 className="font-display font-semibold text-[28px] tracking-[-0.01em] text-[#1A2433] leading-tight mt-3">
          {kit.title}
        </h1>
        <p className="text-[14px] text-ink-soft mt-2 max-w-3xl">
          {kit.longDescription ?? kit.shortDescription}
        </p>

        {/* Cover */}
        <div
          className="mt-5 h-40 md:h-52 rounded-xl"
          style={{
            background: kit.coverImageUrl
              ? `url(${kit.coverImageUrl}) center/cover no-repeat`
              : meta.gradient,
          }}
          aria-hidden
        />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
        {/* ── Contenu principal ─────────────────────────────────────── */}
        <div className="space-y-6">
          {/* Ce kit contient */}
          <Section title="Ce kit contient">
            <ul className="space-y-1.5">
              {kit.files.map((f) => (
                <li key={f.id} className="text-[13.5px] text-ink-soft flex items-center gap-2">
                  <span aria-hidden>{FORMAT_META[f.format].emoji}</span>
                  <span className="font-semibold text-[#1A2433]">{f.name}</span>
                  <span className="text-ink-muted">· {FORMAT_META[f.format].label}</span>
                </li>
              ))}
            </ul>
          </Section>

          {/* Aperçus / fichiers */}
          {kit.files.map((f) => (
            <KitFileCard key={f.id} file={f} onCopied={() => addToast('Texte copié')} />
          ))}

          {/* Conseils d'utilisation */}
          {kit.recommendedSendTime && (
            <Section title="Conseils d'utilisation">
              <p className="text-[13.5px] text-ink-soft">
                <strong className="text-[#1A2433]">Quand l'envoyer :</strong> {kit.recommendedSendTime}.
              </p>
              {kit.estimatedReadTime && (
                <p className="text-[13.5px] text-ink-soft mt-1">
                  <strong className="text-[#1A2433]">Temps de lecture :</strong> environ {kit.estimatedReadTime} min.
                </p>
              )}
            </Section>
          )}

          {/* Note interne CSM */}
          {isCsm && kit.proposeIf && kit.proposeIf.length > 0 && (
            <section className="bg-[#1A2433] text-white rounded-teale p-5 md:p-6">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="h-4 w-4" />
                <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/60">
                  Note interne CSM
                </span>
                <span className="text-[10px] font-bold uppercase tracking-[0.08em] bg-white/10 text-white px-2 py-0.5 rounded-full">
                  Non visible côté client
                </span>
              </div>
              <h4 className="font-display font-semibold text-[14px] mb-1.5">À proposer si</h4>
              <ul className="space-y-1">
                {kit.proposeIf.map((p, i) => (
                  <li key={i} className="text-[13px] text-white/85 flex gap-2">
                    <span className="text-white/40 mt-1.5">•</span>
                    <span>{p}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Kits associés */}
          {kit.relatedKitIds && kit.relatedKitIds.length > 0 && (
            <Section title="Kits associés">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {kit.relatedKitIds.map((id) => {
                  const r = findById(id)
                  return r ? <KitCard key={id} kit={r} variant="compact" /> : null
                })}
              </div>
            </Section>
          )}
        </div>

        {/* ── Sidebar droite ───────────────────────────────────────── */}
        <aside className="lg:sticky lg:top-4 space-y-4">
          {/* Public visé */}
          <SidebarBlock title="Public visé">
            <ul className="space-y-1.5">
              {kit.audience.map((a) => (
                <li key={a} className="text-[13px] text-ink-soft flex items-center gap-1.5">
                  <span aria-hidden>{AUDIENCE_META[a].emoji}</span>
                  {AUDIENCE_META[a].label}
                </li>
              ))}
            </ul>
          </SidebarBlock>

          {/* Format */}
          <SidebarBlock title="Format">
            <ul className="space-y-1.5">
              {kit.formats.map((f) => (
                <li key={f} className="text-[13px] text-ink-soft flex items-center gap-1.5">
                  <span aria-hidden>{FORMAT_META[f].emoji}</span>
                  {FORMAT_META[f].label}
                </li>
              ))}
            </ul>
          </SidebarBlock>

          {/* Quand l'envoyer */}
          {kit.recommendedSendTime && (
            <SidebarBlock title="Quand l'envoyer">
              <p className="text-[13px] text-ink-soft flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" />
                {kit.recommendedSendTime}
              </p>
            </SidebarBlock>
          )}

          {/* Tags */}
          {kit.tags.length > 0 && (
            <SidebarBlock title="Tags">
              <div className="flex flex-wrap gap-1.5">
                {kit.tags.map((t) => (
                  <span key={t} className="px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-cream text-ink-soft border border-teale-border">
                    {t}
                  </span>
                ))}
              </div>
            </SidebarBlock>
          )}

          {/* Actions */}
          <div className="space-y-2">
            {isCsm && (
              <button
                type="button"
                onClick={() => setScheduleOpen(true)}
                className="btn-primary w-full justify-center"
              >
                <Calendar className="h-4 w-4" />
                Programmer pour un client
              </button>
            )}
            <button
              type="button"
              onClick={handleDownloadAll}
              className="btn-secondary w-full justify-center"
            >
              <Download className="h-4 w-4" />
              Télécharger tout
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="btn-secondary w-full justify-center"
            >
              <Share2 className="h-4 w-4" />
              Copier le lien
            </button>
          </div>
        </aside>
      </div>

      {/* Modal CSM */}
      {isCsm && (
        <ScheduleKitModal
          open={scheduleOpen}
          kit={kit}
          preselectedClientId={clientId}
          onClose={() => setScheduleOpen(false)}
        />
      )}
    </div>
  )
}

// ─── Sous-composants ──────────────────────────────────────────────────────

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="bg-white border border-teale-border rounded-teale p-5 md:p-6">
      <h2 className="font-display font-semibold text-[16px] text-[#1A2433] mb-3">
        {title}
      </h2>
      {children}
    </section>
  )
}

function SidebarBlock({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="bg-white border border-teale-border rounded-teale p-4">
      <h3 className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold mb-2">{title}</h3>
      {children}
    </div>
  )
}

function KitFileCard({ file, onCopied }: { file: KitFile; onCopied: () => void }) {
  const meta = FORMAT_META[file.format]

  function copy() {
    if (!file.copyableContent) return
    void navigator.clipboard?.writeText(file.copyableContent).then(onCopied)
  }

  return (
    <section className="bg-white border border-teale-border rounded-teale p-5 md:p-6">
      <div className="flex items-start justify-between gap-3 flex-wrap mb-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl grid place-items-center bg-cream text-lg" aria-hidden>
            {meta.emoji}
          </span>
          <div>
            <h3 className="font-display font-semibold text-[15px] text-[#1A2433]">{file.name}</h3>
            <p className="text-[11.5px] text-ink-muted">Format : {meta.label}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          {file.copyableContent && (
            <button
              type="button"
              onClick={copy}
              className="btn-secondary !py-1.5 !px-3 text-[11.5px]"
            >
              <Copy className="h-3.5 w-3.5" />
              Copier le texte
            </button>
          )}
          <a
            href={file.downloadUrl}
            className="btn-primary !py-1.5 !px-3 text-[11.5px]"
            target="_blank"
            rel="noopener noreferrer"
          >
            <Download className="h-3.5 w-3.5" />
            Télécharger
          </a>
        </div>
      </div>

      {file.copyableContent ? (
        <pre className="bg-cream rounded-xl p-4 text-[12.5px] text-ink-soft whitespace-pre-wrap leading-relaxed font-sans max-h-72 overflow-y-auto">
          {file.copyableContent}
        </pre>
      ) : (
        <div className={cn(
          'rounded-xl p-6 grid place-items-center text-ink-muted',
          'bg-cream border border-dashed border-teale-border-strong'
        )}>
          <FileText className="h-8 w-8 mb-2 opacity-40" />
          <p className="text-[12.5px]">
            Aperçu disponible après téléchargement.{' '}
            {file.previewUrl && (
              <a href={file.previewUrl} target="_blank" rel="noopener noreferrer" className="text-[#1A2433] font-semibold inline-flex items-center gap-1 hover:underline">
                Ouvrir <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </p>
        </div>
      )}
    </section>
  )
}

function NotFound({ basePath }: { basePath: string }) {
  return (
    <div className="animate-fade-in py-16 text-center">
      <p className="font-display font-semibold text-xl text-[#1A2433]">Kit introuvable</p>
      <Link to={basePath} className="inline-flex items-center gap-1.5 text-sm text-[#1A2433] font-semibold mt-4 hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" />
        Retour à la bibliothèque
      </Link>
    </div>
  )
}
