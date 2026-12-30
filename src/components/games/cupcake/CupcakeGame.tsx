import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Heart,
  HelpCircle,
  Lock,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { burstPastelConfetti, celebrateGrandWin } from '../../../utils/confetti'
import { formatTime } from '../../../utils/storage'
import { GameShell } from '../../common/GameShell'
import { CupcakeSvg } from './CupcakeSvg'

type CellMark = 'hidden' | 'cupcake' | 'empty' | 'wrong' | 'clue'

interface ClueInfo {
  dir: 'left' | 'right'
  rowHint: boolean
  adjCount: number
}

interface CupcakePuzzle {
  size: number
  solution: number[] // solution[row] = col (shuffled permutation)
  marks: CellMark[][]
  clues: Record<string, ClueInfo>
}

const SIZES = [
  { size: 4, label: '4×4 Easy', color: 'bg-[#FFE5EF] text-[#AD4470] border-[#F6C4D8]' },
  { size: 5, label: '5×5 Medium', color: 'bg-[#EFE8FF] text-[#664A9A] border-[#D9C8F7]' },
  { size: 6, label: '6×6 Hard', color: 'bg-[#E2F2FF] text-[#35699E] border-[#C1E0FA]' },
  { size: 8, label: '8×8 Expert', color: 'bg-[#FFF3C4] text-[#9A6D12] border-[#F3DC98]' },
]

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function generatePuzzle(size: number): CupcakePuzzle {
  // Shuffled permutation guarantees EXACTLY ONE cupcake per row and column
  const solution = shuffleArray(Array.from({ length: size }, (_, i) => i))
  const marks: CellMark[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => 'hidden' as CellMark)
  )
  const clues: Record<string, ClueInfo> = {}

  const countAdj = (r: number, c: number) => {
    let total = 0
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        if (dr === 0 && dc === 0) continue
        const nr = r + dr
        const nc = c + dc
        if (nr >= 0 && nr < size && nc >= 0 && nc < size && solution[nr] === nc) {
          total++
        }
      }
    }
    return total
  }

  // Reveal 1 friendly starter cupcake on 4x4, 5x5, 6x6 and helpful aroma arrow clues so deduction feels fair
  const starterRows = size <= 4 ? 1 : size <= 6 ? 1 : 2
  const shuffledRows = shuffleArray(Array.from({ length: size }, (_, i) => i))
  for (let i = 0; i < starterRows; i++) {
    const r = shuffledRows[i]
    marks[r][solution[r]] = 'cupcake'
  }

  // Place helpful directional aroma clue tiles in empty cells
  const targetClues = size === 4 ? 3 : size === 5 ? 4 : size === 6 ? 6 : 10
  let placed = 0
  const candidates = shuffleArray(
    Array.from({ length: size * size }, (_, idx) => ({
      r: Math.floor(idx / size),
      c: idx % size,
    })).filter(({ r, c }) => solution[r] !== c && marks[r][c] === 'hidden')
  )
  for (const { r, c } of candidates) {
    if (placed >= targetClues) break
    marks[r][c] = 'clue'
    clues[`${r}-${c}`] = {
      dir: solution[r] < c ? 'left' : 'right',
      rowHint: true,
      adjCount: countAdj(r, c),
    }
    placed++
  }

  return { size, solution, marks, clues }
}

export function CupcakeGame() {
  const { state, sfx, recordResult } = usePlayroom()

  const [size, setSize] = useState(4)
  const [puzzle, setPuzzle] = useState<CupcakePuzzle>(() => generatePuzzle(4))
  const [tool, setTool] = useState<'cupcake' | 'empty'>('cupcake')
  const [lives, setLives] = useState(3)
  const [score, setScore] = useState(0)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')
  const [shakeCell, setShakeCell] = useState<string | null>(null)
  const [autoCross, setAutoCross] = useState(true)
  const [sparkleCell, setSparkleCell] = useState<string | null>(null)

  const startNew = useCallback(
    (nextSize: number) => {
      setSize(nextSize)
      setPuzzle(generatePuzzle(nextSize))
      setLives(3)
      setScore(0)
      setHintsUsed(0)
      setElapsed(0)
      setPaused(false)
      setStatus('playing')
      setShakeCell(null)
      setSparkleCell(null)
    },
    []
  )

  useEffect(() => {
    if (status !== 'playing' || paused) return
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(id)
  }, [status, paused])

  const foundCount = puzzle.marks.reduce(
    (sum, row, r) => sum + (row[puzzle.solution[r]] === 'cupcake' ? 1 : 0),
    0
  )

  const markCell = (r: number, c: number, mode: 'cupcake' | 'empty') => {
    if (status !== 'playing' || paused) return
    const current = puzzle.marks[r][c]
    if (current === 'cupcake' || current === 'wrong' || current === 'clue') return

    if (mode === 'empty') {
      sfx('click')
      setPuzzle((prev) => {
        const nextMarks = prev.marks.map((row) => [...row])
        nextMarks[r][c] = current === 'empty' ? 'hidden' : 'empty'
        return { ...prev, marks: nextMarks }
      })
      return
    }

    // Cupcake guess
    if (puzzle.solution[r] === c) {
      sfx('correct')
      setSparkleCell(`${r}-${c}`)
      setTimeout(() => setSparkleCell(null), 600)

      const nextMarks = puzzle.marks.map((row) => [...row])
      nextMarks[r][c] = 'cupcake'
      if (autoCross) {
        for (let i = 0; i < puzzle.size; i++) {
          if (i !== c && nextMarks[r][i] === 'hidden') nextMarks[r][i] = 'empty'
          if (i !== r && nextMarks[i][c] === 'hidden') nextMarks[i][c] = 'empty'
        }
      }

      const gained = 120 * (size >= 6 ? 2 : 1)
      const nextScore = score + gained
      setScore(nextScore)
      setPuzzle((prev) => ({ ...prev, marks: nextMarks }))

      // Check victory
      const allFound = nextMarks.every(
        (row, rowIdx) => row[puzzle.solution[rowIdx]] === 'cupcake'
      )
      if (allFound) {
        const finalScore = Math.max(
          200,
          nextScore + lives * 150 + Math.max(0, 260 - elapsed * 2) - hintsUsed * 60
        )
        setScore(finalScore)
        setStatus('won')
        celebrateGrandWin()
        sfx('win')
        recordResult({
          gameId: 'cupcake',
          won: true,
          score: finalScore,
          timeSeconds: elapsed,
          meta: { cupcakeSize: size, perfectLives: lives === 3, hintsUsed },
        })
      }
    } else {
      // Wrong guess -> lose a life & give aroma direction hint!
      sfx('wrong')
      setShakeCell(`${r}-${c}`)
      setTimeout(() => setShakeCell(null), 480)

      const nextLives = lives - 1
      setLives(nextLives)

      setPuzzle((prev) => {
        const nextMarks = prev.marks.map((row) => [...row])
        nextMarks[r][c] = 'wrong'
        const nextClues = { ...prev.clues }
        let adj = 0
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            if (dr === 0 && dc === 0) continue
            const nr = r + dr
            const nc = c + dc
            if (nr >= 0 && nr < prev.size && nc >= 0 && nc < prev.size && prev.solution[nr] === nc) {
              adj++
            }
          }
        }
        nextClues[`${r}-${c}`] = {
          dir: prev.solution[r] < c ? 'left' : 'right',
          rowHint: true,
          adjCount: adj,
        }
        return { ...prev, marks: nextMarks, clues: nextClues }
      })

      if (nextLives <= 0) {
        setStatus('lost')
        sfx('lose')
        recordResult({
          gameId: 'cupcake',
          won: false,
          score,
          timeSeconds: elapsed,
          meta: { cupcakeSize: size },
        })
      }
    }
  }

  const useHint = () => {
    if (status !== 'playing' || paused) return
    const unfoundRows = Array.from({ length: size }, (_, r) => r).filter(
      (r) => puzzle.marks[r][puzzle.solution[r]] !== 'cupcake'
    )
    if (unfoundRows.length === 0) return
    const targetRow = unfoundRows[Math.floor(Math.random() * unfoundRows.length)]
    const targetCol = puzzle.solution[targetRow]
    setHintsUsed((h) => h + 1)
    setScore((s) => Math.max(0, s - 60))
    sfx('hint')
    burstPastelConfetti()
    markCell(targetRow, targetCol, 'cupcake')
  }

  const nextUnlockSize =
    size === 4 ? 5 : size === 5 ? 6 : size === 6 ? 8 : null

  // Responsive cell sizing
  const cellSizeClass =
    size <= 4
      ? 'w-14 h-14 sm:w-16 sm:h-16'
      : size === 5
      ? 'w-12 h-12 sm:w-15 sm:h-15'
      : size === 6
      ? 'w-10 h-10 sm:w-13 sm:h-13'
      : 'w-8 h-8 sm:w-11 sm:h-11'

  return (
    <GameShell
      gameId="cupcake"
      subtitle="Exactly one cupcake in every row & every column"
      score={score}
      elapsedSeconds={elapsed}
      paused={paused}
      disablePause={status !== 'playing'}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={() => startNew(size)}
      headerExtra={
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Size unlocks */}
          <div className="flex flex-wrap gap-2">
            {SIZES.map((opt) => {
              const unlocked = state.unlockedCupcakeSizes.includes(opt.size)
              const active = size === opt.size
              return (
                <button
                  key={opt.size}
                  disabled={!unlocked}
                  onClick={() => {
                    sfx('pop')
                    startNew(opt.size)
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-all ${
                    active
                      ? 'bg-[#D96C98] border-[#D96C98] text-white shadow-sm cursor-pointer'
                      : unlocked
                      ? `${opt.color} hover:opacity-90 cursor-pointer`
                      : 'bg-[#F5EFF3] border-[#E4D8E1] text-[#A998A8] cursor-not-allowed'
                  }`}
                >
                  {!unlocked && <Lock className="w-3 h-3" />}
                  {opt.label}
                </button>
              )
            })}
          </div>

          {/* Lives */}
          <div className="flex items-center gap-1.5 bg-white/85 px-3 py-1.5 rounded-full border border-white">
            {[0, 1, 2].map((i) => (
              <Heart
                key={i}
                className={`w-4 h-4 transition-all ${
                  i < lives
                    ? 'text-[#E85B8E] fill-[#E85B8E] scale-100'
                    : 'text-[#DECED7] scale-90'
                }`}
              />
            ))}
          </div>
        </div>
      }
    >
      <div className="rounded-[2.25rem] bg-gradient-to-br from-[#FFF1F6] via-[#FFF9F2] to-[#FFF6DD] border border-[#F7C7DA] shadow-cozy p-4 sm:p-6 flex flex-col items-center gap-4">
        {/* Controls strip */}
        <div className="w-full max-w-2xl flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-full bg-white p-1 border border-[#F5CBD9] shadow-sm">
            <button
              onClick={() => {
                sfx('click')
                setTool('cupcake')
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                tool === 'cupcake' ? 'bg-[#FF9FC2] text-[#6B2142]' : 'text-[#7F6D7C]'
              }`}
            >
              <CupcakeSvg variant={0} className="w-4 h-4" /> Place Cupcake
            </button>
            <button
              onClick={() => {
                sfx('click')
                setTool('empty')
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                tool === 'empty' ? 'bg-[#EDE3FF] text-[#563E8A]' : 'text-[#7F6D7C]'
              }`}
            >
              <X className="w-3.5 h-3.5" /> Mark Empty
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label className="text-[11px] font-semibold text-[#8A6D7E] flex items-center gap-1.5 bg-white/80 px-3 py-1.5 rounded-full border border-[#F2D9E3] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={autoCross}
                onChange={(e) => setAutoCross(e.target.checked)}
                className="accent-[#D96C98]"
              />
              Auto-mark row/col
            </label>

            <button
              onClick={useHint}
              disabled={status !== 'playing'}
              className="px-3.5 py-1.5 rounded-full bg-[#FFF2C2] hover:bg-[#FFE699] border border-[#F0D57C] text-[#8E6514] text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <HelpCircle className="w-3.5 h-3.5" /> Hint
            </button>
          </div>
        </div>

        {/* Progress Pill */}
        <div className="flex items-center gap-3 px-4 py-2 rounded-full bg-white/90 border border-[#F4D0DF] text-xs font-bold text-[#8E3F64]">
          <Sparkles className="w-3.5 h-3.5 text-[#E57BA6]" />
          Cupcakes Found: {foundCount} / {size}
        </div>

        {/* Grid with Row & Column indicators */}
        <div className="overflow-x-auto max-w-full pb-2">
          <div className="inline-flex flex-col gap-1.5 bg-white/75 p-3 sm:p-4 rounded-[2rem] border border-[#F6CDD9] shadow-sm">
            {/* Column indicators */}
            <div className="flex items-center gap-1.5 pl-7 sm:pl-8">
              {Array.from({ length: size }, (_, c) => {
                const colSolved = puzzle.marks.some(
                  (row, r) => puzzle.solution[r] === c && row[c] === 'cupcake'
                )
                return (
                  <div
                    key={c}
                    className={`${cellSizeClass} h-6 sm:h-7 rounded-full flex items-center justify-center text-[10px] font-extrabold transition-colors ${
                      colSolved
                        ? 'bg-[#DDF5EC] text-[#28755C] border border-[#A6E0C8]'
                        : 'bg-[#FFEAF2] text-[#AD4470]'
                    }`}
                  >
                    {colSolved ? <Check className="w-3.5 h-3.5" /> : '0/1'}
                  </div>
                )
              })}
            </div>

            {/* Rows */}
            {puzzle.marks.map((row, r) => {
              const rowSolved = row[puzzle.solution[r]] === 'cupcake'
              return (
                <div key={r} className="flex items-center gap-1.5">
                  {/* Row indicator */}
                  <div
                    className={`w-6 sm:w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-extrabold shrink-0 transition-colors ${
                      rowSolved
                        ? 'bg-[#DDF5EC] text-[#28755C] border border-[#A6E0C8]'
                        : 'bg-[#FFEAF2] text-[#AD4470]'
                    }`}
                  >
                    {rowSolved ? <Check className="w-3 h-3" /> : '1'}
                  </div>

                  {row.map((cell, c) => {
                    const key = `${r}-${c}`
                    const clue = puzzle.clues[key]
                    const isCupcake = cell === 'cupcake'
                    const isWrong = cell === 'wrong'
                    const isClue = cell === 'clue'
                    const isEmpty = cell === 'empty'
                    const isShaking = shakeCell === key
                    const isSparkling = sparkleCell === key

                    return (
                      <motion.button
                        key={c}
                        animate={
                          isShaking
                            ? { x: [0, -6, 6, -4, 4, 0] }
                            : isSparkling
                            ? { scale: [1, 1.18, 1] }
                            : { x: 0, scale: 1 }
                        }
                        transition={{ duration: 0.35 }}
                        onClick={() => markCell(r, c, tool)}
                        onContextMenu={(e) => {
                          e.preventDefault()
                          markCell(r, c, 'empty')
                        }}
                        aria-label={`Row ${r + 1} Column ${c + 1} ${cell}`}
                        className={`${cellSizeClass} rounded-2xl border-2 flex items-center justify-center relative transition-all cursor-pointer select-none ${
                          isCupcake
                            ? 'bg-[#FFFDFB] border-[#E87BA6] shadow-sm'
                            : isWrong
                            ? 'bg-[#FFE2E8] border-[#E88CA5] text-[#B34365]'
                            : isClue
                            ? 'bg-[#F3EEFF] border-[#D5C3F7] text-[#6B4FA6]'
                            : isEmpty
                            ? 'bg-[#F9F1F4] border-[#EBDCE2] text-[#B699A7]'
                            : 'bg-[#FFDCE9]/70 hover:bg-[#FFCDE0] border-[#F6B9CF] hover:scale-[1.04]'
                        }`}
                      >
                        {isCupcake && (
                          <motion.div
                            initial={{ scale: 0, rotate: -20 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                          >
                            <CupcakeSvg
                              variant={r + c}
                              className={size >= 8 ? 'w-6 h-6 sm:w-8 sm:h-8' : 'w-8 h-8 sm:w-11 sm:h-11'}
                            />
                          </motion.div>
                        )}

                        {isEmpty && <X className="w-3.5 h-3.5 opacity-60" />}

                        {(isClue || isWrong) && clue && (
                          <div className="flex flex-col items-center leading-none">
                            {clue.dir === 'left' ? (
                              <ArrowLeft className={size >= 8 ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                            ) : (
                              <ArrowRight className={size >= 8 ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
                            )}
                            {size <= 6 && (
                              <span className="text-[9px] font-bold opacity-75">
                                {isWrong ? '×' : `${clue.adjCount}♥`}
                              </span>
                            )}
                          </div>
                        )}

                        {!isCupcake && !isEmpty && !isClue && !isWrong && status === 'lost' && puzzle.solution[r] === c && (
                          <CupcakeSvg variant={r} className="w-7 h-7 opacity-45" />
                        )}
                      </motion.button>
                    )
                  })}
                </div>
              )
            })}
          </div>
        </div>

        {/* Tiny helper legend */}
        <div className="flex flex-wrap justify-center gap-3 text-[11px] font-semibold text-[#856A7B]">
          <span className="inline-flex items-center gap-1">
            <ArrowLeft className="w-3 h-3 text-[#7B63B8]" />/<ArrowRight className="w-3 h-3 text-[#7B63B8]" /> points toward that row’s cupcake
          </span>
          <span className="inline-flex items-center gap-1">
            Right-click to mark empty
          </span>
          <span>♥ = nearby cupcakes around clue</span>
        </div>

        {/* Win / Loss Card */}
        {status !== 'playing' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className={`w-full max-w-lg rounded-3xl p-6 text-center border-2 ${
              status === 'won'
                ? 'bg-white border-[#F3B5CF] shadow-cozy-lg'
                : 'bg-[#FFF5F7] border-[#F0B8C9]'
            }`}
          >
            <div className="flex justify-center mb-2">
              {status === 'won' ? (
                <div className="w-12 h-12 rounded-2xl bg-[#FFF3C4] text-[#9A6D12] flex items-center justify-center">
                  <Trophy className="w-6 h-6" />
                </div>
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-[#FFE0EA] text-[#B34365] flex items-center justify-center">
                  <Heart className="w-6 h-6" />
                </div>
              )}
            </div>
            <h3 className="font-display font-bold text-2xl text-[#352B3B]">
              {status === 'won' ? 'Bakery Perfected! Sweet Win!' : 'Out of Hearts!'}
            </h3>
            <p className="text-sm text-[#7A6378] mt-1">
              {status === 'won'
                ? `Found all ${size} cupcakes in ${formatTime(elapsed)} · Final Score: ${score}`
                : 'Peek at the faded cupcakes above, then bake a fresh tray!'}
            </p>
            <div className="flex flex-wrap justify-center gap-3 mt-5">
              <button
                onClick={() => startNew(size)}
                className="px-6 py-2.5 rounded-full bg-[#D96C98] hover:bg-[#C65B86] text-white text-xs font-bold cursor-pointer"
              >
                Play {size}×{size} Again
              </button>
              {status === 'won' && nextUnlockSize && (
                <button
                  onClick={() => startNew(nextUnlockSize)}
                  className="px-6 py-2.5 rounded-full bg-[#7B63B8] hover:bg-[#6A52A6] text-white text-xs font-bold cursor-pointer"
                >
                  Unlock & Play {nextUnlockSize}×{nextUnlockSize} →
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </GameShell>
  )
}
