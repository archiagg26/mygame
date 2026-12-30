import React, { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, Heart, Pause, Play, RotateCcw, Timer, Trophy, Volume2, VolumeX } from 'lucide-react'
import { usePlayroom } from '../../context/GameContext'
import { GAME_MAP } from '../../data/games'
import type { GameId } from '../../types/game'
import { formatTime } from '../../utils/storage'

interface GameShellProps {
  gameId: GameId
  subtitle?: string
  score: number
  elapsedSeconds?: number
  timerLabel?: string
  paused: boolean
  onTogglePause: () => void
  onRestart: () => void
  headerExtra?: React.ReactNode
  disablePause?: boolean
  children: React.ReactNode
}

export function GameShell({
  gameId,
  subtitle,
  score,
  elapsedSeconds,
  timerLabel,
  paused,
  onTogglePause,
  onRestart,
  headerExtra,
  disablePause = false,
  children,
}: GameShellProps) {
  const { navigate, state, toggleSound, toggleFavouriteGame, sfx } = usePlayroom()
  const meta = GAME_MAP[gameId]
  const best = state.games[gameId]?.bestScore ?? 0
  const isFav = state.favouriteGames.includes(gameId)

  useEffect(() => {
    if (disablePause) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onTogglePause()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [disablePause, onTogglePause])

  return (
    <div className="max-w-[1360px] mx-auto px-3 sm:px-6 pt-5 pb-8">
      {/* Dark Gaming HUD Header */}
      <div className="pv-card rounded-2xl p-4 sm:p-5 mb-5 relative overflow-hidden">
        <div
          className="pointer-events-none absolute top-0 left-0 right-0 h-[3px]"
          style={{ background: `linear-gradient(90deg, ${meta.accentFrom}, ${meta.accentTo})` }}
        />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => {
                sfx('click')
                navigate({ page: 'games' })
              }}
              className="w-10 h-10 rounded-xl bg-[#19223A] hover:bg-[#232E4D] border border-[#2C3A5E] text-[#CBD5E1] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Back to games"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display font-bold text-xl sm:text-2xl text-white tracking-tight truncate">
                  {meta.title}
                </h1>
                <span
                  className="px-2.5 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider border"
                  style={{
                    color: meta.accentColor,
                    borderColor: `${meta.accentColor}55`,
                    backgroundColor: `${meta.accentColor}1A`,
                  }}
                >
                  {meta.category}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#94A3B8] truncate">{subtitle ?? meta.tagline}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="px-3.5 py-2 rounded-xl bg-[#0D1324] border border-[#232F4D] flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">Score</span>
              <span className="font-mono text-sm font-bold text-white tabular-nums">{score}</span>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-[#0D1324] border border-[#232F4D] flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-[#FB923C]" />
              <span className="font-mono text-xs font-bold text-[#FDE68A] tabular-nums">{best}</span>
            </div>

            {typeof elapsedSeconds === 'number' && (
              <div className="px-3.5 py-2 rounded-xl bg-[#0D1324] border border-[#232F4D] flex items-center gap-1.5">
                <Timer className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span className="font-mono text-sm font-bold text-white tabular-nums">
                  {timerLabel ? `${timerLabel} ` : ''}
                  {formatTime(elapsedSeconds)}
                </span>
              </div>
            )}

            <button
              onClick={() => {
                sfx('click')
                toggleFavouriteGame(gameId)
              }}
              aria-label="Favourite game"
              className={`w-9 h-9 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                isFav
                  ? 'bg-[#F43F5E]/20 border-[#F43F5E]/60 text-[#FB7185]'
                  : 'bg-[#171F36] border-[#293759] text-[#94A3B8] hover:text-white'
              }`}
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
            </button>

            {!disablePause && (
              <button
                onClick={() => {
                  sfx('click')
                  onTogglePause()
                }}
                className="h-9 px-3 rounded-xl bg-[#171F36] hover:bg-[#212C4A] border border-[#293759] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                {paused ? <Play className="w-3.5 h-3.5 text-[#84CC16]" /> : <Pause className="w-3.5 h-3.5 text-[#38BDF8]" />}
                <span className="hidden sm:inline">{paused ? 'Resume' : 'Pause'}</span>
              </button>
            )}

            <button
              onClick={() => {
                sfx('pop')
                onRestart()
              }}
              className="h-9 px-3 rounded-xl bg-[#171F36] hover:bg-[#212C4A] border border-[#293759] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-[#FB923C]" />
              <span className="hidden sm:inline">Restart</span>
            </button>

            <button
              onClick={toggleSound}
              aria-label={state.soundEnabled ? 'Mute sound' : 'Unmute sound'}
              className="w-9 h-9 rounded-xl bg-[#171F36] hover:bg-[#212C4A] border border-[#293759] text-[#38BDF8] flex items-center justify-center cursor-pointer"
            >
              {state.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-[#64748B]" />}
            </button>
          </div>
        </div>

        {headerExtra && <div className="mt-4 pt-3 border-t border-[#1F2A44]">{headerExtra}</div>}
      </div>

      {/* Game Stage */}
      <div className="relative">
        {children}

        <AnimatePresence>
          {paused && !disablePause && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-30 rounded-2xl bg-[#070B14]/82 backdrop-blur-md flex items-center justify-center p-6"
            >
              <motion.div
                initial={{ scale: 0.92, y: 10 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.94 }}
                className="pv-card rounded-2xl p-8 text-center max-w-sm w-full border border-[#8B5CF6]/50"
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/50 text-[#A78BFA] flex items-center justify-center">
                  <Pause className="w-6 h-6" />
                </div>
                <h2 className="font-display font-bold text-2xl text-white">Game Paused</h2>
                <p className="text-sm text-[#94A3B8] mt-1.5 mb-6">
                  Press <span className="font-mono text-white">ESC</span> or resume to jump right back into the action.
                </p>
                <div className="flex flex-col gap-2.5">
                  <button
                    onClick={onTogglePause}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] text-white font-bold text-sm cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-white" /> Resume Game
                  </button>
                  <button
                    onClick={onRestart}
                    className="w-full py-2.5 rounded-xl bg-[#1A2238] hover:bg-[#242F4D] text-[#CBD5E1] font-semibold text-sm cursor-pointer"
                  >
                    Restart Fresh
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
