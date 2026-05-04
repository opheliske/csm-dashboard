import { useState } from 'react'
import { HelpCircle, ChevronDown, Play, Sparkles, Heart, Activity, BookOpen, Users, MessageCircle, Shield } from 'lucide-react'
import { cn } from '../../lib/utils'

// =============================================================================
// FAQ RH — page d'accompagnement à destination des RH côté portail client
// =============================================================================

interface FAQItem {
  question: string
  answer: React.ReactNode
}

interface FAQSection {
  id: string
  title: string
  icon: React.ReactNode
  description?: string
  videoUrl?: string
  items: FAQItem[]
}

const SECTIONS: FAQSection[] = [
  {
    id: 'teale',
    title: 'teale',
    icon: <Sparkles className="h-4 w-4" />,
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
    icon: <Heart className="h-4 w-4" />,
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
    icon: <Activity className="h-4 w-4" />,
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
    icon: <BookOpen className="h-4 w-4" />,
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
    title: 'Psychologues et accompagnement individuel',
    icon: <Users className="h-4 w-4" />,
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
    icon: <MessageCircle className="h-4 w-4" />,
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
    icon: <Shield className="h-4 w-4" />,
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

export default function PortalFAQ() {
  // Premier item de la première section ouvert par défaut
  const [openId, setOpenId] = useState<string | null>(`teale:0`)

  function toggle(id: string) {
    setOpenId((prev) => (prev === id ? null : id))
  }

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433] flex items-center gap-2">
          <HelpCircle className="h-6 w-6 text-[#1A2433]" />
          FAQ RH
        </h2>
        <p className="text-[12.5px] text-ink-muted mt-0.5">
          Tout pour déployer teale auprès de vos collaborateurs
        </p>
      </div>

      {/* Sections */}
      <div className="space-y-4">
        {SECTIONS.map((section) => (
          <section
            key={section.id}
            className="bg-white border border-teale-border rounded-teale overflow-hidden"
          >
            {/* Header section */}
            <div className="flex items-center gap-3 px-5 py-4 border-b border-teale-border bg-cream">
              <div
                className="w-9 h-9 rounded-xl grid place-items-center text-[#1A2433] shrink-0"
                style={{ background: 'var(--teale-gradient-soft)' }}
              >
                {section.icon}
              </div>
              <h3 className="font-display font-semibold text-base text-[#1A2433]">
                {section.title}
              </h3>
            </div>

            {/* Vidéo (section teale uniquement) */}
            {section.videoUrl && (
              <div className="px-5 pt-5">
                <div className="relative aspect-video rounded-xl overflow-hidden border border-teale-border bg-[#1A2433]">
                  <iframe
                    src={section.videoUrl}
                    title="Présentation teale"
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
                  <div key={itemId}>
                    <button
                      type="button"
                      onClick={() => toggle(itemId)}
                      className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left hover:bg-cream transition-colors"
                      aria-expanded={isOpen}
                    >
                      <span className="font-medium text-[14px] text-[#1A2433]">
                        {item.question}
                      </span>
                      <ChevronDown
                        className={cn(
                          'h-4 w-4 text-ink-muted shrink-0 transition-transform',
                          isOpen && 'rotate-180'
                        )}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 text-[13.5px] text-ink-soft leading-relaxed">
                        {item.answer}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </section>
        ))}
      </div>

      {/* CTA contact CSM */}
      <div
        className="rounded-teale p-6 relative overflow-hidden"
        style={{ background: 'var(--teale-gradient-soft)' }}
      >
        <div className="relative">
          <p className="font-display font-semibold text-lg text-[#1A2433]">
            Une question qui n'est pas dans la FAQ ?
          </p>
          <p className="text-[13.5px] text-ink-soft mt-1">
            Votre CSM Teale est là pour vous accompagner. N'hésitez pas à le
            contacter directement.
          </p>
        </div>
      </div>
    </div>
  )
}
