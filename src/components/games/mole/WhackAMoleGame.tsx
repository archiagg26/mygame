import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Flame, Play, Trophy } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { GameShell } from '../../common/GameShell'

type SlotKind = 'empty' | 'mole' | 'gold' | 'bomb'

export function WhackAMoleGame() {
  const { sfx, recordResult } = usePlayroom()
  const DURATION = 45

  const [slots, setSlots] = useState<SlotKind[]>(Array(9).fill('empty'))
  const [timeLeft, setTimeLeft] = useState(DURATION)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [started, setStarted] = useState(false)
  const [paused, setPaused] = useState(false)
  const [ended, setEnded] = useState(false)

  const restart = useCallback(() => {
    setSlots(Array(9).fill('empty'))
    setTimeLeft(DURATION)
    setScore(0)
    setCombo(0)
    setStarted(true)
    setPaused(false)
    setEnded(false)
  }, [])

  // Countdown timer
  useEffect(() => {
    if (!started || paused || ended) return
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setEnded(true)
          setSlots(Array(9).fill('empty'))
          if (score >= 150) {
            celebrateGrandWin()
            sfx('win')
          } else {
            sfx('lose')
          }
          recordResult({ gameId: 'mole', won: score >= 150, score })
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [ended, paused, recordResult, score, sfx, started])

  // Mole spawner
  useEffect(() => {
    if (!started || paused || ended) return
    const interval = Math.max(520, 860 - (DURATION - timeLeft) * 6)
    const id = window.setInterval(() => {
      const next: SlotKind[] = Array(9).fill('empty')
      const count = timeLeft < 20 ? 2 : 1
      for (let i = 0; i < count; i++) {
        const idx = Math.floor(Math.random() * 9)
        const roll = Math.random()
        next[idx] = roll < 0.18 ? 'bomb' : roll < 0.36 ? 'gold' : 'mole'
      }
      setSlots(next)
    }, interval)
    return () => clearInterval(id)
  }, [ended, paused, started, timeLeft])

  const whack = (idx: number) => {
    if (!started || paused || ended) return
    const kind = slots[idx]
    if (kind === 'empty') {
      setCombo(0)
      return
    }
    setSlots((prev) => {
      const copy = [...prev]
      copy[idx] = 'empty'
      return copy
    })
    if (kind === 'bomb') {
      setScore((s) => Math.max(0, s - 25))
      setCombo(0)
      sfx('wrong')
    } else if (kind === 'gold') {
      const c = combo + 1
      setCombo(c)
      setScore((s) => s + 35 + c * 5)
      sfx('match')
    } else {
      const c = combo + 1
      setCombo(c)
      setScore((s) => s + 15 + Math.min(20, c * 2))
      sfx('pop')
    }
  }

  return (
    <GameShell
      gameId="mole"
      subtitle="Bonk neon moles (+15), golden moles (+35) & dodge bombs (-25)!"
      score={score}
      elapsedSeconds={timeLeft}
      timerLabel="Left"
      paused={paused}
      disablePause={!started || ended}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={restart}
      headerExtra={
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-[#FACC15]">45-Second Arcade Blitz</span>
          {combo >= 2 && (
            <span className="px-2.5 py-0.5 rounded-full bg-[#FB923C]/20 text-[#FB923C] flex items-center gap-1">
              <Flame className="w-3.5 h-3.5" /> {combo}x Combo
            </span>
          )}
        </div>
      }
    >
      <div className="pv-card rounded-2xl p-6 sm:p-8 flex flex-col items-center gap-6">
        <div className="grid grid-cols-3 gap-3 sm:gap-5 bg-[#090D16] p-4 sm:p-6 rounded-3xl border border-[#2C3A5E]">
          {slots.map((kind, idx) => (
            <button
              key={idx}
              onPointerDown={() => whack(idx)}
              className="w-22 h-22 sm:w-28 sm:h-28 rounded-2xl bg-[#131B2E] border-2 border-[#25304D] flex items-end justify-center overflow-hidden pb-2 cursor-pointer relative select-none touch-manipulation"
            >
              {/* Dark hole */}
              <span className="absolute bottom-2 w-[78%] h-4 rounded-full bg-[#060912] border border-[#2B3757]" />
              {kind !== 'empty' && (
                <motion.div
                  initial={{ y: 40, scale: 0.7 }}
                  animate={{ y: -4, scale: 1 }}
                  transition={{ type: 'spring', stiffness: 520, damping: 20 }}
                  className={`relative z-10 w-14 h-14 sm:w-18 sm:h-18 rounded-t-full flex items-center justify-center text-3xl sm:text-4xl border-2 shadow-lg ${
                    kind === 'gold'
                      ? 'bg-gradient-to-b from-[#FEF08A] to-[#F59E0B] border-white'
                      : kind === 'bomb'
                      ? 'bg-gradient-to-b from-[#475569] to-[#1E293B] border-[#F43F5E]'
                      : 'bg-gradient-to-b from-[#FDBA74] to-[#EA580C] border-[#FED7AA]'
                  }`}
                >
                  {kind === 'gold' ? '👑' : kind === 'bomb' ? '💣' : '🐹'}
                </motion.div>
              )}
            </button>
          ))}
        </div>

        {!started && (
          <button
            onClick={restart}
            className="px-7 py-3 rounded-xl bg-gradient-to-r from-[#FACC15] to-[#FB923C] text-[#090D16] font-extrabold text-sm cursor-pointer flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" /> Start 45s Blitz
          </button>
        )}

        {ended && (
          <div className="text-center space-y-2">
            <div className="font-display font-bold text-2xl text-white flex items-center justify-center gap-2">
              <Trophy className="w-6 h-6 text-[#FACC15]" /> Time’s Up! Final Score: {score}
            </div>
            <button onClick={restart} className="px-6 py-2.5 rounded-xl bg-[#FACC15] text-[#090D16] font-extrabold text-xs cursor-pointer">
              Whack Again
            </button>
          </div>
        )}
      </div>
    </GameShell>
  )
}
