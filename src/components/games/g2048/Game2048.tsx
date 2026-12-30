import { useCallback, useEffect, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Trophy, Undo2 } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { GameShell } from '../../common/GameShell'

type Board = number[][]
type Dir = 'up' | 'down' | 'left' | 'right'

function spawnTile(board: Board): Board {
  const next = board.map((r) => [...r])
  const empties: [number, number][] = []
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) if (next[r][c] === 0) empties.push([r, c])
  }
  if (empties.length === 0) return next
  const [r, c] = empties[Math.floor(Math.random() * empties.length)]
  next[r][c] = Math.random() < 0.9 ? 2 : 4
  return next
}

function makeFresh(): Board {
  const b = Array.from({ length: 4 }, () => [0, 0, 0, 0])
  return spawnTile(spawnTile(b))
}

function slideLine(line: number[]): { out: number[]; gained: number } {
  const nums = line.filter((n) => n !== 0)
  const out: number[] = []
  let gained = 0
  for (let i = 0; i < nums.length; i++) {
    if (nums[i] === nums[i + 1]) {
      const merged = nums[i] * 2
      out.push(merged)
      gained += merged
      i++
    } else {
      out.push(nums[i])
    }
  }
  while (out.length < 4) out.push(0)
  return { out, gained }
}

function moveBoard(board: Board, dir: Dir): { next: Board; moved: boolean; gained: number } {
  const next = board.map((r) => [...r])
  let moved = false
  let gained = 0

  if (dir === 'left' || dir === 'right') {
    for (let r = 0; r < 4; r++) {
      const row = dir === 'right' ? [...next[r]].reverse() : [...next[r]]
      const { out, gained: g } = slideLine(row)
      const final = dir === 'right' ? out.reverse() : out
      if (final.some((v, i) => v !== next[r][i])) moved = true
      next[r] = final
      gained += g
    }
  } else {
    for (let c = 0; c < 4; c++) {
      const col = [next[0][c], next[1][c], next[2][c], next[3][c]]
      const inArr = dir === 'down' ? [...col].reverse() : col
      const { out, gained: g } = slideLine(inArr)
      const final = dir === 'down' ? out.reverse() : out
      if (final.some((v, i) => v !== col[i])) moved = true
      for (let r = 0; r < 4; r++) next[r][c] = final[r]
      gained += g
    }
  }
  return { next, moved, gained }
}

function hasMoves(b: Board): boolean {
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 4; c++) {
      if (b[r][c] === 0) return true
      if (r < 3 && b[r][c] === b[r + 1][c]) return true
      if (c < 3 && b[r][c] === b[r][c + 1]) return true
    }
  }
  return false
}

const TILE_COLORS: Record<number, string> = {
  0: 'bg-[#12192B] text-transparent',
  2: 'bg-[#1E293B] text-[#E2E8F0] border-[#334155]',
  4: 'bg-[#293548] text-[#F8FAFC] border-[#475569]',
  8: 'bg-[#FB923C]/85 text-[#090D16] border-[#FED7AA]',
  16: 'bg-[#F97316] text-[#090D16] border-[#FDBA74]',
  32: 'bg-[#F43F5E] text-white border-[#FDA4AF]',
  64: 'bg-[#EC4899] text-white border-[#F9A8D4]',
  128: 'bg-[#8B5CF6] text-white border-[#C4B5FD]',
  256: 'bg-[#6366F1] text-white border-[#A5B4FC]',
  512: 'bg-[#38BDF8] text-[#090D16] border-[#BAE6FD]',
  1024: 'bg-[#2DD4BF] text-[#090D16] border-[#99F6E4]',
  2048: 'bg-[#84CC16] text-[#090D16] border-[#D9F99D] shadow-[0_0_24px_rgba(132,204,22,0.85)]',
}

export function Game2048() {
  const { sfx, recordResult } = usePlayroom()
  const [board, setBoard] = useState<Board>(() => makeFresh())
  const [prevState, setPrevState] = useState<{ board: Board; score: number } | null>(null)
  const [score, setScore] = useState(0)
  const [paused, setPaused] = useState(false)
  const [won2048, setWon2048] = useState(false)
  const [keepGoing, setKeepGoing] = useState(false)
  const [gameOver, setGameOver] = useState(false)

  const restart = useCallback(() => {
    setBoard(makeFresh())
    setPrevState(null)
    setScore(0)
    setPaused(false)
    setWon2048(false)
    setKeepGoing(false)
    setGameOver(false)
  }, [])

  const applyMove = useCallback(
    (dir: Dir) => {
      if (paused || gameOver) return
      const { next, moved, gained } = moveBoard(board, dir)
      if (!moved) return
      setPrevState({ board, score })
      const spawned = spawnTile(next)
      const nextScore = score + gained
      setBoard(spawned)
      setScore(nextScore)
      sfx(gained > 0 ? 'pop' : 'click')

      if (!won2048 && !keepGoing && spawned.some((r) => r.some((v) => v >= 2048))) {
        setWon2048(true)
        celebrateGrandWin()
        sfx('win')
        recordResult({ gameId: 'g2048', won: true, score: nextScore })
      } else if (!hasMoves(spawned)) {
        setGameOver(true)
        sfx('lose')
        recordResult({ gameId: 'g2048', won: false, score: nextScore })
      }
    },
    [board, gameOver, keepGoing, paused, recordResult, score, sfx, won2048]
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault()
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') applyMove('up')
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') applyMove('down')
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') applyMove('left')
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') applyMove('right')
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [applyMove])

  const undo = () => {
    if (!prevState) return
    setBoard(prevState.board)
    setScore(prevState.score)
    setPrevState(null)
    setGameOver(false)
    sfx('click')
  }

  return (
    <GameShell
      gameId="g2048"
      subtitle="Arrow keys / WASD or tap directional pads to merge tiles to 2048"
      score={score}
      paused={paused}
      disablePause={gameOver}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={restart}
      headerExtra={
        <div className="flex items-center justify-between">
          <span className="text-xs text-[#94A3B8]">Merge equal numbers into higher powers of 2.</span>
          <button
            disabled={!prevState}
            onClick={undo}
            className="px-3 py-1.5 rounded-lg bg-[#172038] border border-[#2B3A5E] text-xs font-bold text-[#CBD5E1] disabled:opacity-40 flex items-center gap-1.5 cursor-pointer"
          >
            <Undo2 className="w-3.5 h-3.5" /> Undo
          </button>
        </div>
      }
    >
      <div className="pv-card rounded-2xl p-6 flex flex-col items-center gap-6">
        <div className="grid grid-cols-4 gap-2.5 sm:gap-3 bg-[#090D16] p-3 sm:p-4 rounded-2xl border border-[#25304D]">
          {board.flat().map((v, idx) => (
            <div
              key={idx}
              className={`w-16 h-16 sm:w-22 sm:h-22 rounded-xl border flex items-center justify-center font-display font-bold text-xl sm:text-3xl transition-all ${
                TILE_COLORS[v] ?? 'bg-[#FACC15] text-[#090D16] border-[#FEF08A]'
              }`}
            >
              {v || ''}
            </div>
          ))}
        </div>

        {/* Touch controls */}
        <div className="grid grid-cols-3 gap-2 w-40">
          <div />
          <button onClick={() => applyMove('up')} className="p-3 rounded-xl bg-[#192340] border border-[#2E3E66] text-white flex justify-center cursor-pointer"><ArrowUp className="w-5 h-5" /></button>
          <div />
          <button onClick={() => applyMove('left')} className="p-3 rounded-xl bg-[#192340] border border-[#2E3E66] text-white flex justify-center cursor-pointer"><ArrowLeft className="w-5 h-5" /></button>
          <button onClick={() => applyMove('down')} className="p-3 rounded-xl bg-[#192340] border border-[#2E3E66] text-white flex justify-center cursor-pointer"><ArrowDown className="w-5 h-5" /></button>
          <button onClick={() => applyMove('right')} className="p-3 rounded-xl bg-[#192340] border border-[#2E3E66] text-white flex justify-center cursor-pointer"><ArrowRight className="w-5 h-5" /></button>
        </div>

        {(won2048 && !keepGoing) && (
          <div className="rounded-xl bg-[#0D1324] border border-[#84CC16] p-5 text-center space-y-2 max-w-sm w-full">
            <Trophy className="w-8 h-8 mx-auto text-[#84CC16]" />
            <h3 className="font-display font-bold text-xl text-white">You Hit 2048!</h3>
            <div className="flex justify-center gap-2">
              <button onClick={() => setKeepGoing(true)} className="px-4 py-2 rounded-lg bg-[#84CC16] text-[#090D16] font-bold text-xs cursor-pointer">Keep Going</button>
              <button onClick={restart} className="px-4 py-2 rounded-lg bg-[#1E2942] text-white font-bold text-xs cursor-pointer">New Run</button>
            </div>
          </div>
        )}

        {gameOver && (
          <div className="rounded-xl bg-[#0D1324] border border-[#F43F5E]/60 p-5 text-center space-y-2 max-w-sm w-full">
            <h3 className="font-display font-bold text-xl text-white">No Moves Left</h3>
            <p className="text-xs text-[#94A3B8]">Final Score: {score}</p>
            <button onClick={restart} className="px-5 py-2 rounded-lg bg-[#FB923C] text-[#090D16] font-bold text-xs cursor-pointer">Try Again</button>
          </div>
        )}
      </div>
    </GameShell>
  )
}
