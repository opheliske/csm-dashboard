import { NavLink, Outlet, useParams, Link } from 'react-router-dom'
import { Home, ListChecks, History, BookOpen, Library, ArrowLeft, HelpCircle, CalendarRange } from 'lucide-react'
import { useClients } from '../../hooks/useClients'
import { useToast } from '../../hooks/useToast'
import { ToastContainer } from '../ui/toast'
import { ToastContext } from '../layout/Layout'
import { useCallback, useState } from 'react'
import { CelebrationOverlay } from '../CelebrationOverlay'
import type { Celebration } from '../CelebrationOverlay'
import { JoyDrop } from '../JoyDrop'
import { cn } from '../../lib/utils'

const PORTAL_NAV = [
  { to: '',           label: 'Accueil',        icon: Home,        end: true },
  { to: 'plan',       label: 'Plan d\'action', icon: ListChecks },
  { to: 'planning',   label: 'Planning',       icon: CalendarRange },
  { to: 'historique', label: 'Historique',     icon: History },
  { to: 'ateliers',   label: 'Ateliers',       icon: BookOpen },
  { to: 'kits',       label: 'Knowledge Base', icon: Library },
  { to: 'faq',        label: 'FAQ RH',         icon: HelpCircle },
]

export function PortalLayout() {
  const { clientId } = useParams<{ clientId: string }>()
  const { getClient } = useClients()
  const client = getClient(clientId ?? '')

  const { toasts, addToast, removeToast } = useToast()
  const [celebration, setCelebration] = useState<Celebration | null>(null)
  const celebrate = useCallback((c: Celebration) => setCelebration(c), [])
  const onCelebrationDone = useCallback(() => setCelebration(null), [])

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
    <ToastContext.Provider value={{ addToast, celebrate }}>
      <div className="min-h-screen flex flex-col">

        {/* Bandeau "mode preview" */}
        <div className="bg-cream border-b border-teale-border px-6 py-2 text-xs flex items-center justify-between">
          <span className="font-semibold text-ink-soft">
            👤 Espace client — {client.nom}
          </span>
          <Link
            to={`/client/${client.id}`}
            className="flex items-center gap-1 font-medium text-ink-muted hover:text-[#1A2433]"
          >
            <ArrowLeft className="h-3 w-3" />
            Retour vue CSM
          </Link>
        </div>

        {/* Header portail */}
        <header className="border-b border-teale-border bg-white">
          <div className="max-w-6xl mx-auto px-6 py-5 flex items-center gap-4">
            <div
              className="w-12 h-12 rounded-[14px] grid place-items-center text-2xl flex-shrink-0"
              style={{ background: 'var(--teale-gradient)' }}
            >
              💧
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-ink-muted">Espace client Teale</p>
              <h1 className="font-display font-semibold text-[22px] text-[#1A2433] leading-tight tracking-[-0.01em]">{client.nom}</h1>
            </div>
          </div>

          {/* Navigation */}
          <nav className="max-w-6xl mx-auto px-6">
            <ul className="flex gap-1 flex-wrap -mb-px">
              {PORTAL_NAV.map(({ to, label, icon: Icon, end }) => (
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
                  </NavLink>
                </li>
              ))}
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
      <CelebrationOverlay celebration={celebration} onDone={onCelebrationDone} />
    </ToastContext.Provider>
  )
}
