import { useCallback, useState } from 'react'
import { Trophy } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { GameShell } from '../../common/GameShell'

const SIZE = 7
const GEMS = [
  { id: 0, color: '#8B5CF6', name: 'Amethyst' },
  { id: 1, color: '#38BDF8', name: 'Sapphire' },
  { id: 2, color: '#FB923C', name: 'Amber' },
  { id: 3, color: '#84CC16', name: 'Emerald' },
  { id: 4, color: '#EC4899', name: 'Ruby' },
]

function randomGem() {
  return Math.floor(Math.random() * GEMS.length)
}

function findMatches(grid: number[][]): Set<string> {
  const matched = new Set<string>()
  for (let r = 0; r < SIZE; r++) {
    let run = 1
    for (let c = 1; c <= SIZE; c++) {
      if (c < SIZE && grid[r][c] === grid[r][c - 1]) {
        run++
      } else {
        if (run >= 3) for (let k = c - run; k < c; k++) matched.add(`${r},${k}`)
        run = 1
      }
    }
  }
  for (let c = 0; c < SIZE; c++) {
    let run = 1
    for (let r = 1; r <= SIZE; r++) {
      if (r < SIZE && grid[r][c] === grid[r - 1][c]) {
        run++
      } else {
        if (run >= 3) for (let k = r - run; k < r; k++) matched.add(`${k},${c}`)
        run = 1
      }
    }
  }
  return matched
}

function makeCleanGrid(): number[][] {
  const g = Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, randomGem))
  while (findMatches(g).size > 0) {
    for (const k of findMatches(g)) {
      const [r, c] = k.split(',').map(Number)
      g[r][c] = randomGem()
    }
  }
  return g
}

export function Match3Game() {
  const { sfx, recordResult } = usePlayroom()
  const TARGET = 1200

  const [grid, setGrid] = useState<number[][]>(() => makeCleanGrid())
  const [selected, setSelected] = useState<[number, number] | null>(null)
  const [movesLeft, setMovesLeft] = useState(18)
  const [score, setScore] = useState(0)
  const [combo, setCombo] = useState(0)
  const [paused, setPaused] = useState(false)
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')

  const restart = useCallback(() => {
    setGrid(makeCleanGrid())
    setSelected(null)
    setMovesLeft(18)
    setScore(0)
    setCombo(0)
    setPaused(false)
    setStatus('playing')
  }, [])

  const resolveCascades = (initial: number[][]) => {
    let g = initial.map((r) => [...r])
    let totalGained = 0
    let chain = 0
    while (true) {
      const matches = findMatches(g)
      if (matches.size === 0) break
      chain++
      totalGained += matches.size * 35 * chain
      for (const k of matches) {
        const [r, c] = k.split(',').map(Number)
        g[r][c] = -1
      }
      // Gravity drop & refill
      for (let c = 0; c < SIZE; c++) {
        const col: number[] = []
        for (let r = SIZE - 1; r >= 0; r--) if (g[r][c] !== -1) col.push(g[r][c])
        while (col.length < SIZE) col.push(randomGem())
        for (let r = SIZE - 1; r >= 0; r--) g[r][c] = col[SIZE - 1 - r]
      }
    }
    return { g, totalGained, chain }
  }

  const handleTile = (r: number, c: number) => {
    if (paused || status !== 'playing') return
    if (!selected) {
      setSelected([r, c])
      sfx('click')
      return
    }
    const [sr, sc] = selected
    if (sr === r && sc === c) {
      setSelected(null)
      return
    }
    if (Math.abs(sr - r) + Math.abs(sc - c) !== 1) {
      setSelected([r, c])
      sfx('click')
      return
    }

    // Attempt swap
    const swapped = grid.map((row) => [...row])
    ;[swapped[sr][sc], swapped[r][c]] = [swapped[r][c], swapped[sr][sc]]
    if (findMatches(swapped).size === 0) {
      sfx('mismatch')
      setSelected(null)
      return
    }

    const { g, totalGained, chain } = resolveCascades(swapped)
    const nextScore = score + totalGained
    const nextMoves = movesLeft - 1
    setGrid(g)
    setScore(nextScore)
    setCombo(chain)
    setMovesLeft(nextMoves)
    setSelected(null)
    sfx(chain >= 2 ? 'match' : 'pop')

    if (nextScore >= TARGET) {
      setStatus('won')
      celebrateGrandWin()
      sfx('win')
      recordResult({ gameId: 'match3', won: true, score: nextScore })
    } else if (nextMoves <= 0) {
      setStatus('lost')
      sfx('lose')
      recordResult({ gameId: 'match3', won: false, score: nextScore })
    }
  }

  return (
    <GameShell
      gameId="match3"
      subtitle={`Swap adjacent crystals to score ${TARGET} points in 18 moves`}
      score={score}
      paused={paused}
      disablePause={status !== 'playing'}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={restart}
      headerExtra={
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold">
          <div className="flex items-center gap-3">
            <span className="text-[#38BDF8] font-mono">MOVES LEFT: {movesLeft}</span>
            <span className="text-[#84CC16] font-mono">TARGET: {score}/{TARGET}</span>
          </div>
          {combo >= 2 && <span className="px-2.5 py-0.5 rounded bg-[#FB923C]/20 text-[#FB923C]">{combo}× CASCADE!</span>}
        </div>
      }
    >
      <div className="pv-card rounded-2xl p-4 sm:p-6 flex flex-col items-center gap-5">
        <div className="w-full max-w-md h-2 rounded-full bg-[#1C253D] overflow-hidden">
          <div className="h-full bg-gradient-to-r from-[#8B5CF6] via-[#EC4899] to-[#84CC16] transition-all" style={{ width: `${Math.min(100, (score / TARGET) * 100)}%` }} />
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2 bg-[#090D16] p-3 rounded-2xl border border-[#2A3759]">
          {grid.map((row, r) =>
            row.map((val, c) => {
              const gem = GEMS[val] ?? GEMS[0]
              const isSel = selected?.[0] === r && selected?.[1] === c
              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => handleTile(r, c)}
                  className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center transition-all cursor-pointer border ${
                    isSel ? 'bg-[#253152] border-[#FDE047] scale-110' : 'bg-[#12192B] hover:bg-[#1A2440] border-[#1F2C4A]'
                  }`}
                >
                  <svg viewBox="0 0 36 36" className="w-7 h-7 sm:w-8 sm:h-8">
                    <polygon points="18,3 32,18 18,33 4,18" fill={gem.color} />
                    <polygon points="18,7 26,18 18,24 10,18" fill="#FFFFFF" opacity="0.28" />
                  </svg>
                </button>
              )
            })
          )}
        </div>

        {status !== 'playing' && (
          <div className="rounded-xl bg-[#0D1324] border border-[#8B5CF6]/60 p-5 text-center space-y-2 max-w-sm w-full">
            <Trophy className="w-8 h-8 mx-auto text-[#84CC16]" />
            <h3 className="font-display font-bold text-xl text-white">
              {status === 'won' ? 'Crystal Target Crushed!' : 'Out of Moves!'}
            </h3>
            <p className="text-xs text-[#94A3B8]">Score: {score}</p>
            <button onClick={restart} className="px-5 py-2 rounded-lg bg-[#8B5CF6] text-white font-bold text-xs cursor-pointer">
              Play Again
            </button>
          </div>
        )}
      </div>
    </GameShell>
  )
}
