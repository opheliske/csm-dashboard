import { AlertCircle, Phone, Heart, ShieldAlert, MessageCircle, ArrowUpRight } from 'lucide-react'

// =============================================================================
// PortalUrgence — quoi faire en cas d'urgence avec un salarié
// + prestations Teale associées
// =============================================================================

interface UrgencyCard {
  level: 'critical' | 'high' | 'medium'
  icon: React.ReactNode
  title: string
  signals: string[]
  actions: string[]
  tealePrestation: string
}

const URGENCY_CARDS: UrgencyCard[] = [
  {
    level: 'critical',
    icon: <ShieldAlert className="h-5 w-5" />,
    title: 'Risque suicidaire ou pour la vie',
    signals: [
      "Le collaborateur évoque clairement l'envie de mettre fin à ses jours",
      "Comportements alarmants soudains : rupture, isolement total, dons d'objets",
      "État de détresse aiguë avec mise en danger immédiate",
    ],
    actions: [
      "Appelez le 15 (SAMU) si la personne est en danger immédiat",
      "Ne laissez pas la personne seule",
      "Contactez votre CSM Teale en parallèle pour activer une prise en charge psy d'urgence",
    ],
    tealePrestation:
      "Ligne psy d'urgence Teale 24/7 — un psychologue peut prendre la personne en charge dans l'heure, en visio ou téléphone.",
  },
  {
    level: 'high',
    icon: <Heart className="h-5 w-5" />,
    title: 'Détresse aiguë / burn-out',
    signals: [
      "Pleurs au bureau, état d'épuisement extrême, troubles physiques (insomnies, perte de poids)",
      "Crise d'angoisse, attaque de panique au travail",
      "Verbalisation d'un mal-être profond et durable",
    ],
    actions: [
      "Mettre la personne au calme, lui proposer de l'eau, écouter sans juger",
      "Si crise aiguë : appeler le médecin du travail ou le 3114 (Numéro national de prévention du suicide, 24/7, gratuit)",
      "Orienter vers une consultation Teale dans les 48h",
    ],
    tealePrestation:
      "RDV psychologue Teale en moins de 48h, en confidentiel total. Le collaborateur prend rendez-vous via son espace Teale.",
  },
  {
    level: 'high',
    icon: <AlertCircle className="h-5 w-5" />,
    title: 'Violence ou harcèlement au travail',
    signals: [
      'Témoignage de violences physiques, verbales, sexuelles ou morales',
      "Conflits répétés avec un manager ou un collègue",
      "Discrimination, mise à l'écart organisée",
    ],
    actions: [
      "Recueillir les faits par écrit (date, lieu, témoins, paroles)",
      "Activer la procédure interne RH (référent harcèlement, CSE)",
      "Saisir l'inspection du travail si nécessaire",
      "Proposer un soutien psy Teale au collaborateur concerné",
    ],
    tealePrestation:
      "Cellule d'écoute confidentielle Teale + accompagnement psy spécialisé sur les violences au travail.",
  },
  {
    level: 'medium',
    icon: <MessageCircle className="h-5 w-5" />,
    title: 'Signes de mal-être diffus',
    signals: [
      "Baisse de motivation prolongée, isolement",
      "Performance en chute, absences répétées",
      "Changement notable de comportement",
    ],
    actions: [
      "Proposer un échange en 1-1 dans un cadre informel",
      "Rappeler l'existence des services Teale (anonymes, gratuits pour le collab)",
      "Suggérer un atelier collectif sur le sujet via votre CSM",
    ],
    tealePrestation:
      "Auto-questionnaire Teale (anonyme), bibliothèque de contenus, et possibilité d'un atelier collectif (« Stress », « Sommeil & énergie »…).",
  },
]

const HOTLINES = [
  { label: 'SAMU (urgence vitale)', number: '15', desc: '24/7 — gratuit' },
  { label: 'Numéro national de prévention du suicide', number: '3114', desc: '24/7 — gratuit, anonyme' },
  { label: 'Violences Femmes Info', number: '3919', desc: '24/7 — gratuit, anonyme' },
  { label: 'Pompiers', number: '18', desc: '24/7 — gratuit' },
]

const LEVEL_CONFIG: Record<UrgencyCard['level'], { label: string; pillTone: 'risk' | 'notice' | 'info' }> = {
  critical: { label: 'Urgence vitale',     pillTone: 'risk' },
  high:     { label: 'Urgence forte',      pillTone: 'notice' },
  medium:   { label: 'Vigilance',          pillTone: 'info' },
}

export default function PortalUrgence() {
  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div>
        <h2 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433] flex items-center gap-2">
          <AlertCircle className="h-6 w-6 text-status-risk" />
          Urgence · que faire avec un salarié en difficulté ?
        </h2>
        <p className="text-[12.5px] text-ink-muted mt-0.5">
          Repères pour identifier une situation, agir vite, et activer les bonnes ressources Teale.
        </p>
      </div>

      {/* Banner critique */}
      <div className="bg-status-risk-bg border border-status-risk rounded-teale p-5 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-status-risk grid place-items-center text-white shrink-0">
          <ShieldAlert className="h-5 w-5" />
        </div>
        <div className="flex-1">
          <p className="font-display font-semibold text-base text-status-risk">
            En cas de danger immédiat, appelez le <a href="tel:15" className="underline">15</a> ou le <a href="tel:3114" className="underline">3114</a>.
          </p>
          <p className="text-[13px] text-status-risk/85 mt-1">
            Ne laissez jamais une personne en détresse aiguë seule. La sécurité passe avant tout.
          </p>
        </div>
      </div>

      {/* 4 niveaux d'urgence */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {URGENCY_CARDS.map((card, i) => (
          <UrgencyCardItem key={i} card={card} />
        ))}
      </div>

      {/* Numéros utiles */}
      <section className="bg-white border border-teale-border rounded-teale p-6">
        <h3 className="font-display font-semibold text-base text-[#1A2433] mb-4 flex items-center gap-2">
          <Phone className="h-4 w-4 text-[#1A2433]" />
          Numéros utiles · 24/7
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {HOTLINES.map((h) => (
            <a
              key={h.number}
              href={`tel:${h.number}`}
              className="flex items-center gap-3 p-3 rounded-xl border border-teale-border hover:border-[#1A2433] transition-colors"
            >
              <div className="w-12 h-12 rounded-xl grid place-items-center font-display font-bold text-lg text-white shrink-0 bg-[#1A2433]">
                {h.number}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-[13px] text-[#1A2433]">{h.label}</div>
                <div className="text-[11.5px] text-ink-muted">{h.desc}</div>
              </div>
              <Phone className="h-4 w-4 text-ink-muted shrink-0" />
            </a>
          ))}
        </div>
      </section>

      {/* CTA contact CSM */}
      <div
        className="rounded-teale p-6 relative overflow-hidden"
        style={{ background: 'var(--teale-gradient-soft)' }}
      >
        <div className="relative">
          <p className="font-display font-semibold text-lg text-[#1A2433]">
            Une situation que vous gérez en interne ?
          </p>
          <p className="text-[13.5px] text-ink-soft mt-1">
            Votre CSM Teale est joignable pour activer rapidement les ressources adaptées
            (RDV psy d'urgence, atelier de soutien, cellule d'écoute…).
          </p>
        </div>
      </div>
    </div>
  )
}

// =============================================================================
// Sous-composant : carte d'un niveau d'urgence
// =============================================================================

function UrgencyCardItem({ card }: { card: UrgencyCard }) {
  const cfg = LEVEL_CONFIG[card.level]
  return (
    <article className="bg-white border border-teale-border rounded-teale overflow-hidden">
      {/* Header */}
      <div
        className={
          card.level === 'critical'
            ? 'border-l-[3px] border-l-status-risk px-5 py-4 border-b border-teale-border'
            : card.level === 'high'
            ? 'border-l-[3px] border-l-status-notice px-5 py-4 border-b border-teale-border'
            : 'border-l-[3px] border-l-status-info px-5 py-4 border-b border-teale-border'
        }
      >
        <div className="flex items-start gap-3">
          <div
            className={
              card.level === 'critical'
                ? 'w-9 h-9 rounded-xl grid place-items-center text-status-risk bg-status-risk-bg shrink-0'
                : card.level === 'high'
                ? 'w-9 h-9 rounded-xl grid place-items-center text-status-notice bg-status-notice-bg shrink-0'
                : 'w-9 h-9 rounded-xl grid place-items-center text-status-info bg-status-info-bg shrink-0'
            }
          >
            {card.icon}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className={`status-pill ${cfg.pillTone}`}>
                <span className="dot" />
                {cfg.label}
              </span>
            </div>
            <h3 className="font-display font-semibold text-[15px] text-[#1A2433] leading-tight">
              {card.title}
            </h3>
          </div>
        </div>
      </div>

      <div className="px-5 py-4 space-y-4">
        {/* Signaux */}
        <div>
          <h4 className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold mb-2">
            Signaux d'alerte
          </h4>
          <ul className="space-y-1 text-[13px] text-ink-soft">
            {card.signals.map((s, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-ink-muted shrink-0">·</span>
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Actions */}
        <div>
          <h4 className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold mb-2">
            À faire
          </h4>
          <ol className="space-y-1.5 text-[13px] text-[#1A2433]">
            {card.actions.map((a, i) => (
              <li key={i} className="flex gap-2">
                <span
                  className="w-[18px] h-[18px] rounded-full bg-[#1A2433] text-white text-[10px] font-bold grid place-items-center shrink-0 mt-0.5"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <span className="leading-relaxed">{a}</span>
              </li>
            ))}
          </ol>
        </div>

        {/* Prestation Teale */}
        <div className="bg-cream rounded-xl p-3 border-l-[3px] border-[#1A2433]">
          <div className="flex items-start gap-2">
            <ArrowUpRight className="h-4 w-4 text-[#1A2433] shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-[10px] uppercase tracking-[0.08em] font-bold text-[#1A2433] mb-1">
                Prestation Teale
              </p>
              <p className="text-[12.5px] text-ink-soft leading-relaxed">
                {card.tealePrestation}
              </p>
            </div>
          </div>
        </div>
      </div>
    </article>
  )
}
