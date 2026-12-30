import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Award, X, Zap } from 'lucide-react'
import { usePlayroom } from '../../context/GameContext'

export function AchievementToast() {
  const { toastQueue, dismissToast } = usePlayroom()
  const active = toastQueue[0]

  useEffect(() => {
    if (!active) return
    const t = setTimeout(() => dismissToast(active.id), 4500)
    return () => clearTimeout(t)
  }, [active, dismissToast])

  return (
    <div className="fixed bottom-5 right-5 z-50 pointer-events-none max-w-xs w-full px-3 sm:px-0">
      <AnimatePresence>
        {active && (
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 20, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            className="pointer-events-auto rounded-xl bg-[#111728] border border-[#8B5CF6]/70 shadow-[0_0_28px_-6px_rgba(139,92,246,0.65)] p-4 flex items-center gap-3"
          >
            <div
              className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: `${active.accent}22`, border: `1px solid ${active.accent}66`, color: active.accent }}
            >
              <Award className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-[#38BDF8]">
                <span>Achievement Unlocked</span>
                <span className="text-[#84CC16] inline-flex items-center gap-0.5">
                  <Zap className="w-3 h-3" />+{active.xpReward} XP
                </span>
              </div>
              <div className="font-display font-bold text-sm text-white truncate">{active.title}</div>
              <div className="text-xs text-[#94A3B8] leading-snug">{active.description}</div>
            </div>
            <button
              onClick={() => dismissToast(active.id)}
              className="p-1 text-[#64748B] hover:text-white cursor-pointer"
              aria-label="Dismiss achievement"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
