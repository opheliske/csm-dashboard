import { Link } from 'react-router-dom'
import { Mail, Phone } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'
import { cn } from '../../lib/utils'
import type { Client, Contact } from '../../types'
import {
  getCardStatus,
  getStatusPills,
  getMetaItems,
  getContextualCTA,
  getFormule,
  getModules,
  getPastActions,
  getUpcomingActions,
  getUpsellDisplay,
  type ActionItem,
} from '../../lib/clientPresentation'

// =============================================================================
// Helpers (locaux à la card)
// =============================================================================

function computeInitials(name: string): string {
  return name
    .split(/\s+/)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
    .slice(0, 2)
}

function getRoleLabel(contact: Contact): string {
  const parts: string[] = [contact.role]
  if (contact.isPrimary) parts.push('Référente')
  if (contact.isSponsor) parts.push('Sponsor')
  return parts.join(' · ')
}

// =============================================================================
// ClientCard — carte enrichie d'un compte client (Phase 2)
// Zones empilées : header (logo + nom + pills + CTA)
//                  ↓ bandeau financier (4 cellules)
//                  ↓ bandeau produits (formule + modules)
//                  ↓ bandeau upsell (conditionnel)
//                  ↓ bloc contacts (3 cellules)
//                  ↓ timeline 2 colonnes
// =============================================================================

interface ClientCardProps {
  client: Client
}

export function ClientCard({ client }: ClientCardProps) {
  const status = getCardStatus(client)
  const pills = getStatusPills(client)
  const meta = getMetaItems(client)
  const cta = getContextualCTA(client)
  const formule = getFormule(client)
  const modules = getModules(client)
  const pastActions = getPastActions(client)
  const upcomingActions = getUpcomingActions(client)
  const upsell = getUpsellDisplay(client)
  const contacts = (client.contacts ?? []).slice(0, 3)

  return (
    <article
      className={cn(
        'account-card bg-white border border-teale-border rounded-teale mb-3 overflow-hidden transition-all hover:shadow-teale hover:border-teale-border-strong',
        status
      )}
    >
      {/* ── Zone 1 : Header ─────────────────────────────────────────────────── */}
      <div className="grid grid-cols-[auto_1fr_auto] gap-3.5 items-center px-[18px] py-4">
        <ClientLogo client={client} />

        <div className="min-w-0">
          <div className="flex items-center gap-2.5 mb-0.5 flex-wrap">
            <Link
              to={`/client/${client.id}`}
              className="font-semibold text-[15.5px] tracking-[-0.005em] text-[#1A2433] hover:underline"
            >
              {client.nom}
            </Link>
            {pills.map((p, i) => (
              <span key={i} className={cn('status-pill', p.tone)}>
                <span className="dot" />
                {p.label}
              </span>
            ))}
          </div>
          <div className="text-xs text-ink-muted flex gap-2 items-center flex-wrap">
            {meta.map((m, i) => (
              <span key={i} className="flex items-center gap-2">
                {i > 0 && <span className="w-[3px] h-[3px] bg-ink-muted rounded-full opacity-50" />}
                <span>{m}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-end gap-1.5">
          <Link to={`/client/${client.id}`} className="teale-cta">
            {cta.label}
          </Link>
          {cta.sub && (
            <span className={cn('text-[11px] font-medium', cta.subUrgent ? 'text-status-risk font-semibold' : 'text-ink-muted')}>
              {cta.sub}
            </span>
          )}
        </div>
      </div>

      {/* ── Zone 2 : Bandeau financier (4 cellules) ─────────────────────────── */}
      <FinancialBanner client={client} />

      {/* ── Zone 3 : Bandeau Produits ───────────────────────────────────────── */}
      <div className="flex items-center gap-2.5 px-[18px] py-3 bg-cream border-t border-teale-border flex-wrap">
        <span className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold mr-1">
          Produits
        </span>

        <FormulePill client={client} />

        <span className="w-px h-4 bg-teale-border-strong mx-1" />

        <span className={cn('module-pill', modules.joy ? 'on' : 'off')}>JOY déployé</span>
        <span className={cn('module-pill', modules.callOrientation ? 'on' : 'off')}>Call orientation</span>
        <span className={cn('module-pill', modules.pulse ? 'on' : 'off')}>Pulse</span>
      </div>

      {/* ── Zone 4 : Bandeau Upsell (conditionnel) ──────────────────────────── */}
      {upsell && (
        <div
          className="flex items-center gap-3 px-[18px] py-3 border-t border-teale-border text-[13px]"
          style={{ background: 'linear-gradient(90deg, rgba(47,143,92,0.08), rgba(47,143,92,0.02))' }}
        >
          <div className="w-7 h-7 rounded-lg bg-status-run-bg text-status-run grid place-items-center text-sm flex-shrink-0">
            ↗
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[11px] uppercase tracking-[0.06em] text-status-run font-bold mb-0.5">
              {upsell.title}
            </div>
            <div className="text-[12.5px] text-ink-soft">{upsell.detail}</div>
            <div className="w-20 h-1 bg-status-run-bg/60 rounded-full overflow-hidden mt-1.5">
              <div
                className="h-full bg-status-run rounded-full transition-all"
                style={{ width: `${(upsell.stage / 4) * 100}%` }}
              />
            </div>
            <div className="text-[10.5px] text-status-run font-semibold mt-1">
              Étape {upsell.stage}/4 · {upsell.stageLabel}
            </div>
          </div>
          <div className="text-right">
            <div className="font-display text-[22px] font-semibold text-status-run leading-none tracking-[-0.02em]">
              +{upsell.amountKEur} k€
            </div>
            <div className="text-[10.5px] text-status-run font-semibold mt-0.5">
              {upsell.period}
            </div>
          </div>
        </div>
      )}

      {/* ── Zone 5 : Contacts (3 cellules) ──────────────────────────────────── */}
      {contacts.length > 0 && <ContactsRow contacts={contacts} />}

      {/* ── Zone 6 : Timeline ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-2 border-t border-teale-border">
        <ActivityCol label="← 3 dernières actions" items={pastActions} variant="past" />
        <div className="md:border-l border-teale-border md:border-t-0 border-t">
          <ActivityCol label="Prochaines actions →" items={upcomingActions} variant="future" />
        </div>
      </div>
    </article>
  )
}

// =============================================================================
// Sous-composants
// =============================================================================

function ClientLogo({ client }: { client: Client }) {
  if (client.logo) {
    return (
      <img
        src={client.logo}
        alt={`Logo ${client.nom}`}
        className="w-14 h-14 rounded-[14px] object-cover border border-teale-border flex-shrink-0 bg-white"
        onError={(e) => {
          (e.target as HTMLImageElement).style.display = 'none'
        }}
      />
    )
  }
  // Fallback : initiales sur fond gradient doux
  const initials = computeInitials(client.nom)
  return (
    <div
      className="w-14 h-14 rounded-[14px] grid place-items-center font-display font-semibold text-[18px] text-[#1A2433] flex-shrink-0"
      style={{ background: 'var(--teale-gradient-soft)' }}
      aria-label={`Initiales ${client.nom}`}
    >
      {initials}
    </div>
  )
}

function FinancialBanner({ client }: { client: Client }) {
  const arrK = client.arr != null ? Math.round(client.arr / 1000) : null
  const lic = client.licenses
  const licUsedPct = lic && lic.total > 0 ? Math.round((lic.used / lic.total) * 100) : null
  const tk = client.tokens
  const tkRemaining = tk ? tk.allocated - tk.consumed : null
  const tkPctRemaining = tk && tk.allocated > 0 ? (tk.allocated - tk.consumed) / tk.allocated : null
  const tkWarn = tkPctRemaining != null && tkPctRemaining < 0.25 && tk!.allocated > 0
  const activationCount =
    client.activationRate != null
      ? Math.round((client.activationRate / 100) * client.nbCollaborateurs)
      : null

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 bg-cream border-t border-teale-border">
      {/* ARR */}
      <FinCell
        label="ARR"
        value={arrK != null ? `${arrK} k€` : '—'}
        sub="contrat annuel"
      />
      {/* Licences */}
      <FinCell
        label="Licences"
        value={lic ? `${lic.used.toLocaleString('fr-FR')} / ${lic.total.toLocaleString('fr-FR')}` : '—'}
        sub={licUsedPct != null ? `${licUsedPct} % utilisées` : undefined}
      />
      {/* Tokens */}
      <FinCell
        label={tk?.unit === 'tokens' ? 'Tokens' : 'Tokens (LT)'}
        value={
          tk && tk.allocated > 0
            ? `${tk.consumed.toLocaleString('fr-FR')} / ${tk.allocated.toLocaleString('fr-FR')}`
            : '—'
        }
        sub={
          tk && tk.allocated > 0
            ? tkWarn
              ? `${tkRemaining?.toLocaleString('fr-FR')} ${tk.unit} · à recharger`
              : `${Math.round(((tkRemaining ?? 0) / tk.allocated) * 100)} % restants`
            : 'aucun token contractuel'
        }
        valueClass={tkWarn ? 'text-status-notice' : undefined}
      />
      {/* Activation */}
      <FinCell
        label="Activation"
        value={client.activationRate != null ? `${client.activationRate} %` : '—'}
        sub={activationCount != null ? `${activationCount} collab. actifs` : undefined}
      />
    </div>
  )
}

function FinCell({ label, value, sub, valueClass }: {
  label: string
  value: string
  sub?: string
  valueClass?: string
}) {
  return (
    <div className="px-[18px] py-3 border-r border-teale-border last:border-r-0">
      <div className="text-[10px] uppercase tracking-[0.06em] text-ink-muted font-bold mb-1">
        {label}
      </div>
      <div className={cn('font-display text-[20px] font-semibold leading-none tracking-[-0.01em] text-[#1A2433]', valueClass)}>
        {value}
      </div>
      {sub && (
        <div className="text-[11px] text-ink-muted mt-1">{sub}</div>
      )}
    </div>
  )
}

function FormulePill({ client }: { client: Client }) {
  const formule = getFormule(client)
  const lic = client.licenses
  const tk = client.tokens
  const tkPct = tk && tk.allocated > 0 ? Math.round((tk.consumed / tk.allocated) * 100) : null
  let demarrage: string | null = null
  try {
    demarrage = format(parseISO(client.dateDebutContrat), 'd MMM yyyy', { locale: fr })
  } catch {
    /* ignore */
  }

  return (
    <span className="formule-pill group relative cursor-help" tabIndex={0}>
      <span className="lab">Formule</span>
      {formule}
      <span className="ml-1.5 w-3.5 h-3.5 rounded-full bg-white/15 grid place-items-center text-[9px] font-bold italic">
        i
      </span>

      {/* Tooltip au survol */}
      <span
        role="tooltip"
        className="opacity-0 invisible translate-y-1 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-focus-visible:opacity-100 group-focus-visible:visible group-focus-visible:translate-y-0 transition-all absolute top-full left-0 mt-2 w-[280px] bg-[#1A2433] text-white p-3.5 rounded-xl shadow-teale text-[12px] font-normal not-italic z-30 pointer-events-none"
        style={{ fontFamily: 'inherit' }}
      >
        <span className="absolute -top-1.5 left-6 w-2.5 h-2.5 rotate-45 bg-[#1A2433]" />
        <span className="block font-display font-semibold text-[14px] mb-2">
          Formule {formule}
        </span>
        {lic && <TooltipRow label="Licences" value={`${lic.total.toLocaleString('fr-FR')} users`} />}
        {client.ltPerUser != null && (
          <TooltipRow label="LT par personne" value={`${client.ltPerUser} LT/an`} />
        )}
        {tk && tk.allocated > 0 && (
          <>
            <TooltipRow label={`Total ${tk.unit} alloués`} value={`${tk.allocated.toLocaleString('fr-FR')} ${tk.unit}`} />
            <TooltipRow
              label={`${tk.unit} consommés`}
              value={`${tk.consumed.toLocaleString('fr-FR')} ${tk.unit}${tkPct != null ? ` (${tkPct} %)` : ''}`}
            />
          </>
        )}
        {demarrage && <TooltipRow label="Démarrage" value={demarrage} />}
      </span>
    </span>
  )
}

function TooltipRow({ label, value }: { label: string; value: string }) {
  return (
    <span className="flex justify-between py-1 border-t border-white/10 first-of-type:border-t-0 first-of-type:pt-0 text-[12px]">
      <span className="text-white/70">{label}</span>
      <span className="font-display font-semibold">{value}</span>
    </span>
  )
}

function ContactsRow({ contacts }: { contacts: Contact[] }) {
  return (
    <div className="grid border-t border-teale-border" style={{ gridTemplateColumns: `repeat(${contacts.length}, 1fr)` }}>
      {contacts.map((contact, i) => (
        <ContactCell
          key={contact.id}
          contact={contact}
          isLast={i === contacts.length - 1}
        />
      ))}
    </div>
  )
}

function ContactCell({ contact, isLast }: { contact: Contact; isLast: boolean }) {
  const initials = computeInitials(contact.name)
  const roleLabel = getRoleLabel(contact)
  return (
    <div className={cn('flex items-center gap-2.5 px-[18px] py-3.5', !isLast && 'border-r border-teale-border')}>
      <div
        className="w-8 h-8 rounded-full grid place-items-center text-[11px] font-bold text-[#1A2433] flex-shrink-0"
        style={{ background: 'var(--teale-gradient-soft)' }}
      >
        {initials}
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-semibold text-[13px] text-[#1A2433] leading-tight truncate">
          {contact.name}
        </div>
        <div className={cn('text-[11px] truncate mt-0.5', contact.isPrimary ? 'text-[#1A2433] font-semibold' : 'text-ink-muted')}>
          {roleLabel}
        </div>
      </div>
      <div className="flex gap-1 flex-shrink-0">
        <a
          href={`mailto:${contact.email}`}
          className="w-[26px] h-[26px] rounded-md grid place-items-center text-ink-soft hover:bg-[#1A2433] hover:text-white transition-colors"
          aria-label={`Email ${contact.name}`}
          style={{ background: 'var(--teale-bg)' }}
        >
          <Mail className="h-3 w-3" />
        </a>
        {contact.phone && (
          <a
            href={`tel:${contact.phone.replace(/\s/g, '')}`}
            className="w-[26px] h-[26px] rounded-md grid place-items-center text-ink-soft hover:bg-[#1A2433] hover:text-white transition-colors"
            aria-label={`Appeler ${contact.name}`}
            style={{ background: 'var(--teale-bg)' }}
          >
            <Phone className="h-3 w-3" />
          </a>
        )}
      </div>
    </div>
  )
}

function ActivityCol({
  label,
  items,
  variant,
}: {
  label: string
  items: ActionItem[]
  variant: 'past' | 'future'
}) {
  return (
    <div className="px-[18px] py-3.5">
      <div className="text-[10px] uppercase tracking-[0.08em] text-ink-muted font-bold mb-2.5 flex items-center gap-1.5">
        {label}
      </div>
      {items.length === 0 ? (
        <div className="text-[12.5px] text-ink-muted italic">Aucune activité</div>
      ) : (
        items.map((item, i) => (
          <div key={i} className="grid grid-cols-[auto_1fr] gap-2.5 py-1 items-start text-[12.5px]">
            <div
              className={cn(
                'activity-bullet',
                variant === 'past' ? 'past' : item.priority === 'urgent' ? 'future-urgent' : item.priority === 'warn' ? 'future-warn' : 'future'
              )}
            />
            <div className="min-w-0">
              <div className="text-[#1A2433] font-medium leading-snug">{item.title}</div>
              <div className="text-[11.5px] text-ink-muted font-medium mt-0.5">{item.date}</div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}

