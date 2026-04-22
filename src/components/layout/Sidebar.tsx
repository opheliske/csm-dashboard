import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, BookOpen, Package, Trophy } from 'lucide-react'
import { cn } from '../../lib/utils'
import { JoyDrop } from '../JoyDrop'
import { useClients } from '../../hooks/useClients'
import { useGamification } from '../../hooks/useGamification'

const NAV_ITEMS = [
  { to: '/',                    label: 'Dashboard',  icon: LayoutDashboard, end: true },
  { to: '/clients',             label: 'Clients',    icon: Users },
  { to: '/catalogue/ateliers',  label: 'Ateliers',   icon: BookOpen },
  { to: '/catalogue/kits',      label: 'Kits com.',  icon: Package },
  { to: '/achievements',        label: 'Badges',     icon: Trophy },
]

export function Sidebar() {
  const { clients } = useClients()
  const { progress } = useGamification(clients)

  return (
    <aside className="fixed inset-y-0 left-0 z-40 flex w-60 flex-col glass-card border-r border-white/60 rounded-r-3xl">

      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-white/60">
        <JoyDrop mood="excellent" size={40} animate />
        <div>
          <p className="font-display font-bold text-base leading-none text-ink-900">Teale</p>
          <p className="text-xs text-ink-300 font-medium mt-0.5">CSM Dashboard</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-ink-300">Navigation</p>
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-bold transition-all',
                    isActive
                      ? 'bg-gradient-to-r from-joy-pink-100 to-joy-yellow-100 text-joy-pink-600 shadow-sm'
                      : 'text-ink-500 hover:bg-white/60 hover:text-ink-900'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div className="border-t border-white/60 p-4">
        <div className="px-3 py-2 rounded-2xl bg-white/50">
          <p className="text-sm font-bold text-ink-900">Ophélie</p>
          <p className="text-xs text-ink-300 font-medium mt-0.5">
            Niveau {progress.level} · {progress.levelName}
          </p>
        </div>
      </div>
    </aside>
  )
}
