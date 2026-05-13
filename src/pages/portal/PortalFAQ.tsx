import { useMemo, useState } from 'react'
import {
  HelpCircle, ChevronDown, Play, Sparkles, Heart, Activity, BookOpen,
  Users, MessageCircle, Shield, Search, Mail, ArrowRight,
} from 'lucide-react'
import { useCsmProfile } from '../../hooks/useCsmProfile'
import { Input } from '../../components/ui/input'
import { cn } from '../../lib/utils'

// =============================================================================
// FAQ RH — page d'accompagnement à destination des RH côté portail client.
// Hero gradient + recherche + chips d'ancres + cartes de section colorées +
// contact CSM personnalisé en bas.
// =============================================================================

interface FAQItem {
  question: string
  answer: React.ReactNode
}

interface FAQSection {
  id: string
  title: string
  description: string                 // sous-titre court (skim friendly)
  icon: React.ReactNode
  /** Couleur d'accent (token CSS) */
  color: string
  /** Variante de fond pâle (token CSS) */
  colorBg: string
  videoUrl?: string
  items: FAQItem[]
}

const SECTIONS: FAQSection[] = [
  {
    id: 'teale',
    title: 'teale',
    description: 'Découvrez la plateforme en 90 secondes.',
    icon: <Sparkles className="h-4 w-4" />,
    color: 'var(--teale-ink)',
    colorBg: 'var(--teale-bg)',
    videoUrl: 'https://www.youtube.com/embed/eOPjDvlrO90',
    items: [
      {
        question: 'Que propose concrètement teale ?',
        answer: (
          <p>
            teale est la première plateforme de prévention en santé mentale à
            l'impact mesurable et durable.
          </p>
        ),
      },
    ],
  },
  {
    id: 'sante-mentale',
    title: 'Santé mentale',
    description: 'Pourquoi en parler en entreprise et à qui s\'adresse teale.',
    icon: <Heart className="h-4 w-4" />,
    color: 'var(--status-notice)',
    colorBg: 'var(--status-notice-bg)',
    items: [
      {
        question: 'Pourquoi parler de santé mentale en entreprise ?',
        answer: (
          <>
            <p>
              La santé mentale fait partie intégrante de la santé globale.
              Stress, fatigue, surcharge, anxiété ou perte de motivation peuvent
              impacter le bien-être des collaborateurs, leur engagement et leur
              performance.
            </p>
            <p className="mt-2">
              teale accompagne les collaborateurs en prévention comme en
              soutien, à chaque étape de leur parcours professionnel.
            </p>
          </>
        ),
      },
      {
        question: 'À qui s\'adresse teale ?',
        answer: (
          <>
            <p>
              À tous les collaborateurs, quels que soient leur poste, leur
              ancienneté ou leur niveau de responsabilité.
            </p>
            <p className="mt-2">
              teale s'adresse aussi bien à des personnes qui vont bien et
              souhaitent préserver leur équilibre, qu'à celles qui traversent
              une période plus difficile.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: 'indice',
    title: 'Indice de santé mentale',
    description: 'Auto-évaluation, usages et garanties d\'anonymat.',
    icon: <Activity className="h-4 w-4" />,
    color: 'var(--status-run)',
    colorBg: 'var(--status-run-bg)',
    items: [
      {
        question: 'Qu\'est-ce que l\'indice de santé mentale ?',
        answer: (
          <p>
            Il s'agit d'un auto-questionnaire court et scientifique, rempli
            volontairement par les collaborateurs, qui leur permet d'évaluer
            leur état de santé mentale à un instant donné.
          </p>
        ),
      },
      {
        question: 'À quoi sert cet indice ?',
        answer: (
          <ul className="space-y-2">
            <li>
              <strong className="text-[#1A2433]">Pour le collaborateur :</strong>{' '}
              mieux se situer, prendre conscience de son état et être orienté
              vers des ressources adaptées.
            </li>
            <li>
              <strong className="text-[#1A2433]">Pour l'entreprise :</strong>{' '}
              avoir une vision globale et anonymisée de la santé mentale des
              équipes, afin d'orienter les actions de prévention.
            </li>
          </ul>
        ),
      },
      {
        question: 'Les RH ont-elles accès aux réponses individuelles ?',
        answer: (
          <>
            <p>
              <strong className="text-[#1A2433]">Non.</strong> Aucune donnée
              individuelle n'est accessible aux RH ou aux managers.
            </p>
            <p className="mt-2">
              Seuls des résultats agrégés et anonymisés peuvent être partagés
              au niveau collectif.
            </p>
          </>
        ),
      },
    ],
  },
  {
    id: 'librairie',
    title: 'Librairie de contenus',
    description: 'Articles, vidéos, exercices accessibles 24/7.',
    icon: <BookOpen className="h-4 w-4" />,
    color: 'var(--status-info)',
    colorBg: 'var(--status-info-bg)',
    items: [
      {
        question: 'Qu\'est-ce que la librairie teale ?',
        answer: (
          <>
            <p>
              Une bibliothèque de ressources digitales accessibles 24/7,
              comprenant :
            </p>
            <ul className="mt-2 list-disc list-inside space-y-0.5">
              <li>des articles,</li>
              <li>des exercices pratiques,</li>
              <li>des vidéos et outils concrets.</li>
            </ul>
            <p className="mt-2">
              Les contenus couvrent des thématiques comme le stress, le
              sommeil, les émotions, la charge mentale, l'équilibre vie pro /
              vie perso, la confiance, etc.
            </p>
          </>
        ),
      },
      {
        question: 'Les collaborateurs sont-ils obligés de suivre ces contenus ?',
        answer: (
          <p>
            <strong className="text-[#1A2433]">Non.</strong> L'accès est libre
            et autonome. Chacun avance à son rythme, selon ses besoins et ses
            envies.
          </p>
        ),
      },
    ],
  },
  {
    id: 'psychologues',
    title: 'Psychologues & accompagnement',
    description: 'Comment se déroulent les rendez-vous, en toute confidentialité.',
    icon: <Users className="h-4 w-4" />,
    color: '#7C4DBE',
    colorBg: '#EEE5F8',
    items: [
      {
        question: 'Les collaborateurs peuvent-ils parler à un professionnel ?',
        answer: (
          <p>
            <strong className="text-[#1A2433]">Oui.</strong> Les collaborateurs
            peuvent prendre rendez-vous avec un psychologue, en toute
            confidentialité, directement via la plateforme.
          </p>
        ),
      },
      {
        question: 'Comment se déroulent les rendez-vous ?',
        answer: (
          <ul className="list-disc list-inside space-y-0.5">
            <li>En visio ou par téléphone</li>
            <li>Sur des créneaux adaptés aux contraintes professionnelles</li>
            <li>Avec des psychologues formés aux enjeux du monde du travail</li>
          </ul>
        ),
      },
      {
        question: 'Les RH sont-elles informées de ces rendez-vous ?',
        answer: (
          <p>
            <strong className="text-[#1A2433]">Non.</strong> Aucune information
            individuelle n'est partagée : ni le motif, ni le contenu, ni
            l'identité des personnes accompagnées.
          </p>
        ),
      },
    ],
  },
  {
    id: 'engagement',
    title: 'Engagement des collaborateurs',
    description: 'Leviers RH pour faire vivre teale au quotidien.',
    icon: <MessageCircle className="h-4 w-4" />,
    color: 'var(--status-notice)',
    colorBg: 'var(--status-notice-bg)',
    items: [
      {
        question: 'Comment inciter les collaborateurs à utiliser teale ?',
        answer: (
          <>
            <p>Les leviers les plus efficaces sont :</p>
            <ul className="mt-2 list-disc list-inside space-y-0.5">
              <li>une communication RH simple et régulière,</li>
              <li>le relais managérial,</li>
              <li>des temps collectifs (ateliers, webinars, temps de sensibilisation).</li>
            </ul>
            <p className="mt-2">
              Les équipes teale accompagnent les RH sur ces sujets avec des
              kits de communication clés en main.
            </p>
          </>
        ),
      },
      {
        question: 'L\'utilisation de teale est-elle obligatoire ?',
        answer: (
          <p>
            <strong className="text-[#1A2433]">Non.</strong> L'usage repose sur
            le volontariat. Cette liberté est essentielle pour garantir
            l'engagement et la confiance des collaborateurs.
          </p>
        ),
      },
    ],
  },
  {
    id: 'confidentialite',
    title: 'Confidentialité & données',
    description: 'RGPD, sécurité, anonymat — les garanties teale.',
    icon: <Shield className="h-4 w-4" />,
    color: 'var(--teale-ink)',
    colorBg: 'var(--teale-bg)',
    items: [
      {
        question: 'Les données sont-elles confidentielles ?',
        answer: (
          <>
            <p>
              <strong className="text-[#1A2433]">Oui.</strong> La confidentialité
              est un pilier fondamental de teale.
            </p>
            <p className="mt-2">
              Les données individuelles sont strictement personnelles et
              sécurisées.
            </p>
          </>
        ),
      },
      {
        question: 'teale est-elle conforme au RGPD ?',
        answer: (
          <p>
            <strong className="text-[#1A2433]">Oui.</strong> teale est pleinement
            conforme au RGPD, avec des standards élevés de sécurité et de
            protection des données de santé.
          </p>
        ),
      },
    ],
  },
]

const TOTAL_QUESTIONS = SECTIONS.reduce((s, sec) => s + sec.items.length, 0)

export default function PortalFAQ() {
  const [search, setSearch] = useState('')
  const [openId, setOpenId] = useState<string | null>('teale:0')
  const { profile, initials } = useCsmProfile()

  // Filtrage par recherche (sur question + texte de la réponse approximé via stringify)
  const filteredSections = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return SECTIONS
    return SECTIONS
      .map((sec) => {
        const items = sec.items.filter((it) => {
          if (it.question.toLowerCase().includes(q)) return true
          // approx — answer est React.ReactNode ; on inspecte son rendu sérialisé sommairement
          return matchReactNode(it.answer, q)
        })
        return { ...sec, items }
      })
      .filter((sec) => sec.items.length > 0)
  }, [search])

  const totalMatches = filteredSections.reduce((s, sec) => s + sec.items.length, 0)

  function toggle(id: string) {
    setOpenId((prev) => (prev === id ? null : id))
  }

  return (
    <div className="animate-fade-in space-y-6 pb-10">
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="rounded-teale-lg p-6 md:p-8 relative overflow-hidden bg-white border border-teale-border">
        <div
          className="absolute -top-12 -right-12 w-56 h-56 rounded-full opacity-30 blur-3xl pointer-events-none"
          style={{ background: 'var(--teale-gradient)' }}
        />
        <div className="relative">
          <div className="flex items-start gap-4 flex-wrap">
            <div
              className="w-14 h-14 rounded-2xl grid place-items-center text-3xl flex-shrink-0"
              style={{ background: 'var(--teale-gradient)' }}
            >
              💬
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted mb-1">
                FAQ RH · {SECTIONS.length} sections · {TOTAL_QUESTIONS} questions
              </p>
              <h1 className="font-display font-semibold text-[28px] tracking-[-0.01em] text-[#1A2433] leading-tight flex items-center gap-2">
                <HelpCircle className="h-7 w-7 text-[#1A2433]" />
                Tout pour déployer teale
              </h1>
              <p className="text-[14px] text-ink-soft mt-2 max-w-2xl">
                Les réponses aux questions que vos équipes RH se posent : santé
                mentale, indice, librairie, psychologues, confidentialité.
              </p>
            </div>
          </div>

          {/* Search */}
          <div className="relative mt-5 max-w-xl">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted" />
            <Input
              type="search"
              className="pl-10 rounded-full bg-white border-teale-border h-[44px]"
              placeholder="Rechercher une question…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Rechercher dans la FAQ"
            />
            {search && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-ink-muted">
                {totalMatches} résultat{totalMatches !== 1 ? 's' : ''}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* ── Chips d'ancres (jumper) ───────────────────────────────────────── */}
      {!search && (
        <div className="flex gap-1.5 flex-wrap">
          {SECTIONS.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-semibold bg-white border border-teale-border text-ink-soft hover:border-teale-border-strong hover:text-[#1A2433] transition-all"
            >
              <span
                className="w-5 h-5 rounded-md grid place-items-center"
                style={{ background: sec.colorBg, color: sec.color }}
                aria-hidden
              >
                {sec.icon}
              </span>
              {sec.title}
              <span className="text-[10px] text-ink-muted">{sec.items.length}</span>
            </a>
          ))}
        </div>
      )}

      {/* ── Sections ─────────────────────────────────────────────────────── */}
      {filteredSections.length === 0 ? (
        <div className="bg-white border border-teale-border rounded-teale p-10 text-center">
          <Search className="h-10 w-10 mx-auto text-ink-muted mb-3" />
          <p className="font-display font-semibold text-lg text-[#1A2433]">
            Aucune question ne correspond à « {search} ».
          </p>
          <p className="text-sm text-ink-muted mt-1">
            Essayez un autre mot-clé, ou contactez votre CSM en bas de page.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredSections.map((section) => (
            <section
              key={section.id}
              id={section.id}
              className="bg-white border border-teale-border rounded-teale overflow-hidden scroll-mt-6"
            >
              {/* Header section colorée */}
              <div
                className="flex items-start gap-3 px-5 py-4 border-b border-teale-border"
                style={{ background: section.colorBg }}
              >
                <div
                  className="w-10 h-10 rounded-xl grid place-items-center shrink-0"
                  style={{ background: 'white', color: section.color, border: `1px solid ${section.color}33` }}
                >
                  {section.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <h2
                    className="font-display font-semibold text-[17px] text-[#1A2433] leading-tight"
                  >
                    {section.title}
                  </h2>
                  <p className="text-[12.5px] text-ink-soft mt-0.5">{section.description}</p>
                </div>
                <span
                  className="text-[10.5px] font-bold uppercase tracking-wide px-2 py-1 rounded-full flex-shrink-0"
                  style={{ background: 'white', color: section.color }}
                >
                  {section.items.length} question{section.items.length > 1 ? 's' : ''}
                </span>
              </div>

              {/* Vidéo (section teale uniquement) */}
              {section.videoUrl && (
                <div className="px-5 pt-5">
                  <div className="relative aspect-video rounded-xl overflow-hidden border border-teale-border bg-[#1A2433]">
                    <iframe
                      src={section.videoUrl}
                      title={`Présentation ${section.title}`}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="absolute inset-0 w-full h-full"
                    />
                  </div>
                  <p className="text-[11px] text-ink-muted mt-2 flex items-center gap-1.5">
                    <Play className="h-3 w-3" />
                    Vidéo de présentation à partager avec vos équipes
                  </p>
                </div>
              )}

              {/* Items accordion */}
              <div className="divide-y divide-teale-border">
                {section.items.map((item, i) => {
                  const itemId = `${section.id}:${i}`
                  const isOpen = openId === itemId
                  return (
                    <div key={itemId} className={cn(isOpen && 'bg-cream/40')}>
                      <button
                        type="button"
                        onClick={() => toggle(itemId)}
                        className="w-full flex items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-cream transition-colors"
                        aria-expanded={isOpen}
                      >
                        <span className="font-semibold text-[14px] text-[#1A2433] leading-snug">
                          {item.question}
                        </span>
                        <div
                          className="w-7 h-7 rounded-full grid place-items-center flex-shrink-0 transition-all"
                          style={
                            isOpen
                              ? { background: section.color, color: 'white' }
                              : { background: section.colorBg, color: section.color }
                          }
                        >
                          <ChevronDown
                            className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')}
                          />
                        </div>
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 pt-1 text-[13.5px] text-ink-soft leading-relaxed border-l-[3px] ml-5"
                             style={{ borderLeftColor: section.color }}>
                          <div className="pl-4">{item.answer}</div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* ── Bottom contact CSM card ──────────────────────────────────────── */}
      <section
        className="rounded-teale-lg p-6 relative overflow-hidden bg-[#1A2433] text-white"
      >
        <div
          className="absolute -bottom-16 -right-12 w-60 h-60 rounded-full opacity-40 blur-3xl pointer-events-none"
          style={{ background: 'var(--teale-gradient)' }}
        />
        <div className="relative grid grid-cols-1 sm:grid-cols-[auto_1fr_auto] gap-4 items-center">
          <div
            className="w-14 h-14 rounded-full grid place-items-center text-white font-display font-bold text-[16px] flex-shrink-0 overflow-hidden"
            style={{ background: 'var(--teale-gradient)' }}
          >
            {profile.photo
              ? <img src={profile.photo} alt={profile.fullName} className="w-full h-full object-cover" />
              : initials}
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/70">
              Une question qui n'est pas dans la FAQ ?
            </p>
            <h3 className="font-display font-semibold text-[18px] leading-tight mt-1">
              Votre CSM teale, {profile.fullName}, est là pour vous accompagner.
            </h3>
            {profile.email && (
              <p className="text-[12.5px] text-white/75 mt-1 flex items-center gap-1.5">
                <Mail className="h-3.5 w-3.5" />
                {profile.email}
              </p>
            )}
          </div>
          {profile.email && (
            <a
              href={`mailto:${profile.email}`}
              className="bg-white text-[#1A2433] rounded-full px-4 py-2.5 text-[13px] font-semibold hover:bg-cream transition-colors inline-flex items-center gap-1.5 flex-shrink-0 justify-self-start sm:justify-self-end"
            >
              Envoyer un message
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
          )}
        </div>
      </section>
    </div>
  )
}

// ─── Helpers ──────────────────────────────────────────────────────────────

/** Recherche approximative dans un ReactNode : extrait les chaînes brutes. */
function matchReactNode(node: React.ReactNode, q: string): boolean {
  if (node == null || node === false || node === true) return false
  if (typeof node === 'string') return node.toLowerCase().includes(q)
  if (typeof node === 'number') return String(node).toLowerCase().includes(q)
  if (Array.isArray(node)) return node.some((n) => matchReactNode(n, q))
  if (typeof node === 'object' && 'props' in node) {
    const props = (node as { props?: { children?: React.ReactNode } }).props
    if (props && 'children' in props) return matchReactNode(props.children, q)
  }
  return false
}
