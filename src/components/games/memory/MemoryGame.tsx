import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Flame, Sparkles, Trophy } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { formatTime } from '../../../utils/storage'
import { GameShell } from '../../common/GameShell'
import { MEMORY_ICONS, MemoryArtwork } from './MemoryArt'

type Difficulty = 'easy' | 'medium' | 'hard'

const DIFF_CONFIG: Record<Difficulty, { label: string; pairs: number; cols: string }> = {
  easy: { label: 'Easy (6 Pairs)', pairs: 6, cols: 'grid-cols-3 sm:grid-cols-4' },
  medium: { label: 'Medium (8 Pairs)', pairs: 8, cols: 'grid-cols-4' },
  hard: { label: 'Hard (12 Pairs)', pairs: 12, cols: 'grid-cols-4 sm:grid-cols-6' },
}

interface CardItem {
  uid: number
  iconId: string
  bg: string
  matched: boolean
}

function buildDeck(pairs: number): CardItem[] {
  const chosen = MEMORY_ICONS.slice(0, pairs)
  const deck = [...chosen, ...chosen].map((icon, i) => ({
    uid: i,
    iconId: icon.id,
    bg: icon.bg,
    matched: false,
  }))
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[deck[i], deck[j]] = [deck[j], deck[i]]
  }
  return deck
}

export function MemoryGame() {
  const { sfx, recordResult } = usePlayroom()

  const [difficulty, setDifficulty] = useState<Difficulty>('easy')
  const [cards, setCards] = useState<CardItem[]>(() => buildDeck(6))
  const [flipped, setFlipped] = useState<number[]>([])
  const [lockBoard, setLockBoard] = useState(false)
  const [moves, setMoves] = useState(0)
  const [combo, setCombo] = useState(0)
  const [score, setScore] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)
  const [started, setStarted] = useState(false)
  const [won, setWon] = useState(false)

  const restart = useCallback((diff: Difficulty) => {
    setDifficulty(diff)
    setCards(buildDeck(DIFF_CONFIG[diff].pairs))
    setFlipped([])
    setLockBoard(false)
    setMoves(0)
    setCombo(0)
    setScore(0)
    setElapsed(0)
    setPaused(false)
    setStarted(false)
    setWon(false)
  }, [])

  useEffect(() => {
    if (!started || paused || won) return
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(id)
  }, [started, paused, won])

  const handleCardClick = (index: number) => {
    if (paused || won || lockBoard) return
    if (flipped.includes(index) || cards[index].matched) return

    if (!started) setStarted(true)
    sfx('flip')

    const nextFlipped = [...flipped, index]
    setFlipped(nextFlipped)

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1)
      const [a, b] = nextFlipped
      if (cards[a].iconId === cards[b].iconId) {
        setLockBoard(true)
        const nextCombo = combo + 1
        setCombo(nextCombo)
        const gained = 100 + nextCombo * 30
        const nextScore = score + gained
        setScore(nextScore)

        setTimeout(() => {
          sfx('match')
          setCards((prev) => {
            const updated = prev.map((c, idx) =>
              idx === a || idx === b ? { ...c, matched: true } : c
            )
            if (updated.every((c) => c.matched)) {
              const speedBonus = Math.max(0, 220 - elapsed * 2)
              const finalScore = nextScore + speedBonus
              setScore(finalScore)
              setWon(true)
              celebrateGrandWin()
              sfx('win')
              recordResult({
                gameId: 'memory',
                won: true,
                score: finalScore,
                timeSeconds: elapsed,
                meta: { memoryMoves: moves + 1 },
              })
            }
            return updated
          })
          setFlipped([])
          setLockBoard(false)
        }, 420)
      } else {
        setCombo(0)
        setLockBoard(true)
        setTimeout(() => {
          sfx('mismatch')
          setFlipped([])
          setLockBoard(false)
        }, 720)
      }
    }
  }

  const matchedPairs = cards.filter((c) => c.matched).length / 2
  const totalPairs = DIFF_CONFIG[difficulty].pairs

  return (
    <GameShell
      gameId="memory"
      subtitle="Flip two cards, match identical keepsakes & chain combos"
      score={score}
      elapsedSeconds={elapsed}
      paused={paused}
      disablePause={won}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={() => restart(difficulty)}
      headerExtra={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(DIFF_CONFIG) as Difficulty[]).map((d) => (
              <button
                key={d}
                onClick={() => {
                  sfx('pop')
                  restart(d)
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  difficulty === d
                    ? 'bg-[#4A8CC7] border-[#4A8CC7] text-white shadow-sm'
                    : 'bg-white/85 border-[#C6DEFA] text-[#35699E] hover:bg-white'
                }`}
              >
                {DIFF_CONFIG[d].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs font-bold">
            <span className="px-3 py-1.5 rounded-full bg-white/85 border border-white text-[#35699E]">
              Moves: {moves}
            </span>
            <span className="px-3 py-1.5 rounded-full bg-white/85 border border-white text-[#6A4F9E]">
              Pairs: {matchedPairs}/{totalPairs}
            </span>
            {combo > 1 && (
              <span className="px-3 py-1.5 rounded-full bg-[#FFE4EE] text-[#B54B78] flex items-center gap-1">
                <Flame className="w-3.5 h-3.5" /> {combo}x
              </span>
            )}
          </div>
        </div>
      }
    >
      <div className="rounded-[2.25rem] bg-gradient-to-br from-[#EAF4FF] via-[#F4EFFF] to-[#FFF0F6] border border-[#C6DEFA] shadow-cozy p-5 sm:p-8 flex flex-col items-center gap-6">
        <div className={`grid ${DIFF_CONFIG[difficulty].cols} gap-3 sm:gap-4 w-full max-w-3xl`}>
          {cards.map((card, idx) => {
            const isUp = flipped.includes(idx) || card.matched
            return (
              <button
                key={card.uid}
                onClick={() => handleCardClick(idx)}
                aria-label={isUp ? `Matched ${card.iconId} card` : `Face-down card ${idx + 1}`}
                className="aspect-[4/5] perspective-1000 focus:outline-none cursor-pointer group"
              >
                <div
                  className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${
                    isUp ? 'rotate-y-180' : ''
                  }`}
                >
                  {/* Card Back */}
                  <div className="absolute inset-0 backface-hidden rounded-3xl bg-gradient-to-br from-[#C8B9FA] via-[#F7B8D4] to-[#B5DCFF] border-2 border-white shadow-cozy flex items-center justify-center group-hover:scale-[1.03] transition-transform">
                    <div className="w-[82%] h-[82%] rounded-2xl border-2 border-dashed border-white/80 flex items-center justify-center">
                      <Sparkles className="w-6 h-6 text-white drop-shadow-sm" />
                    </div>
                  </div>

                  {/* Card Front */}
                  <div
                    style={{ backgroundColor: card.bg }}
                    className={`absolute inset-0 backface-hidden rotate-y-180 rounded-3xl border-2 shadow-cozy flex flex-col items-center justify-center ${
                      card.matched ? 'border-[#5AB896] ring-2 ring-[#AEEBD2]' : 'border-white'
                    }`}
                  >
                    <MemoryArtwork id={card.iconId} />
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {won && (
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md rounded-3xl bg-white border-2 border-[#B9DCFA] shadow-cozy-lg p-6 text-center space-y-3"
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFF3C4] text-[#9A6D12] flex items-center justify-center">
              <Trophy className="w-7 h-7" />
            </div>
            <h3 className="font-display font-bold text-2xl text-[#352B3B]">Sparkling Memory!</h3>
            <p className="text-sm text-[#6C5D7A]">
              Matched all {totalPairs} pairs in <strong>{moves} moves</strong> ({formatTime(elapsed)}) · Score: <strong>{score}</strong>
            </p>
            <button
              onClick={() => restart(difficulty)}
              className="px-7 py-2.5 rounded-full bg-[#4A8CC7] hover:bg-[#3A7AB5] text-white font-bold text-xs cursor-pointer"
            >
              Shuffle & Play Again
            </button>
          </motion.div>
        )}
      </div>
    </GameShell>
  )
}
