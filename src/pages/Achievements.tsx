import { motion } from 'framer-motion'
import { useClients } from '../hooks/useClients'
import { useGamification, BADGES, getLevelThreshold } from '../hooks/useGamification'

const BADGE_TONE: Record<string, string> = {
  'first-kickoff':   'bg-status-info-bg border-status-info/40',
  '10-rdv':          'bg-status-info-bg border-status-info/40',
  'onboarding-hero': 'bg-status-run-bg border-status-run/40',
  'churn-shield':    'bg-status-info-bg border-status-info/40',
  'upsell-pro':      'bg-status-notice-bg border-status-notice/40',
  'joy-legend':      'bg-status-notice-bg border-status-notice/40',
}

export default function Achievements() {
  const { clients } = useClients()
  const { progress } = useGamification(clients)

  const { current: xpCurrent, next: xpNext } = getLevelThreshold(progress.level)
  const xpProgress = xpNext > xpCurrent
    ? Math.min(100, ((progress.xp - xpCurrent) / (xpNext - xpCurrent)) * 100)
    : 100

  return (
    <div className="animate-fade-in space-y-6 pb-10 max-w-[1480px]">
      {/* Header */}
      <div className="flex items-center gap-4">
        <div
          className="w-14 h-14 rounded-[16px] grid place-items-center text-3xl flex-shrink-0"
          style={{ background: 'var(--teale-gradient)' }}
        >
          🏆
        </div>
        <div>
          <h1 className="font-display font-semibold text-[26px] tracking-[-0.01em] text-[#1A2433]">Mes badges</h1>
          <p className="text-[12.5px] text-ink-muted mt-0.5">
            {progress.unlockedBadges.length} / {BADGES.length} badges débloqués
          </p>
        </div>
      </div>

      {/* Niveau */}
      <div className="bg-white border border-teale-border rounded-teale-lg p-6 relative overflow-hidden">
        <div
          className="absolute -bottom-12 -right-12 w-40 h-40 rounded-full opacity-30 blur-3xl pointer-events-none"
          style={{ background: 'var(--teale-gradient)' }}
        />
        <div className="relative flex items-center gap-4">
          <div
            className="w-14 h-14 rounded-2xl grid place-items-center text-3xl flex-shrink-0"
            style={{ background: 'var(--teale-gradient)' }}
          >
            💎
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <p className="font-display font-semibold text-xl text-[#1A2433]">
                {progress.levelName} · Niveau {progress.level}
              </p>
              <span className="text-xs font-semibold text-[#1A2433] bg-cream rounded-full px-3 py-1 border border-teale-border">
                🔥 Streak {progress.streakDays}j
              </span>
            </div>
            <p className="text-ink-muted text-sm font-medium mt-0.5">{progress.xp} XP total</p>
            <div className="mt-3 h-2 bg-[rgba(26,36,51,0.08)] rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${xpProgress}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ background: 'var(--teale-gradient)' }}
              />
            </div>
            <p className="mt-1.5 text-xs text-ink-muted font-medium">
              {progress.xp - xpCurrent} / {xpNext - xpCurrent} XP vers niveau {progress.level + 1}
            </p>
          </div>
        </div>
      </div>

      {/* Badges grid */}
      <div>
        <h2 className="font-display font-semibold text-xl text-[#1A2433] mb-4">Trophées</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGES.map((badge, i) => {
            const unlocked = progress.unlockedBadges.includes(badge.id)
            const tone = BADGE_TONE[badge.id] ?? 'bg-cream border-teale-border'
            return (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06, duration: 0.3 }}
                className={`rounded-teale border p-5 transition-all ${
                  unlocked ? tone : 'border-dashed border-teale-border bg-white grayscale opacity-60'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-4xl leading-none flex-shrink-0">{badge.emoji}</span>
                  <div className="min-w-0">
                    <p className={`font-display font-semibold text-base ${unlocked ? 'text-[#1A2433]' : 'text-ink-muted'}`}>
                      {badge.name}
                    </p>
                    <p className={`text-sm mt-0.5 ${unlocked ? 'text-ink-soft' : 'text-ink-muted'}`}>
                      {badge.description}
                    </p>
                    <p className={`text-xs font-semibold mt-2 ${unlocked ? 'text-status-run' : 'text-ink-muted'}`}>
                      {unlocked ? '✅ Débloqué !' : `🔒 ${badge.condition}`}
                    </p>
                  </div>
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {/* Règles XP */}
      <div className="bg-white border border-teale-border rounded-teale p-6">
        <h2 className="font-display font-semibold text-lg text-[#1A2433] mb-4">Comment gagner des XP ?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { action: 'RDV réalisé',                    xp: '+10 XP' },
            { action: 'Kit partagé',                    xp: '+15 XP' },
            { action: 'Atelier réalisé',                xp: '+25 XP' },
            { action: 'Note ajoutée',                   xp: '+5 XP' },
            { action: 'Upsell validé',                  xp: '+100 XP' },
            { action: 'Client de "À risque" vers "Bon"', xp: '+50 XP' },
          ].map(({ action, xp }) => (
            <div key={action} className="flex items-center justify-between bg-cream border border-teale-border rounded-xl px-4 py-3">
              <span className="text-sm font-medium text-ink-soft">{action}</span>
              <span className="text-xs font-semibold rounded-full px-2.5 py-0.5 bg-[#1A2433] text-white">
                {xp}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
