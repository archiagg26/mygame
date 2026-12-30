import { useState } from 'react'
import { motion } from 'framer-motion'
import { Flame, Trophy } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { GameShell } from '../../common/GameShell'

type Choice = 'rock' | 'paper' | 'scissors'
const CHOICES: { id: Choice; emoji: string; label: string; color: string }[] = [
  { id: 'rock', emoji: '✊', label: 'Rock', color: '#EC4899' },
  { id: 'paper', emoji: '✋', label: 'Paper', color: '#38BDF8' },
  { id: 'scissors', emoji: '✌️', label: 'Scissors', color: '#FACC15' },
]

function outcome(p: Choice, ai: Choice): 'win' | 'lose' | 'draw' {
  if (p === ai) return 'draw'
  if ((p === 'rock' && ai === 'scissors') || (p === 'paper' && ai === 'rock') || (p === 'scissors' && ai === 'paper')) return 'win'
  return 'lose'
}

export function RockPaperScissorsGame() {
  const { sfx, recordResult } = usePlayroom()
  const [bestOf5, setBestOf5] = useState(true)
  const [playerPick, setPlayerPick] = useState<Choice | null>(null)
  const [aiPick, setAiPick] = useState<Choice | null>(null)
  const [result, setResult] = useState<'win' | 'lose' | 'draw' | null>(null)
  const [wins, setWins] = useState(0)
  const [losses, setLosses] = useState(0)
  const [streak, setStreak] = useState(0)
  const [matchOver, setMatchOver] = useState<'won' | 'lost' | null>(null)
  const [paused, setPaused] = useState(false)

  const restart = (bo5 = bestOf5) => {
    setBestOf5(bo5)
    setPlayerPick(null)
    setAiPick(null)
    setResult(null)
    setWins(0)
    setLosses(0)
    setStreak(0)
    setMatchOver(null)
    setPaused(false)
  }

  const play = (choice: Choice) => {
    if (paused || matchOver) return
    const ai = CHOICES[Math.floor(Math.random() * 3)].id
    const res = outcome(choice, ai)
    setPlayerPick(choice)
    setAiPick(ai)
    setResult(res)

    if (res === 'win') {
      const nw = wins + 1
      const ns = streak + 1
      setWins(nw)
      setStreak(ns)
      sfx('correct')
      if (bestOf5 && nw >= 3) {
        setMatchOver('won')
        celebrateGrandWin()
        sfx('win')
        recordResult({ gameId: 'rps', won: true, score: nw * 100 + ns * 40 })
      } else if (!bestOf5) {
        recordResult({ gameId: 'rps', won: true, score: nw * 100 })
      }
    } else if (res === 'lose') {
      const nl = losses + 1
      setLosses(nl)
      setStreak(0)
      sfx('wrong')
      if (bestOf5 && nl >= 3) {
        setMatchOver('lost')
        sfx('lose')
        recordResult({ gameId: 'rps', won: false, score: wins * 100 })
      }
    } else {
      sfx('pop')
    }
  }

  const pMeta = CHOICES.find((c) => c.id === playerPick)
  const aMeta = CHOICES.find((c) => c.id === aiPick)

  return (
    <GameShell
      gameId="rps"
      subtitle="Pick Rock, Paper or Scissors — instant classic showdown"
      score={wins * 100}
      paused={paused}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={() => restart(bestOf5)}
      headerExtra={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            <button
              onClick={() => restart(true)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                bestOf5 ? 'bg-[#EC4899] border-[#EC4899] text-white' : 'bg-[#141B2D] border-[#26324E] text-[#CBD5E1]'
              }`}
            >
              Best of 5
            </button>
            <button
              onClick={() => restart(false)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                !bestOf5 ? 'bg-[#38BDF8] border-[#38BDF8] text-[#090D16]' : 'bg-[#141B2D] border-[#26324E] text-[#CBD5E1]'
              }`}
            >
              Endless Streak
            </button>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs font-bold">
            <span className="text-[#84CC16]">YOU: {wins}</span>
            <span className="text-[#FB7185]">CPU: {losses}</span>
            {streak > 1 && <span className="text-[#FACC15] flex items-center gap-1"><Flame className="w-3.5 h-3.5" />{streak}x</span>}
          </div>
        </div>
      }
    >
      <div className="pv-card rounded-2xl p-6 sm:p-10 flex flex-col items-center gap-7">
        {/* Arena */}
        <div className="flex items-center justify-center gap-6 sm:gap-12">
          <div className="flex flex-col items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#84CC16]">You</span>
            <motion.div
              key={`p-${playerPick}-${wins}-${losses}`}
              initial={{ scale: 0.7, rotate: -15 }}
              animate={{ scale: 1, rotate: 0 }}
              className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-[#0D1324] border-2 border-[#38BDF8]/60 flex items-center justify-center text-5xl sm:text-6xl"
            >
              {pMeta?.emoji ?? '❔'}
            </motion.div>
          </div>

          <div className="font-display font-bold text-2xl text-[#64748B]">VS</div>

          <div className="flex flex-col items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#FB7185]">CPU</span>
            <motion.div
              key={`a-${aiPick}-${wins}-${losses}`}
              initial={{ scale: 0.7, rotate: 15 }}
              animate={{ scale: 1, rotate: 0 }}
              className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-[#0D1324] border-2 border-[#EC4899]/60 flex items-center justify-center text-5xl sm:text-6xl"
            >
              {aMeta?.emoji ?? '🤖'}
            </motion.div>
          </div>
        </div>

        {/* Result pill */}
        <div className={`px-5 py-2 rounded-full font-display font-bold text-lg ${
          result === 'win'
            ? 'bg-[#84CC16]/20 text-[#84CC16]'
            : result === 'lose'
            ? 'bg-[#F43F5E]/20 text-[#FB7185]'
            : result === 'draw'
            ? 'bg-[#FACC15]/20 text-[#FACC15]'
            : 'text-[#94A3B8]'
        }`}>
          {result === 'win' ? 'You Win This Round!' : result === 'lose' ? 'CPU Takes It!' : result === 'draw' ? "It's a Tie!" : 'Choose your move below'}
        </div>

        {/* Move buttons */}
        <div className="grid grid-cols-3 gap-3 sm:gap-5">
          {CHOICES.map((c) => (
            <button
              key={c.id}
              disabled={Boolean(matchOver)}
              onClick={() => play(c.id)}
              className="w-24 sm:w-32 py-4 rounded-2xl bg-[#141C33] hover:bg-[#1E2A4A] border-2 border-[#2A395E] hover:border-white flex flex-col items-center gap-2 cursor-pointer transition-all hover:-translate-y-1 active:scale-95 disabled:opacity-40"
              style={{ boxShadow: `0 0 20px -10px ${c.color}` }}
            >
              <span className="text-4xl">{c.emoji}</span>
              <span className="font-display font-bold text-xs text-white uppercase tracking-wider">{c.label}</span>
            </button>
          ))}
        </div>

        {matchOver && (
          <div className="text-center space-y-2">
            <div className="font-display font-bold text-2xl text-white flex items-center justify-center gap-2">
              <Trophy className="w-6 h-6 text-[#FACC15]" />
              {matchOver === 'won' ? 'Tournament Winner! (First to 3)' : 'CPU Won Best of 5!'}
            </div>
            <button onClick={() => restart(bestOf5)} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#EC4899] to-[#FACC15] text-[#090D16] font-extrabold text-xs cursor-pointer">
              Rematch
            </button>
          </div>
        )}
      </div>
    </GameShell>
  )
}
