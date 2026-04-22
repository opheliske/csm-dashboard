import { useEffect, useCallback } from 'react'
import confetti from 'canvas-confetti'
import { motion, AnimatePresence } from 'framer-motion'
import { JoyDrop } from './JoyDrop'

export interface Celebration {
  id: string
  type: 'upsell' | 'badge' | 'level' | 'recovery'
  message: string
  xp?: number
}

interface CelebrationOverlayProps {
  celebration: Celebration | null
  onDone: () => void
}

const JOY_COLORS = ['#FF6B8A', '#F5C844', '#FFBFCC', '#FFE580', '#C8A4E8']

export function CelebrationOverlay({ celebration, onDone }: CelebrationOverlayProps) {
  const fireConfetti = useCallback(() => {
    confetti({
      particleCount: 120,
      spread: 80,
      origin: { x: 0.5, y: 0.9 },
      colors: JOY_COLORS,
      startVelocity: 45,
      decay: 0.9,
      gravity: 1,
    })
  }, [])

  useEffect(() => {
    if (celebration) {
      fireConfetti()
      const timer = setTimeout(onDone, 3500)
      return () => clearTimeout(timer)
    }
  }, [celebration, fireConfetti, onDone])

  return (
    <AnimatePresence>
      {celebration && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 flex items-center gap-4 glass-card rounded-3xl px-6 py-4 shadow-2xl border border-white/80 cursor-pointer"
          style={{ boxShadow: '0 8px 40px rgba(255,107,138,0.25)' }}
          onClick={onDone}
        >
          <JoyDrop mood="excellent" size={56} animate />
          <div>
            {celebration.xp && (
              <span className="inline-block mb-1 px-2 py-0.5 rounded-full text-xs font-bold bg-gradient-joy text-white">
                +{celebration.xp} XP
              </span>
            )}
            <p className="font-display font-bold text-lg text-ink-900">{celebration.message}</p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function useCelebration() {
  // Re-exported helper for generating celebration objects
  function makeCelebration(type: Celebration['type'], message: string, xp?: number): Celebration {
    return { id: Math.random().toString(36).slice(2), type, message, xp }
  }
  return { makeCelebration }
}
