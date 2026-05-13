import { NavLink, Link } from 'react-router-dom'
import { Home, Users, BookOpen, Package, Inbox, Settings, CheckSquare } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useClients } from '../../hooks/useClients'
import { useAteliers } from '../../hooks/useAteliers'
import { useCsmProfile } from '../../hooks/useCsmProfile'

const NAV_GROUPS = [
  {
    title: 'Espace de travail',
    items: [
      { to: '/',         label: 'Home',       icon: Home,        end: true },
      { to: '/clients',  label: 'Mes comptes', icon: Users },
      { to: '/taches',   label: 'Tâches',     icon: CheckSquare },
      { to: '/demandes', label: 'Demandes',   icon: Inbox },
    ],
  },
  {
    title: 'Bibliothèques',
    items: [
      { to: '/catalogue/ateliers', label: 'Catalogue ateliers',   icon: BookOpen },
      { to: '/kits',               label: 'Kits communication',   icon: Package },
    ],
  },
]

export function Sidebar() {
  const { clients } = useClients()
  const { ateliers } = useAteliers()
  const { profile, initials } = useCsmProfile()

  const pendingLegacyRequests = clients.reduce(
    (sum, c) => sum + (c.atelierRequests ?? []).filter((r) => r.statut === 'demandé').length,
    0
  )

  // Workflow Atelier : demandes client en attente d'action CSM
  // = pending-date AND au moins une proposition client encore pending
  const pendingClientAteliers = ateliers.filter((a) =>
    a.status === 'pending-date'
    && a.proposals.some((p) => p.proposedBy === 'client' && p.status === 'pending')
  ).length

  const badges: Record<string, number> = {
    '/demandes': pendingLegacyRequests + pendingClientAteliers,
  }

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden md:flex w-60 flex-col bg-cream border-r border-teale-border px-[18px] py-7">
      {/* Logo */}
      <div className="px-2 pb-2">
        <div className="font-display font-bold text-[28px] tracking-[-0.02em] text-[#1A2433] leading-none">
          teale,
        </div>
        <div className="text-[11px] text-ink-muted mt-1">CSM Dashboard</div>
      </div>

      {/* Nav — groupée par section */}
      <nav className="flex-1 flex flex-col gap-5 mt-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="flex flex-col gap-0.5">
            <p className="text-[10px] uppercase tracking-[0.1em] text-ink-muted font-semibold px-2.5 mb-1.5">
              {group.title}
            </p>
            {group.items.map(({ to, label, icon: Icon, end }) => {
              const badge = badges[to]
              return (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all',
                      isActive
                        ? 'bg-[#1A2433] text-white'
                        : 'text-ink-soft hover:bg-[rgba(26,36,51,0.04)] hover:text-[#1A2433]'
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className="h-4 w-4 opacity-85 shrink-0" />
                      <span className="flex-1">{label}</span>
                      {badge !== undefined && badge > 0 && (
                        <span
                          className={cn(
                            'text-[10px] font-bold px-1.5 py-0.5 rounded-full',
                            isActive
                              ? 'bg-white/20 text-white'
                              : 'bg-status-risk-bg text-status-risk'
                          )}
                        >
                          {badge}
                        </span>
                      )}
                    </>
                  )}
                </NavLink>
              )
            })}
          </div>
        ))}
      </nav>

      {/* Profil CSM (cliquable → /parametres) */}
      <Link
        to="/parametres"
        className="group bg-white border border-teale-border rounded-[14px] p-3 flex items-center gap-2.5 hover:border-[#1A2433] transition-colors"
      >
        <div className="w-9 h-9 rounded-full overflow-hidden flex-shrink-0 grid place-items-center bg-cream border border-teale-border">
          {profile.photo ? (
            <img src={profile.photo} alt={profile.fullName} className="w-full h-full object-cover" />
          ) : (
            <div
              className="w-full h-full grid place-items-center text-white font-display font-bold text-[12px]"
              style={{ background: 'var(--teale-gradient)' }}
            >
              {initials}
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-[13px] leading-tight text-[#1A2433] truncate">
            {profile.fullName}
          </div>
          <div className="text-[11px] text-ink-muted truncate">
            {profile.email ?? 'Modifier le profil'}
          </div>
        </div>
        <Settings className="h-4 w-4 text-ink-muted group-hover:text-[#1A2433] transition-colors" />
      </Link>
    </aside>
  )
}
