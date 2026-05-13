import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft, Users, Clock, Video, MapPin, Lightbulb, AlertTriangle, MessageCircleQuestion,
  Sparkles, ShieldAlert,
} from 'lucide-react'
import { useWorkshops } from '../hooks/useWorkshops'
import { getCategory } from '../data/categories'
import { getSpeaker, speakerInitials } from '../data/speakers'
import { ProposeWorkshopDialog } from '../components/ProposeWorkshopDialog'
import { cn } from '../../../lib/utils'
import type { WorkshopFormatSpec, WorkshopSpeaker, Workshop } from '../types'

// =============================================================================
// WorkshopDetailPage — fiche atelier (vue CSM uniquement).
// =============================================================================

export default function WorkshopDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const { findBySlug } = useWorkshops()
  const [proposeOpen, setProposeOpen] = useState(false)

  const workshop = slug ? findBySlug(slug) : undefined
  if (!workshop) return <NotFound />

  const category = getCategory(workshop.categoryId)!
  const speakers = workshop.speakers.map(getSpeaker).filter((s): s is WorkshopSpeaker => Boolean(s))

  return (
    <div className="animate-fade-in pb-10">
      <Link
        to="/catalogue/ateliers"
        className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-soft hover:text-[#1A2433] mb-4"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Retour au catalogue
      </Link>

      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="bg-white border border-teale-border rounded-teale-lg p-6 md:p-8 mb-6">
        <div className="flex items-start gap-4 flex-wrap">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold"
            style={{ background: `${category.color}1F`, color: category.color }}
          >
            <span aria-hidden>{category.icon}</span>
            {category.number} · {category.name}
          </span>
        </div>
        <h1 className="font-display font-semibold text-[28px] tracking-[-0.01em] text-[#1A2433] leading-tight mt-3">
          {workshop.title}
        </h1>
        <p className="text-[14px] text-ink-soft mt-2 max-w-3xl">{workshop.shortDescription}</p>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-6 items-start">
        {/* ── Contenu principal ───────────────────────────────────────── */}
        <div className="space-y-6">
          <Section icon={<Lightbulb className="h-4 w-4" />} title="Objectifs">
            <ul className="space-y-1.5">
              {workshop.objectives.map((o, i) => (
                <li key={i} className="text-[13.5px] text-ink-soft flex gap-2">
                  <span className="text-[#1A2433] mt-1.5">•</span>
                  <span>{o}</span>
                </li>
              ))}
            </ul>
          </Section>

          <Section icon={<Sparkles className="h-4 w-4" />} title="Programme">
            <div className="space-y-4">
              {workshop.program.map((sec, i) => (
                <div key={i}>
                  <h4 className="font-semibold text-[14px] text-[#1A2433]">{sec.title}</h4>
                  {sec.bullets.length > 0 && (
                    <ul className="mt-1.5 space-y-1">
                      {sec.bullets.map((b, j) => (
                        <li key={j} className="text-[13px] text-ink-soft flex gap-2">
                          <span className="text-ink-muted mt-1.5">·</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          </Section>

          <Section icon={<Users className="h-4 w-4" />} title="Pour qui ?">
            <ul className="space-y-1.5">
              {workshop.targetAudience.map((t, i) => (
                <li key={i} className="text-[13.5px] text-ink-soft flex gap-2">
                  <span className="text-[#1A2433] mt-1.5">•</span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </Section>

          {/* Note interne CSM */}
          <InternalNotePanel workshop={workshop} />

          {/* Intervenants détaillés */}
          <Section icon={<Users className="h-4 w-4" />} title="Intervenants">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {speakers.map((s) => (
                <div key={s.id} className="flex items-center gap-3 bg-cream border border-teale-border rounded-xl px-3 py-2.5">
                  <span className="w-10 h-10 rounded-full bg-white border border-teale-border grid place-items-center text-[12px] font-bold text-[#1A2433]">
                    {speakerInitials(s.name)}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold text-[13px] text-[#1A2433] truncate">{s.name}</p>
                    {s.remoteOnly && (
                      <p className="text-[11px] text-status-info font-medium flex items-center gap-1 mt-0.5">
                        <Video className="h-3 w-3" />
                        À distance uniquement
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </div>

        {/* ── Sidebar droite ───────────────────────────────────────────── */}
        <aside className="lg:sticky lg:top-4 space-y-4">
          {/* Formats disponibles */}
          <div className="bg-white border border-teale-border rounded-teale p-5">
            <h3 className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold mb-3">
              Formats disponibles
            </h3>
            <div className="space-y-2.5">
              {workshop.formats.map((f, i) => <FormatRow key={i} spec={f} />)}
            </div>
          </div>

          {/* Intervenants compactés */}
          <div className="bg-white border border-teale-border rounded-teale p-5">
            <h3 className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold mb-3">
              {speakers.length} intervenant{speakers.length > 1 ? 's' : ''}
            </h3>
            <div className="flex items-center -space-x-1.5 mb-2">
              {speakers.slice(0, 5).map((s) => (
                <span
                  key={s.id}
                  title={s.name}
                  className="w-7 h-7 rounded-full bg-cream border-2 border-white grid place-items-center text-[10px] font-bold text-[#1A2433]"
                >
                  {speakerInitials(s.name)}
                </span>
              ))}
              {speakers.length > 5 && (
                <span className="w-7 h-7 rounded-full bg-cream border-2 border-white grid place-items-center text-[10px] font-bold text-ink-soft">
                  +{speakers.length - 5}
                </span>
              )}
            </div>
            <p className="text-[11.5px] text-ink-muted">
              Affecté à la disponibilité au moment de la confirmation.
            </p>
          </div>

          {/* CTA */}
          <button
            type="button"
            onClick={() => setProposeOpen(true)}
            className="btn-primary w-full justify-center"
          >
            Proposer cet atelier au client →
          </button>

          {/* Délais & règles */}
          <div className="bg-cream border border-teale-border rounded-teale p-4">
            <h4 className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold mb-2 flex items-center gap-1.5">
              <ShieldAlert className="h-3.5 w-3.5" />
              À savoir avant de proposer
            </h4>
            <ul className="space-y-1.5 text-[12px] text-ink-soft">
              <li className="flex gap-2"><span className="text-[#1A2433] mt-1">•</span> 2 à 3 semaines minimum pour les interventions du catalogue.</li>
              <li className="flex gap-2"><span className="text-[#1A2433] mt-1">•</span> 5 à 6 semaines minimum pour un atelier sur mesure.</li>
              <li className="flex gap-2"><span className="text-status-risk mt-1">•</span> Annulation à moins de 10 jours = facturée.</li>
            </ul>
          </div>
        </aside>
      </div>

      <ProposeWorkshopDialog
        open={proposeOpen}
        workshop={workshop}
        onClose={() => setProposeOpen(false)}
      />
    </div>
  )
}

// ─── Sous-composants ──────────────────────────────────────────────────────

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="bg-white border border-teale-border rounded-teale p-5 md:p-6">
      <h3 className="font-display font-semibold text-[16px] text-[#1A2433] flex items-center gap-2 mb-3">
        <span className="text-ink-soft">{icon}</span>
        {title}
      </h3>
      {children}
    </section>
  )
}

function FormatRow({ spec }: { spec: WorkshopFormatSpec }) {
  const isAtelier = spec.type === 'atelier'
  const durationLabel = spec.duration === 60 ? '1 h' : spec.duration === 90 ? '1 h 30' : `${spec.duration} min`
  return (
    <div className="bg-cream border border-teale-border rounded-xl px-3.5 py-3">
      <div className="flex items-center justify-between mb-1.5">
        <span className={cn(
          'inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-bold',
          isAtelier ? 'bg-status-run-bg text-status-run' : 'bg-status-info-bg text-status-info'
        )}>
          {isAtelier ? 'Atelier' : 'Conférence'}
        </span>
        <span className="text-[12px] text-ink-soft font-semibold flex items-center gap-1">
          <Clock className="h-3 w-3" />
          {durationLabel}
        </span>
      </div>
      <div className="text-[11.5px] text-ink-muted flex items-center gap-2 flex-wrap">
        {spec.delivery.map((d, i) => (
          <span key={i} className="inline-flex items-center gap-1">
            {d === 'visio' ? <Video className="h-3 w-3" /> : <MapPin className="h-3 w-3" />}
            {d}
          </span>
        ))}
        <span>·</span>
        <span>{spec.attendance === 'libre' ? 'Bénévole / plénière' : 'Sur inscription'}</span>
        {spec.maxParticipants && (
          <>
            <span>·</span>
            <span>{spec.maxParticipants} max</span>
          </>
        )}
      </div>
    </div>
  )
}

function InternalNotePanel({ workshop }: { workshop: Workshop }) {
  const hasContent = workshop.proposeIf.length > 0 || (workshop.avoidIf?.length ?? 0) > 0 || (workshop.questionsToAsk?.length ?? 0) > 0
  if (!hasContent) return null

  return (
    <section className="bg-[#1A2433] text-white rounded-teale p-5 md:p-6">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/60">
          Note interne CSM
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.08em] bg-white/10 text-white px-2 py-0.5 rounded-full">
          Non visible côté client
        </span>
      </div>

      {workshop.proposeIf.length > 0 && (
        <div className="mb-4">
          <h4 className="font-display font-semibold text-[14px] mb-1.5 flex items-center gap-1.5">
            <Lightbulb className="h-4 w-4" />
            À proposer si
          </h4>
          <ul className="space-y-1">
            {workshop.proposeIf.map((p, i) => (
              <li key={i} className="text-[13px] text-white/85 flex gap-2">
                <span className="text-white/40 mt-1.5">•</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {workshop.avoidIf && workshop.avoidIf.length > 0 && (
        <div className="mb-4">
          <h4 className="font-display font-semibold text-[14px] mb-1.5 flex items-center gap-1.5">
            <AlertTriangle className="h-4 w-4" />
            À éviter si
          </h4>
          <ul className="space-y-1">
            {workshop.avoidIf.map((p, i) => (
              <li key={i} className="text-[13px] text-white/85 flex gap-2">
                <span className="text-white/40 mt-1.5">•</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {workshop.questionsToAsk && workshop.questionsToAsk.length > 0 && (
        <div>
          <h4 className="font-display font-semibold text-[14px] mb-1.5 flex items-center gap-1.5">
            <MessageCircleQuestion className="h-4 w-4" />
            Questions à poser au client
          </h4>
          <ul className="space-y-1">
            {workshop.questionsToAsk.map((p, i) => (
              <li key={i} className="text-[13px] text-white/85 flex gap-2">
                <span className="text-white/40 mt-1.5">•</span>
                <span>{p}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

function NotFound() {
  return (
    <div className="animate-fade-in py-16 text-center">
      <p className="font-display font-semibold text-xl text-[#1A2433]">Atelier introuvable</p>
      <p className="text-sm text-ink-soft mt-1">Le slug demandé ne correspond à aucun atelier du catalogue.</p>
      <Link to="/catalogue/ateliers" className="inline-flex items-center gap-1.5 text-sm text-[#1A2433] font-semibold mt-4 hover:underline">
        <ArrowLeft className="h-3.5 w-3.5" />
        Retour au catalogue
      </Link>
    </div>
  )
}
