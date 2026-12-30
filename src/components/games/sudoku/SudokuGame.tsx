import { useCallback, useEffect, useState } from 'react'
import { Eraser, Heart, HelpCircle, Pencil, Trophy } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { formatTime } from '../../../utils/storage'
import { GameShell } from '../../common/GameShell'

type Diff = 'easy' | 'medium' | 'hard'
const REMOVALS: Record<Diff, number> = { easy: 32, medium: 42, hard: 52 }

function shuffle<T>(arr: T[]): T[] {
  const c = [...arr]
  for (let i = c.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[c[i], c[j]] = [c[j], c[i]]
  }
  return c
}

function generateSolvedBoard(): number[][] {
  const board = Array.from({ length: 9 }, () => Array(9).fill(0))
  const isValid = (r: number, c: number, n: number) => {
    for (let i = 0; i < 9; i++) {
      if (board[r][i] === n || board[i][c] === n) return false
    }
    const br = Math.floor(r / 3) * 3
    const bc = Math.floor(c / 3) * 3
    for (let dr = 0; dr < 3; dr++) {
      for (let dc = 0; dc < 3; dc++) {
        if (board[br + dr][bc + dc] === n) return false
      }
    }
    return true
  }
  const solve = (pos = 0): boolean => {
    if (pos === 81) return true
    const r = Math.floor(pos / 9)
    const c = pos % 9
    for (const n of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9])) {
      if (isValid(r, c, n)) {
        board[r][c] = n
        if (solve(pos + 1)) return true
        board[r][c] = 0
      }
    }
    return false
  }
  solve()
  return board
}

function buildSudoku(diff: Diff) {
  const solution = generateSolvedBoard()
  const puzzle = solution.map((r) => [...r])
  const positions = shuffle(Array.from({ length: 81 }, (_, i) => i))
  for (let i = 0; i < REMOVALS[diff]; i++) {
    const r = Math.floor(positions[i] / 9)
    const c = positions[i] % 9
    puzzle[r][c] = 0
  }
  return {
    solution,
    given: puzzle.map((r) => r.map((v) => v !== 0)),
    grid: puzzle,
  }
}

export function SudokuGame() {
  const { sfx, recordResult } = usePlayroom()
  const [diff, setDiff] = useState<Diff>('easy')
  const [board, setBoard] = useState(() => buildSudoku('easy'))
  const [notes, setNotes] = useState<Record<string, number[]>>({})
  const [notesMode, setNotesMode] = useState(false)
  const [selected, setSelected] = useState<[number, number] | null>([0, 0])
  const [lives, setLives] = useState(3)
  const [score, setScore] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')

  const restart = useCallback((d: Diff) => {
    setDiff(d)
    setBoard(buildSudoku(d))
    setNotes({})
    setSelected([0, 0])
    setLives(3)
    setScore(0)
    setElapsed(0)
    setPaused(false)
    setStatus('playing')
  }, [])

  useEffect(() => {
    if (status !== 'playing' || paused) return
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(id)
  }, [status, paused])

  const enterNumber = useCallback(
    (num: number) => {
      if (status !== 'playing' || paused || !selected) return
      const [r, c] = selected
      if (board.given[r][c]) return

      if (notesMode && num > 0) {
        const key = `${r}-${c}`
        setNotes((prev) => {
          const cur = prev[key] ?? []
          return { ...prev, [key]: cur.includes(num) ? cur.filter((x) => x !== num) : [...cur, num].sort() }
        })
        sfx('click')
        return
      }

      if (num === 0) {
        setBoard((prev) => {
          const g = prev.grid.map((row) => [...row])
          g[r][c] = 0
          return { ...prev, grid: g }
        })
        sfx('click')
        return
      }

      if (board.solution[r][c] === num) {
        const nextGrid = board.grid.map((row) => [...row])
        nextGrid[r][c] = num
        setBoard((prev) => ({ ...prev, grid: nextGrid }))
        setNotes((prev) => {
          const copy = { ...prev }
          delete copy[`${r}-${c}`]
          return copy
        })
        const nextScore = score + 50
        setScore(nextScore)
        sfx('correct')

        const complete = nextGrid.every((row, ri) => row.every((v, ci) => v === board.solution[ri][ci]))
        if (complete) {
          const finalScore = nextScore + lives * 200 + Math.max(0, 400 - elapsed)
          setScore(finalScore)
          setStatus('won')
          celebrateGrandWin()
          sfx('win')
          recordResult({ gameId: 'sudoku', won: true, score: finalScore, timeSeconds: elapsed })
        }
      } else {
        sfx('wrong')
        const nextLives = lives - 1
        setLives(nextLives)
        if (nextLives <= 0) {
          setStatus('lost')
          sfx('lose')
          recordResult({ gameId: 'sudoku', won: false, score, timeSeconds: elapsed })
        }
      }
    },
    [board, elapsed, lives, notesMode, paused, recordResult, score, selected, sfx, status]
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (status !== 'playing' || paused) return
      if (/^[1-9]$/.test(e.key)) enterNumber(Number(e.key))
      else if (e.key === 'Backspace' || e.key === 'Delete' || e.key === '0') enterNumber(0)
      else if (e.key === 'n' || e.key === 'N') setNotesMode((m) => !m)
      else if (selected) {
        const [r, c] = selected
        if (e.key === 'ArrowUp') setSelected([Math.max(0, r - 1), c])
        if (e.key === 'ArrowDown') setSelected([Math.min(8, r + 1), c])
        if (e.key === 'ArrowLeft') setSelected([r, Math.max(0, c - 1)])
        if (e.key === 'ArrowRight') setSelected([r, Math.min(8, c + 1)])
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enterNumber, paused, selected, status])

  const useHint = () => {
    if (status !== 'playing' || paused) return
    const empties: [number, number][] = []
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (board.grid[r][c] === 0) empties.push([r, c])
      }
    }
    if (empties.length === 0) return
    const [r, c] = selected && board.grid[selected[0]][selected[1]] === 0 ? selected : empties[0]
    setSelected([r, c])
    const nextGrid = board.grid.map((row) => [...row])
    nextGrid[r][c] = board.solution[r][c]
    setBoard((prev) => ({ ...prev, grid: nextGrid }))
    setScore((s) => Math.max(0, s - 40))
    sfx('hint')
    if (nextGrid.every((row, ri) => row.every((v, ci) => v === board.solution[ri][ci]))) {
      setStatus('won')
      celebrateGrandWin()
      recordResult({ gameId: 'sudoku', won: true, score: Math.max(100, score), timeSeconds: elapsed })
    }
  }

  const selVal = selected ? board.grid[selected[0]][selected[1]] : 0

  return (
    <GameShell
      gameId="sudoku"
      subtitle="Fill every row, column & 3×3 block with digits 1–9"
      score={score}
      elapsedSeconds={elapsed}
      paused={paused}
      disablePause={status !== 'playing'}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={() => restart(diff)}
      headerExtra={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2">
            {(['easy', 'medium', 'hard'] as Diff[]).map((d) => (
              <button
                key={d}
                onClick={() => restart(d)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase border cursor-pointer ${
                  diff === d ? 'bg-[#38BDF8] border-[#38BDF8] text-[#090D16]' : 'bg-[#141B2D] border-[#26324E] text-[#CBD5E1]'
                }`}
              >
                {d}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <Heart key={i} className={`w-4 h-4 ${i < lives ? 'text-[#F43F5E] fill-[#F43F5E]' : 'text-[#334155]'}`} />
            ))}
          </div>
        </div>
      }
    >
      <div className="pv-card rounded-2xl p-4 sm:p-6 flex flex-col items-center gap-5">
        {/* Grid */}
        <div className="grid grid-cols-9 border-2 border-[#38BDF8]/80 rounded-xl overflow-hidden bg-[#0D1324] shadow-[0_0_28px_-10px_rgba(56,189,248,0.4)]">
          {board.grid.map((row, r) =>
            row.map((val, c) => {
              const isSel = selected?.[0] === r && selected?.[1] === c
              const isPeer = selected && (selected[0] === r || selected[1] === c || (Math.floor(selected[0] / 3) === Math.floor(r / 3) && Math.floor(selected[1] / 3) === Math.floor(c / 3)))
              const sameNum = selVal !== 0 && val === selVal
              const isGiven = board.given[r][c]
              const cellNotes = notes[`${r}-${c}`] ?? []
              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => setSelected([r, c])}
                  className={`w-9 h-9 sm:w-12 sm:h-12 flex items-center justify-center font-mono text-base sm:text-xl font-bold transition-colors cursor-pointer relative ${
                    c % 3 === 2 && c < 8 ? 'border-r-2 border-r-[#38BDF8]/65' : 'border-r border-r-[#1E2942]'
                  } ${
                    r % 3 === 2 && r < 8 ? 'border-b-2 border-b-[#38BDF8]/65' : 'border-b border-b-[#1E2942]'
                  } ${
                    isSel
                      ? 'bg-[#8B5CF6]/45 text-white'
                      : sameNum
                      ? 'bg-[#38BDF8]/25 text-[#38BDF8]'
                      : isPeer
                      ? 'bg-[#17213B]'
                      : 'bg-[#0D1324]'
                  } ${isGiven ? 'text-[#E2E8F0]' : 'text-[#84CC16]'}`}
                >
                  {val !== 0 ? (
                    val
                  ) : cellNotes.length > 0 ? (
                    <div className="grid grid-cols-3 text-[8px] sm:text-[9px] text-[#94A3B8] leading-none gap-x-0.5">
                      {cellNotes.slice(0, 9).map((n) => <span key={n}>{n}</span>)}
                    </div>
                  ) : null}
                </button>
              )
            })
          )}
        </div>

        {/* Keypad */}
        <div className="flex flex-wrap justify-center gap-1.5 max-w-lg">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
            <button
              key={n}
              onClick={() => enterNumber(n)}
              className="w-10 h-11 sm:w-11 sm:h-12 rounded-xl bg-[#18223A] hover:bg-[#8B5CF6] border border-[#2C3A5E] font-mono font-bold text-lg text-white cursor-pointer transition-colors"
            >
              {n}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          <button
            onClick={() => setNotesMode((m) => !m)}
            className={`px-4 py-2 rounded-lg text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
              notesMode ? 'bg-[#84CC16]/20 border-[#84CC16] text-[#D9F99D]' : 'bg-[#151D33] border-[#26324E] text-[#CBD5E1]'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" /> Notes {notesMode ? 'ON' : 'OFF'}
          </button>
          <button onClick={() => enterNumber(0)} className="px-4 py-2 rounded-lg bg-[#151D33] border border-[#26324E] text-xs font-bold text-[#CBD5E1] flex items-center gap-1.5 cursor-pointer">
            <Eraser className="w-3.5 h-3.5" /> Clear
          </button>
          <button onClick={useHint} className="px-4 py-2 rounded-lg bg-[#FB923C]/20 border border-[#FB923C]/60 text-xs font-bold text-[#FED7AA] flex items-center gap-1.5 cursor-pointer">
            <HelpCircle className="w-3.5 h-3.5" /> Hint
          </button>
        </div>

        {status !== 'playing' && (
          <div className="rounded-xl bg-[#0D1324] border border-[#38BDF8]/50 p-5 text-center max-w-sm w-full space-y-2">
            <Trophy className="w-8 h-8 mx-auto text-[#84CC16]" />
            <h3 className="font-display font-bold text-xl text-white">
              {status === 'won' ? 'Grid Solved!' : 'Out of Lives'}
            </h3>
            <p className="text-xs text-[#94A3B8]">Time: {formatTime(elapsed)} · Score: {score}</p>
            <button onClick={() => restart(diff)} className="px-5 py-2 rounded-lg bg-[#38BDF8] text-[#090D16] font-bold text-xs cursor-pointer">
              Play Again
            </button>
          </div>
        )}
      </div>
    </GameShell>
  )
}
