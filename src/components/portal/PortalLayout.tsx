import { NavLink, Outlet, useParams, Link } from 'react-router-dom'
import { Home, BookOpen, Library, ArrowLeft, HelpCircle, CalendarRange, Mail, Phone, LifeBuoy, MessageCircle } from 'lucide-react'
import { useClients } from '../../hooks/useClients'
import { useCsmProfile } from '../../hooks/useCsmProfile'
import { useToast } from '../../hooks/useToast'
import { useUnreadCountFor } from '../../features/chat/useClientChat'
import { ToastContainer } from '../ui/toast'
import { ToastContext } from '../layout/Layout'
import { JoyDrop } from '../JoyDrop'
import { cn } from '../../lib/utils'

const PORTAL_NAV = [
  { to: '',         label: 'Accueil',           icon: Home,          end: true },
  { to: 'planning', label: 'Planning',          icon: CalendarRange },
  { to: 'ateliers', label: 'Ateliers',          icon: BookOpen },
  { to: 'kits',     label: 'Knowledge Base RH', icon: Library },
  { to: 'messages', label: 'Messagerie',        icon: MessageCircle },
  { to: 'faq',      label: 'FAQ RH',            icon: HelpCircle },
]

const TEALE_SUPPORT = {
  email: 'support@teale.fr',
  phone: '01 86 65 20 30',
}

export function PortalLayout() {
  const { clientId } = useParams<{ clientId: string }>()
  const { getClient } = useClients()
  const client = getClient(clientId ?? '')
  const { profile: csm, initials: csmInitials } = useCsmProfile()
  const unreadMessages = useUnreadCountFor(clientId ?? '', 'client')

  const { toasts, addToast, removeToast } = useToast()

  if (!client) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <JoyDrop mood="surveiller" size={80} animate />
        <p className="font-display font-bold text-xl text-ink-900 mt-4">Espace introuvable</p>
        <p className="text-sm text-ink-500 mt-2">Ce lien n'est plus valide. Contactez votre CSM Teale.</p>
        <Link to="/" className="btn-secondary mt-6">
          <ArrowLeft className="h-4 w-4" />
          Retour
        </Link>
      </div>
    )
  }

  const base = `/portail/${client.id}`

  return (
    <ToastContext.Provider value={{ addToast }}>
      <div className="min-h-screen flex flex-col">

        {/* Bandeau "Aperçu vue client" — visible quand le CSM consulte le portail d'un client */}
        <div className="bg-[#1A2433] text-white px-6 py-2 text-xs flex items-center justify-between">
          <span className="font-medium">
            Aperçu vue client · vous voyez ce que <strong className="font-semibold">{client.nom}</strong> voit
          </span>
          <Link
            to={`/client/${client.id}`}
            className="flex items-center gap-1 font-medium text-white/80 hover:text-white"
          >
            <ArrowLeft className="h-3 w-3" />
            Retour à la vue CSM
          </Link>
        </div>

        {/* Header portail */}
        <header className="border-b border-teale-border bg-white">
          <div className="max-w-6xl mx-auto px-6 py-5 flex items-center gap-4 flex-wrap">
            <div
              className="w-12 h-12 rounded-[14px] grid place-items-center text-2xl flex-shrink-0"
              style={{ background: 'var(--teale-gradient)' }}
            >
              💧
            </div>
            <div className="flex-1 min-w-[180px]">
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">Espace client Teale</p>
              <h1 className="font-display font-semibold text-[22px] text-[#1A2433] leading-tight tracking-[-0.01em]">{client.nom}</h1>
            </div>

            {/* Encarts contact CSM + support Teale */}
            <div className="flex gap-3 flex-wrap">
              <div className="bg-cream border border-teale-border rounded-teale px-3.5 py-2 flex items-center gap-2.5 min-w-[200px]">
                <div
                  className="w-9 h-9 rounded-full grid place-items-center text-[12px] font-bold text-white flex-shrink-0 overflow-hidden"
                  style={{ background: 'var(--teale-gradient)' }}
                >
                  {csm.photo
                    ? <img src={csm.photo} alt={csm.fullName} className="w-full h-full object-cover" />
                    : csmInitials}
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-muted leading-none">Votre CSM</p>
                  <p className="font-semibold text-[13px] text-[#1A2433] mt-0.5 truncate">{csm.fullName}</p>
                  {csm.email && (
                    <a
                      href={`mailto:${csm.email}`}
                      className="flex items-center gap-1 text-[11.5px] text-ink-soft hover:text-[#1A2433] mt-0.5 truncate"
                    >
                      <Mail className="h-3 w-3 flex-shrink-0" />
                      <span className="truncate">{csm.email}</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="bg-cream border border-teale-border rounded-teale px-3.5 py-2 flex items-center gap-2.5 min-w-[200px]">
                <div className="w-9 h-9 rounded-full grid place-items-center bg-status-info-bg text-status-info flex-shrink-0">
                  <LifeBuoy className="h-4.5 w-4.5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-ink-muted leading-none">Support Teale</p>
                  <a
                    href={`tel:${TEALE_SUPPORT.phone.replace(/\s/g, '')}`}
                    className="flex items-center gap-1 text-[13px] font-semibold text-[#1A2433] mt-0.5 hover:underline"
                  >
                    <Phone className="h-3 w-3 flex-shrink-0" />
                    {TEALE_SUPPORT.phone}
                  </a>
                  <a
                    href={`mailto:${TEALE_SUPPORT.email}`}
                    className="flex items-center gap-1 text-[11.5px] text-ink-soft hover:text-[#1A2433] mt-0.5 truncate"
                  >
                    <Mail className="h-3 w-3 flex-shrink-0" />
                    <span className="truncate">{TEALE_SUPPORT.email}</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="max-w-6xl mx-auto px-6">
            <ul className="flex gap-1 flex-wrap -mb-px">
              {PORTAL_NAV.map(({ to, label, icon: Icon, end }) => {
                const badge = to === 'messages' ? unreadMessages : 0
                return (
                  <li key={to || 'home'}>
                    <NavLink
                      to={to ? `${base}/${to}` : base}
                      end={end}
                      className={({ isActive }) =>
                        cn(
                          'flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-all',
                          isActive
                            ? 'border-[#1A2433] text-[#1A2433]'
                            : 'border-transparent text-ink-soft hover:text-[#1A2433]'
                        )
                      }
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                      {badge > 0 && (
                        <span className="ml-0.5 inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-status-risk text-white text-[10px] font-bold px-1">
                          {badge}
                        </span>
                      )}
                    </NavLink>
                  </li>
                )
              })}
            </ul>
          </nav>
        </header>

        {/* Contenu */}
        <main className="flex-1 bg-cream">
          <div className="max-w-6xl mx-auto px-6 py-8">
            <Outlet />
          </div>
        </main>

        {/* Footer */}
        <footer className="border-t border-teale-border bg-white py-4 text-center text-xs text-ink-muted">
          Une question ? Contactez votre CSM Teale.
        </footer>
      </div>

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  )
}
