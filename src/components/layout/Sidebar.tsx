import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Users, BookOpen, Package, Trophy, Inbox, CheckSquare } from 'lucide-react'
import { cn } from '../../lib/utils'
import { useClients } from '../../hooks/useClients'
import { useGamification, getLevelThreshold } from '../../hooks/useGamification'

const NAV_ITEMS = [
  { to: '/',                    label: 'Dashboard',       icon: LayoutDashboard, end: true },
  { to: '/clients',             label: 'Clients',         icon: Users },
  { to: '/demandes',            label: 'Demandes',        icon: Inbox },
  { to: '/catalogue/ateliers',  label: 'Ateliers',        icon: BookOpen },
  { to: '/catalogue/kits',      label: 'Kits commerciaux',icon: Package },
  { to: '/achievements',        label: 'Badges',          icon: Trophy },
]

export function Sidebar() {
  const { clients } = useClients()
  const { progress } = useGamification(clients)

  const atRiskCount = clients.filter((c) => c.santeActuelle === 'À risque').length
  const pendingRequests = clients.reduce(
    (sum, c) => sum + (c.atelierRequests ?? []).filter((r) => r.statut === 'demandé').length,
    0
  )
  const tasksCount = clients.reduce(
    (sum, c) => sum + (c.actionPlan ?? []).filter((a) => a.statut !== 'fait').length,
    0
  )

  const { current, next } = getLevelThreshold(progress.level)
  const xpProgress = next > current ? Math.min(100, ((progress.xp - current) / (next - current)) * 100) : 100

  const badges: Record<string, number> = {
    '/clients':  atRiskCount,
    '/demandes': pendingRequests,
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

      {/* Nav */}
      <nav className="flex-1 flex flex-col gap-0.5 mt-6">
        <p className="text-[10px] uppercase tracking-[0.1em] text-ink-muted font-semibold px-2.5 mb-1.5">
          Navigation
        </p>
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => {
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

        {/* Tâches indicateur séparé */}
        {tasksCount > 0 && (
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium text-ink-soft">
            <CheckSquare className="h-4 w-4 opacity-85 shrink-0" />
            <span className="flex-1">Tâches</span>
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-status-risk-bg text-status-risk">
              {tasksCount}
            </span>
          </div>
        )}
      </nav>

      {/* Mini gamification block */}
      <div className="bg-white border border-teale-border rounded-[14px] p-3.5 flex flex-col gap-2.5">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-full grid place-items-center text-white font-display font-bold text-[13px] flex-shrink-0"
            style={{ background: 'var(--teale-gradient)' }}
          >
            O
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-[13px] leading-tight text-[#1A2433]">Ophélie</div>
            <div className="text-[11px] text-ink-muted">
              Niveau {progress.level} · {progress.levelName}
            </div>
          </div>
        </div>
        <div className="h-1 bg-[rgba(26,36,51,0.08)] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all"
            style={{ width: `${xpProgress}%`, background: 'var(--teale-gradient)' }}
          />
        </div>
        <div className="flex justify-between text-[11px] text-ink-muted">
          <span>{progress.xp} / {next} XP</span>
          <span className="text-[#1A2433] font-semibold">🔥 {progress.streakDays}j</span>
        </div>
      </div>
    </aside>
  )
}
