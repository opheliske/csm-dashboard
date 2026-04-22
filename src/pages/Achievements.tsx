import { motion } from 'framer-motion'
import { useClients } from '../hooks/useClients'
import { useGamification, BADGES, getLevelThreshold } from '../hooks/useGamification'
import { JoyDrop } from '../components/JoyDrop'

const BADGE_COLORS: Record<string, string> = {
  'first-kickoff':   'border-joy-pink-300 bg-joy-pink-50',
  '10-rdv':          'border-joy-pink-400 bg-joy-pink-50',
  'onboarding-hero': 'border-purple-300 bg-purple-50',
  'churn-shield':    'border-sky-300 bg-sky-50',
  'upsell-pro':      'border-joy-yellow-400 bg-joy-yellow-50',
  'joy-legend':      'border-amber-400 bg-amber-50',
}

export default function Achievements() {
  const { clients } = useClients()
  const { progress } = useGamification(clients)

  const { current: xpCurrent, next: xpNext } = getLevelThreshold(progress.level)
  const xpProgress = xpNext > xpCurrent
    ? Math.min(100, ((progress.xp - xpCurrent) / (xpNext - xpCurrent)) * 100)
    : 100

  return (
    <div className="animate-fade-in space-y-8 pb-10">

      {/* Header */}
      <div className="flex items-center gap-5">
        <JoyDrop mood="excellent" size={72} animate />
        <div>
          <h1 className="font-display font-bold text-4xl text-ink-900">Mes badges</h1>
          <p className="font-display italic text-lg text-ink-500 mt-0.5">
            {progress.unlockedBadges.length}/{BADGES.length} badges débloqués
          </p>
        </div>
      </div>

      {/* Niveau */}
      <div
        className="rounded-3xl border-2 border-white shadow-md p-6"
        style={{ background: 'linear-gradient(135deg, #FFE0E6 0%, #FFF3C4 50%, #FFF0F3 100%)' }}
      >
        <div className="flex items-center gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl shadow-md flex-shrink-0"
            style={{ background: 'linear-gradient(135deg, #FF6B8A 0%, #F5C844 100%)' }}
          >
            💎
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <p className="font-display font-bold text-2xl text-ink-900">
                {progress.levelName} · Niveau {progress.level}
              </p>
              <span className="text-sm font-bold text-joy-pink-500 bg-white/70 rounded-full px-3 py-1">
                🔥 Streak {progress.streakDays}j
              </span>
            </div>
            <p className="text-ink-500 font-medium mt-1">{progress.xp} XP total</p>
            <div className="mt-3 h-3 bg-white/60 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${xpProgress}%` }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(135deg, #FF6B8A 0%, #F5C844 100%)' }}
              />
            </div>
            <p className="mt-1.5 text-xs text-ink-300 font-medium">
              {progress.xp - xpCurrent} / {xpNext - xpCurrent} XP vers niveau {progress.level + 1}
            </p>
          </div>
        </div>
      </div>

      {/* Badges grid */}
      <div>
        <h2 className="font-display font-bold text-2xl text-ink-900 mb-4">Trophées</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BADGES.map((badge, i) => {
            const unlocked = progress.unlockedBadges.includes(badge.id)
            const colorClass = BADGE_COLORS[badge.id] ?? 'border-gray-200 bg-gray-50'
            return (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08, duration: 0.3 }}
                className={`
                  rounded-3xl border-[3px] p-6 transition-all
                  ${unlocked ? colorClass : 'border-dashed border-gray-200 bg-white/40 grayscale'}
                `}
              >
                <div className="flex items-start gap-4">
                  <span className="text-5xl leading-none flex-shrink-0">{badge.emoji}</span>
                  <div>
                    <p className={`font-display font-bold text-lg ${unlocked ? 'text-ink-900' : 'text-ink-300'}`}>
                      {badge.name}
                    </p>
                    <p className={`text-sm mt-1 ${unlocked ? 'text-ink-500' : 'text-ink-300'}`}>
                      {badge.description}
                    </p>
                    <p className={`text-xs font-bold mt-2 ${unlocked ? 'text-joy-pink-500' : 'text-ink-300'}`}>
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
      <div className="glass-card rounded-3xl p-6">
        <h2 className="font-display font-bold text-xl text-ink-900 mb-4">Comment gagner des XP ?</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {[
            { action: 'RDV réalisé',                    xp: '+10 XP' },
            { action: 'Kit partagé',                    xp: '+15 XP' },
            { action: 'Atelier réalisé',                xp: '+25 XP' },
            { action: 'Note ajoutée',                   xp: '+5 XP' },
            { action: 'Upsell validé',                  xp: '+100 XP' },
            { action: 'Client de "À risque" vers "Bon"', xp: '+50 XP' },
          ].map(({ action, xp }) => (
            <div key={action} className="flex items-center justify-between bg-white/60 rounded-2xl px-4 py-3">
              <span className="text-sm font-semibold text-ink-700">{action}</span>
              <span
                className="text-sm font-bold rounded-full px-3 py-0.5"
                style={{ background: 'linear-gradient(135deg, #FF6B8A 0%, #F5C844 100%)', color: 'white' }}
              >
                {xp}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
