import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Flag, Heart, Sparkles, Trophy } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { formatTime } from '../../../utils/storage'
import { GameShell } from '../../common/GameShell'

type CatGridKey = 'cozy' | 'classic' | 'chaotic'

const CAT_CONFIGS: Record<CatGridKey, { label: string; size: number; cats: number; cellClass: string }> = {
  cozy: { label: 'Cozy 7×7 (7 Cats)', size: 7, cats: 7, cellClass: 'w-10 h-10 sm:w-12 sm:h-12 text-base' },
  classic: { label: 'Classic 9×9 (12 Cats)', size: 9, cats: 12, cellClass: 'w-8 h-8 sm:w-10 sm:h-10 text-sm' },
  chaotic: { label: 'Chaotic 12×12 (24 Cats)', size: 12, cats: 24, cellClass: 'w-6.5 h-6.5 sm:w-8 sm:h-8 text-xs' },
}

interface Tile {
  hasCat: boolean
  revealed: boolean
  flagged: boolean
  adjacent: number
  woken?: boolean
}

function SleepingCatIcon({ awake = false, className = 'w-6 h-6' }: { awake?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none">
      <polygon points="10,20 14,9 22,17" fill={awake ? '#FFB39B' : '#FFD39B'} stroke="#7D5229" strokeWidth="2.2" strokeLinejoin="round" />
      <polygon points="38,20 34,9 26,17" fill={awake ? '#FFB39B' : '#FFD39B'} stroke="#7D5229" strokeWidth="2.2" strokeLinejoin="round" />
      <ellipse cx="24" cy="27" rx="16" ry="13" fill={awake ? '#FFB39B' : '#FFD39B'} stroke="#7D5229" strokeWidth="2.2" />
      {awake ? (
        <>
          <circle cx="18" cy="25" r="3" fill="#FFFFFF" stroke="#5D3A1A" strokeWidth="1.5" />
          <circle cx="30" cy="25" r="3" fill="#FFFFFF" stroke="#5D3A1A" strokeWidth="1.5" />
          <circle cx="18" cy="25" r="1.4" fill="#32231B" />
          <circle cx="30" cy="25" r="1.4" fill="#32231B" />
          <circle cx="24" cy="31" r="2.2" fill="#D95B87" />
        </>
      ) : (
        <>
          <path d="M15 26C17 29 20 29 22 26" stroke="#6B4423" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M26 26C28 29 31 29 33 26" stroke="#6B4423" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M22 31L24 33L26 31" stroke="#B55A7A" strokeWidth="1.8" strokeLinecap="round" />
          <ellipse cx="14" cy="30" rx="2.8" ry="1.6" fill="#FF9FC2" opacity="0.7" />
          <ellipse cx="34" cy="30" rx="2.8" ry="1.6" fill="#FF9FC2" opacity="0.7" />
        </>
      )}
    </svg>
  )
}

function createEmptyBoard(size: number): Tile[][] {
  return Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({
      hasCat: false,
      revealed: false,
      flagged: false,
      adjacent: 0,
    }))
  )
}

function populateCats(size: number, totalCats: number, safeR: number, safeC: number): Tile[][] {
  const board = createEmptyBoard(size)
  let placed = 0
  while (placed < totalCats) {
    const r = Math.floor(Math.random() * size)
    const c = Math.floor(Math.random() * size)
    const nearStart = Math.abs(r - safeR) <= 1 && Math.abs(c - safeC) <= 1
    if (!board[r][c].hasCat && !nearStart) {
      board[r][c].hasCat = true
      placed++
    }
  }
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c].hasCat) continue
      let count = 0
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          const nr = r + dr
          const nc = c + dc
          if (nr >= 0 && nr < size && nc >= 0 && nc < size && board[nr][nc].hasCat) {
            count++
          }
        }
      }
      board[r][c].adjacent = count
    }
  }
  return board
}

const NUM_COLORS: Record<number, string> = {
  1: 'text-[#3B7EB8]',
  2: 'text-[#2E8C6B]',
  3: 'text-[#C25382]',
  4: 'text-[#6A4F9E]',
  5: 'text-[#C47E1A]',
  6: 'text-[#32858F]',
  7: 'text-[#734C8A]',
  8: 'text-[#4A4154]',
}

export function DontWakeCatGame() {
  const { sfx, recordResult } = usePlayroom()

  const [mode, setMode] = useState<CatGridKey>('cozy')
  const cfg = CAT_CONFIGS[mode]

  const [board, setBoard] = useState<Tile[][]>(() => createEmptyBoard(cfg.size))
  const [initialized, setInitialized] = useState(false)
  const [flagTool, setFlagTool] = useState(false)
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')
  const [score, setScore] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)

  const restart = useCallback((nextMode: CatGridKey) => {
    setMode(nextMode)
    setBoard(createEmptyBoard(CAT_CONFIGS[nextMode].size))
    setInitialized(false)
    setFlagTool(false)
    setStatus('playing')
    setScore(0)
    setElapsed(0)
    setPaused(false)
  }, [])

  useEffect(() => {
    if (!initialized || status !== 'playing' || paused) return
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(id)
  }, [initialized, status, paused])

  const flagCount = board.flat().filter((t) => t.flagged).length

  const revealFlood = (grid: Tile[][], startR: number, startC: number) => {
    const size = grid.length
    const stack = [[startR, startC]]
    let revealedNow = 0
    while (stack.length > 0) {
      const [r, c] = stack.pop()!
      if (r < 0 || r >= size || c < 0 || c >= size) continue
      const tile = grid[r][c]
      if (tile.revealed || tile.flagged || tile.hasCat) continue
      tile.revealed = true
      revealedNow++
      if (tile.adjacent === 0) {
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr !== 0 || dc !== 0) stack.push([r + dr, c + dc])
          }
        }
      }
    }
    return revealedNow
  }

  const toggleFlag = (r: number, c: number) => {
    if (status !== 'playing' || paused || !initialized) return
    const tile = board[r][c]
    if (tile.revealed) return
    sfx('flag')
    setBoard((prev) => {
      const next = prev.map((row) => row.map((t) => ({ ...t })))
      next[r][c].flagged = !next[r][c].flagged
      return next
    })
  }

  const handleCell = (r: number, c: number) => {
    if (status !== 'playing' || paused) return
    if (flagTool) {
      toggleFlag(r, c)
      return
    }
    const existing = board[r][c]
    if (existing.revealed || existing.flagged) return

    let nextBoard: Tile[][]
    if (!initialized) {
      nextBoard = populateCats(cfg.size, cfg.cats, r, c)
      setInitialized(true)
    } else {
      nextBoard = board.map((row) => row.map((t) => ({ ...t })))
    }

    const clicked = nextBoard[r][c]
    if (clicked.hasCat) {
      // Woke a sleeping cat!
      clicked.revealed = true
      clicked.woken = true
      for (const row of nextBoard) {
        for (const t of row) {
          if (t.hasCat) t.revealed = true
        }
      }
      setBoard(nextBoard)
      setStatus('lost')
      sfx('meow')
      recordResult({
        gameId: 'cats',
        won: false,
        score,
        timeSeconds: elapsed,
        meta: { catGridSize: cfg.size },
      })
      return
    }

    const opened = revealFlood(nextBoard, r, c)
    const gained = opened * 20
    const nextScore = score + gained
    setScore(nextScore)
    sfx(opened >= 4 ? 'pop' : 'click')

    // Check victory
    const safeRemaining = nextBoard.flat().filter((t) => !t.hasCat && !t.revealed).length
    if (safeRemaining === 0) {
      for (const row of nextBoard) {
        for (const t of row) {
          if (t.hasCat) t.flagged = true
        }
      }
      const finalScore = nextScore + cfg.cats * 40 + Math.max(0, 220 - elapsed * 2)
      setBoard(nextBoard)
      setScore(finalScore)
      setStatus('won')
      celebrateGrandWin()
      sfx('purr')
      recordResult({
        gameId: 'cats',
        won: true,
        score: finalScore,
        timeSeconds: elapsed,
        meta: { catGridSize: cfg.size },
      })
      return
    }

    setBoard(nextBoard)
  }

  return (
    <GameShell
      gameId="cats"
      subtitle="Clear every safe cushion without disturbing a single napping cat"
      score={score}
      elapsedSeconds={elapsed}
      paused={paused}
      disablePause={status !== 'playing'}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={() => restart(mode)}
      headerExtra={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(CAT_CONFIGS) as CatGridKey[]).map((key) => (
              <button
                key={key}
                onClick={() => {
                  sfx('pop')
                  restart(key)
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  mode === key
                    ? 'bg-[#6E54A8] border-[#6E54A8] text-white shadow-sm'
                    : 'bg-white/85 border-[#D6C6FA] text-[#5B4B92] hover:bg-white'
                }`}
              >
                {CAT_CONFIGS[key].label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3 py-1.5 rounded-full bg-white/85 border border-white text-xs font-bold text-[#6A4F9E]">
              Cats left: {Math.max(0, cfg.cats - flagCount)}
            </span>
          </div>
        </div>
      }
    >
      <div className="rounded-[2.25rem] bg-gradient-to-br from-[#F1EAFF] via-[#E8F4FF] to-[#FFEBF1] border border-[#D7C7FA] shadow-cozy p-4 sm:p-6 flex flex-col items-center gap-4">
        {/* Tool toggle */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <div className="inline-flex rounded-full bg-white p-1 border border-[#DBCCF8] shadow-sm">
            <button
              onClick={() => {
                sfx('click')
                setFlagTool(false)
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                !flagTool ? 'bg-[#C9B8F7] text-[#3B2A6B]' : 'text-[#786884]'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Tiptoe / Peek
            </button>
            <button
              onClick={() => {
                sfx('click')
                setFlagTool(true)
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors ${
                flagTool ? 'bg-[#FF9FC2] text-[#6B2142]' : 'text-[#786884]'
              }`}
            >
              <Flag className="w-3.5 h-3.5" /> Mark Cat
            </button>
          </div>
          <span className="text-[11px] font-semibold text-[#7A6B88]">
            Right-click also flags · First click is always safe!
          </span>
        </div>

        {/* Grid */}
        <div className="overflow-x-auto max-w-full pb-2">
          <div className="inline-flex flex-col gap-1 bg-white/80 p-2.5 sm:p-3.5 rounded-[1.75rem] border border-[#DDD0F7] shadow-sm">
            {board.map((row, r) => (
              <div key={r} className="flex gap-1">
                {row.map((tile, c) => (
                  <button
                    key={c}
                    onClick={() => handleCell(r, c)}
                    onContextMenu={(e) => {
                      e.preventDefault()
                      toggleFlag(r, c)
                    }}
                    aria-label={`Tile ${r + 1},${c + 1}`}
                    className={`${cfg.cellClass} rounded-xl border font-extrabold flex items-center justify-center transition-all select-none cursor-pointer ${
                      tile.revealed
                        ? tile.hasCat
                          ? tile.woken
                            ? 'bg-[#FFD6DE] border-[#E07A96]'
                            : 'bg-[#FFF3E3] border-[#EBC08A]'
                          : 'bg-[#FAF7FF] border-[#EDE5FA]'
                        : tile.flagged
                        ? 'bg-[#FFE5EF] border-[#F2A6C4] text-[#C24B79]'
                        : 'bg-gradient-to-br from-[#DFD5FA] to-[#CBE4FF] hover:from-[#D1C3F7] hover:to-[#B8DAFF] border-white shadow-[inset_0_-2px_0_rgba(104,78,163,0.16)] active:scale-95'
                    }`}
                  >
                    {tile.revealed ? (
                      tile.hasCat ? (
                        <SleepingCatIcon
                          awake={Boolean(tile.woken)}
                          className={mode === 'chaotic' ? 'w-5 h-5' : 'w-6 h-6 sm:w-7 sm:h-7'}
                        />
                      ) : tile.adjacent > 0 ? (
                        <span className={NUM_COLORS[tile.adjacent]}>{tile.adjacent}</span>
                      ) : null
                    ) : tile.flagged ? (
                      <Flag className={mode === 'chaotic' ? 'w-3 h-3 fill-[#D95B87]' : 'w-4 h-4 fill-[#D95B87]'} />
                    ) : null}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Win / Loss Card */}
        {status !== 'playing' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md rounded-3xl bg-white border-2 border-[#D7C7FA] shadow-cozy-lg p-6 text-center space-y-3"
          >
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FFF3C4] flex items-center justify-center">
              {status === 'won' ? (
                <Trophy className="w-7 h-7 text-[#9A6D12]" />
              ) : (
                <SleepingCatIcon awake className="w-10 h-10" />
              )}
            </div>
            <h3 className="font-display font-bold text-2xl text-[#352B3B]">
              {status === 'won' ? 'Purr-fect Tiptoeing!' : 'Meow! You Woke a Kitty!'}
            </h3>
            <p className="text-sm text-[#70607D]">
              {status === 'won'
                ? `All ${cfg.cats} sleepy cats stayed cozy! Time: ${formatTime(elapsed)} · Score: ${score}`
                : 'They’re forgiving—tuck in the quilt and try a fresh nap grid!'}
            </p>
            <button
              onClick={() => restart(mode)}
              className="inline-flex items-center gap-1.5 px-7 py-2.5 rounded-full bg-[#6E54A8] hover:bg-[#5E4596] text-white text-xs font-bold cursor-pointer"
            >
              <Heart className="w-3.5 h-3.5 fill-white" /> Play Again
            </button>
          </motion.div>
        )}
      </div>
    </GameShell>
  )
}
