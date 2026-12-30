import { useCallback, useEffect, useState } from 'react'
import { Square, Trophy, X } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { formatTime } from '../../../utils/storage'
import { GameShell } from '../../common/GameShell'

interface NonogramPuzzle {
  id: string
  title: string
  size: number
  pattern: number[][]
}

const NONO_PUZZLES: NonogramPuzzle[] = [
  {
    id: 'heart',
    title: 'Neon Heart',
    size: 5,
    pattern: [
      [0, 1, 0, 1, 0],
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1],
      [0, 1, 1, 1, 0],
      [0, 0, 1, 0, 0],
    ],
  },
  {
    id: 'bolt',
    title: 'Cyber Bolt',
    size: 5,
    pattern: [
      [0, 0, 1, 1, 0],
      [0, 1, 1, 0, 0],
      [1, 1, 1, 1, 1],
      [0, 0, 1, 1, 0],
      [0, 1, 1, 0, 0],
    ],
  },
  {
    id: 'crown',
    title: 'Apex Crown',
    size: 5,
    pattern: [
      [1, 0, 1, 0, 1],
      [1, 1, 1, 1, 1],
      [1, 0, 1, 0, 1],
      [1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1],
    ],
  },
  {
    id: 'invader',
    title: 'Arcade Bot (8×8)',
    size: 8,
    pattern: [
      [0, 0, 1, 0, 0, 1, 0, 0],
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 1, 1, 1, 1, 1, 1, 0],
      [1, 1, 0, 1, 1, 0, 1, 1],
      [1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 1, 1, 1, 1, 0, 1],
      [1, 0, 1, 0, 0, 1, 0, 1],
      [0, 0, 1, 1, 1, 1, 0, 0],
    ],
  },
  {
    id: 'rocket',
    title: 'Star Rocket (8×8)',
    size: 8,
    pattern: [
      [0, 0, 0, 1, 1, 0, 0, 0],
      [0, 0, 1, 1, 1, 1, 0, 0],
      [0, 0, 1, 0, 0, 1, 0, 0],
      [0, 0, 1, 1, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 1, 1, 0],
      [1, 1, 0, 1, 1, 0, 1, 1],
      [1, 0, 0, 1, 1, 0, 0, 1],
      [0, 0, 1, 0, 0, 1, 0, 0],
    ],
  },
]

function getRuns(arr: number[]): number[] {
  const runs: number[] = []
  let c = 0
  for (const v of arr) {
    if (v === 1) c++
    else if (c > 0) {
      runs.push(c)
      c = 0
    }
  }
  if (c > 0) runs.push(c)
  return runs.length > 0 ? runs : [0]
}

export function NonogramGame() {
  const { sfx, recordResult } = usePlayroom()
  const [pIdx, setPIdx] = useState(0)
  const puzzle = NONO_PUZZLES[pIdx]

  const makeEmpty = (size: number) => Array.from({ length: size }, () => Array(size).fill(0))
  // 0 = empty, 1 = filled, 2 = cross
  const [grid, setGrid] = useState<number[][]>(() => makeEmpty(puzzle.size))
  const [tool, setTool] = useState<'fill' | 'mark'>('fill')
  const [score, setScore] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)
  const [won, setWon] = useState(false)

  const restart = useCallback((idx: number) => {
    setPIdx(idx)
    setGrid(makeEmpty(NONO_PUZZLES[idx].size))
    setScore(0)
    setElapsed(0)
    setPaused(false)
    setWon(false)
  }, [])

  useEffect(() => {
    if (won || paused) return
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(id)
  }, [won, paused])

  const rowClues = puzzle.pattern.map((row) => getRuns(row))
  const colClues = Array.from({ length: puzzle.size }, (_, c) => getRuns(puzzle.pattern.map((row) => row[c])))

  const toggle = (r: number, c: number, mode: 'fill' | 'mark') => {
    if (won || paused) return
    const targetVal = mode === 'fill' ? 1 : 2
    const next = grid.map((row) => [...row])
    next[r][c] = next[r][c] === targetVal ? 0 : targetVal
    setGrid(next)
    sfx(mode === 'fill' ? 'pop' : 'click')

    // Check solved (all 1s match pattern)
    const solved = puzzle.pattern.every((row, ri) => row.every((v, ci) => (v === 1 ? next[ri][ci] === 1 : next[ri][ci] !== 1)))
    if (solved) {
      const finalScore = puzzle.size * puzzle.size * 15 + Math.max(0, 220 - elapsed)
      setScore(finalScore)
      setWon(true)
      celebrateGrandWin()
      sfx('win')
      recordResult({ gameId: 'nonogram', won: true, score: finalScore, timeSeconds: elapsed })
    }
  }

  return (
    <GameShell
      gameId="nonogram"
      subtitle={`${puzzle.title} — Fill tiles to match every row & column clue`}
      score={score}
      elapsedSeconds={elapsed}
      paused={paused}
      disablePause={won}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={() => restart(pIdx)}
      headerExtra={
        <div className="flex flex-wrap gap-2">
          {NONO_PUZZLES.map((p, idx) => (
            <button
              key={p.id}
              onClick={() => restart(idx)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                pIdx === idx ? 'bg-[#84CC16] border-[#84CC16] text-[#090D16]' : 'bg-[#141B2D] border-[#26324E] text-[#CBD5E1]'
              }`}
            >
              {p.title}
            </button>
          ))}
        </div>
      }
    >
      <div className="pv-card rounded-2xl p-5 sm:p-7 flex flex-col items-center gap-5">
        <div className="inline-flex rounded-xl bg-[#0D1324] p-1 border border-[#26324E]">
          <button
            onClick={() => setTool('fill')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              tool === 'fill' ? 'bg-[#84CC16] text-[#090D16]' : 'text-[#94A3B8]'
            }`}
          >
            <Square className="w-3.5 h-3.5 fill-current" /> Fill Tile
          </button>
          <button
            onClick={() => setTool('mark')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              tool === 'mark' ? 'bg-[#F43F5E] text-white' : 'text-[#94A3B8]'
            }`}
          >
            <X className="w-3.5 h-3.5" /> Mark Empty
          </button>
        </div>

        <div className="overflow-x-auto max-w-full pb-2">
          <div className="inline-grid gap-1" style={{ gridTemplateColumns: `auto repeat(${puzzle.size}, minmax(0, 1fr))` }}>
            <div />
            {colClues.map((clue, c) => (
              <div key={c} className="flex flex-col justify-end items-center pb-1.5 font-mono text-[11px] font-bold text-[#38BDF8]">
                {clue.map((n, i) => <span key={i}>{n}</span>)}
              </div>
            ))}

            {grid.map((row, r) => (
              <div key={r} className="contents">
                <div className="flex items-center justify-end pr-2.5 gap-1 font-mono text-[11px] font-bold text-[#84CC16]">
                  {rowClues[r].map((n, i) => <span key={i}>{n}</span>)}
                </div>
                {row.map((val, c) => (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => toggle(r, c, tool)}
                    onContextMenu={(e) => { e.preventDefault(); toggle(r, c, 'mark') }}
                    className={`${puzzle.size === 8 ? 'w-8 h-8 sm:w-10 sm:h-10' : 'w-11 h-11 sm:w-13 sm:h-13'} rounded-lg border flex items-center justify-center transition-all cursor-pointer ${
                      val === 1
                        ? 'bg-[#84CC16] border-[#D9F99D] shadow-[0_0_12px_-3px_rgba(132,204,22,0.8)]'
                        : val === 2
                        ? 'bg-[#172038] border-[#2C3A5E] text-[#FB7185]'
                        : 'bg-[#0E1426] hover:bg-[#192340] border-[#243150]'
                    }`}
                  >
                    {val === 2 && <X className="w-4 h-4" />}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        {won && (
          <div className="rounded-xl bg-[#0D1324] border border-[#84CC16]/60 p-5 text-center space-y-2 max-w-sm w-full">
            <Trophy className="w-8 h-8 mx-auto text-[#84CC16]" />
            <h3 className="font-display font-bold text-xl text-white">Artwork Revealed: {puzzle.title}!</h3>
            <p className="text-xs text-[#94A3B8]">Time: {formatTime(elapsed)} · Score: {score}</p>
            <button onClick={() => restart((pIdx + 1) % NONO_PUZZLES.length)} className="px-5 py-2 rounded-lg bg-[#84CC16] text-[#090D16] font-extrabold text-xs cursor-pointer">
              Next Pattern →
            </button>
          </div>
        )}
      </div>
    </GameShell>
  )
}
