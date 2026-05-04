import { Mail, Phone } from 'lucide-react'
import { cn } from '../../lib/utils'
import { computeInitials } from './ClientLogo'
import type { Contact } from '../../types'

// =============================================================================
// ContactsRow — bloc 3 cellules (DRH / CEO / Référent bien-être)
// Chaque contact : avatar initiales + nom + rôle + actions email/tél
// =============================================================================

interface ContactsRowProps {
  contacts: Contact[]
}

export function ContactsRow({ contacts }: ContactsRowProps) {
  if (contacts.length === 0) return null
  return (
    <div
      className="grid border-b border-teale-border bg-white"
      style={{ gridTemplateColumns: `repeat(${contacts.length}, 1fr)` }}
    >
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

function getRoleLabel(contact: Contact): string {
  const parts: string[] = [contact.role]
  if (contact.isPrimary) parts.push('Référente')
  if (contact.isSponsor) parts.push('Sponsor')
  return parts.join(' · ')
}
