import { useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import { Cpu, Trophy, Users } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { GameShell } from '../../common/GameShell'

const ROWS = 6
const COLS = 7
type Disc = 0 | 1 | 2 // 0 empty, 1 orange (P1), 2 blue (P2/AI)
type Mode = 'ai' | 'pvp'

function makeGrid(): Disc[][] {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(0) as Disc[])
}

function getDropRow(grid: Disc[][], col: number): number {
  for (let r = ROWS - 1; r >= 0; r--) {
    if (grid[r][col] === 0) return r
  }
  return -1
}

function checkConnect4(grid: Disc[][]): { winner: Disc; cells: [number, number][] } {
  const dirs = [[0, 1], [1, 0], [1, 1], [1, -1]]
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const player = grid[r][c]
      if (!player) continue
      for (const [dr, dc] of dirs) {
        const line: [number, number][] = [[r, c]]
        for (let k = 1; k < 4; k++) {
          const nr = r + dr * k
          const nc = c + dc * k
          if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS || grid[nr][nc] !== player) break
          line.push([nr, nc])
        }
        if (line.length === 4) return { winner: player, cells: line }
      }
    }
  }
  return { winner: 0, cells: [] }
}

function pickAiCol(grid: Disc[][]): number {
  const valid = Array.from({ length: COLS }, (_, c) => c).filter((c) => getDropRow(grid, c) >= 0)
  // 1. Win if possible
  for (const c of valid) {
    const r = getDropRow(grid, c)
    const copy = grid.map((row) => [...row])
    copy[r][c] = 2
    if (checkConnect4(copy).winner === 2) return c
  }
  // 2. Block player win
  for (const c of valid) {
    const r = getDropRow(grid, c)
    const copy = grid.map((row) => [...row])
    copy[r][c] = 1
    if (checkConnect4(copy).winner === 1) return c
  }
  // 3. Prefer center columns
  const centerOrder = [3, 2, 4, 1, 5, 0, 6].filter((c) => valid.includes(c))
  return centerOrder[Math.floor(Math.random() * Math.min(3, centerOrder.length))] ?? valid[0]
}

export function ConnectFourGame() {
  const { sfx, recordResult } = usePlayroom()
  const [mode, setMode] = useState<Mode>('ai')
  const [grid, setGrid] = useState<Disc[][]>(makeGrid)
  const [turn, setTurn] = useState<1 | 2>(1)
  const [winInfo, setWinInfo] = useState<{ winner: Disc; cells: [number, number][] }>({ winner: 0, cells: [] })
  const [draw, setDraw] = useState(false)
  const [score, setScore] = useState(0)
  const [paused, setPaused] = useState(false)

  const restart = useCallback((m: Mode = mode) => {
    setMode(m)
    setGrid(makeGrid())
    setTurn(1)
    setWinInfo({ winner: 0, cells: [] })
    setDraw(false)
    setPaused(false)
  }, [mode])

  const drop = (col: number) => {
    if (paused || winInfo.winner || draw) return
    if (mode === 'ai' && turn !== 1) return
    const row = getDropRow(grid, col)
    if (row < 0) return

    const next = grid.map((r) => [...r])
    next[row][col] = turn
    sfx('pop')

    const res = checkConnect4(next)
    setGrid(next)
    if (res.winner) {
      setWinInfo(res)
      celebrateGrandWin()
      sfx('win')
      const nextScore = score + 200
      setScore(nextScore)
      recordResult({ gameId: 'connect4', won: true, score: nextScore })
      return
    }
    if (next[0].every((c) => c !== 0)) {
      setDraw(true)
      sfx('mismatch')
      return
    }

    if (mode === 'pvp') {
      setTurn(turn === 1 ? 2 : 1)
    } else {
      setTurn(2)
      window.setTimeout(() => {
        const aiCol = pickAiCol(next)
        const aiRow = getDropRow(next, aiCol)
        if (aiRow < 0) return
        const aiGrid = next.map((r) => [...r])
        aiGrid[aiRow][aiCol] = 2
        sfx('click')
        setGrid(aiGrid)
        const aiRes = checkConnect4(aiGrid)
        if (aiRes.winner) {
          setWinInfo(aiRes)
          sfx('lose')
          recordResult({ gameId: 'connect4', won: false, score })
        } else if (aiGrid[0].every((c) => c !== 0)) {
          setDraw(true)
        } else {
          setTurn(1)
        }
      }, 360)
    }
  }

  return (
    <GameShell
      gameId="connect4"
      subtitle="Tap any column to drop your disc — first to connect 4 wins!"
      score={score}
      paused={paused}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={() => restart(mode)}
      headerExtra={
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => restart('ai')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
              mode === 'ai' ? 'bg-[#FB923C] border-[#FB923C] text-[#090D16]' : 'bg-[#141B2D] border-[#26324E] text-[#CBD5E1]'
            }`}
          >
            <Cpu className="w-3.5 h-3.5" /> Vs Smart AI
          </button>
          <button
            onClick={() => restart('pvp')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
              mode === 'pvp' ? 'bg-[#38BDF8] border-[#38BDF8] text-[#090D16]' : 'bg-[#141B2D] border-[#26324E] text-[#CBD5E1]'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> 2 Players (Pass & Play)
          </button>
        </div>
      }
    >
      <div className="pv-card rounded-2xl p-4 sm:p-8 flex flex-col items-center gap-5">
        <div className="text-sm font-bold text-white flex items-center gap-2">
          {winInfo.winner ? (
            <>
              <Trophy className="w-4 h-4 text-[#84CC16]" />
              {winInfo.winner === 1 ? 'Orange Wins!' : mode === 'pvp' ? 'Blue Wins!' : 'AI (Blue) Wins!'}
            </>
          ) : draw ? (
            "Board Full — It's a Draw!"
          ) : (
            <>
              <span className={`w-3.5 h-3.5 rounded-full ${turn === 1 ? 'bg-[#FB923C]' : 'bg-[#38BDF8]'}`} />
              {turn === 1 ? 'Your Turn (Orange)' : mode === 'pvp' ? 'Player 2 (Blue)' : 'AI Thinking...'}
            </>
          )}
        </div>

        {/* Column drop board */}
        <div className="bg-[#172C66] p-2.5 sm:p-3.5 rounded-2xl border-2 border-[#38BDF8]/60 shadow-2xl">
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2.5">
            {grid.map((row, r) =>
              row.map((val, c) => {
                const isWin = winInfo.cells.some(([wr, wc]) => wr === r && wc === c)
                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => drop(c)}
                    className="w-9 h-9 sm:w-13 sm:h-13 rounded-full bg-[#090D16] flex items-center justify-center cursor-pointer hover:ring-2 hover:ring-[#38BDF8]/60 transition-all"
                  >
                    {val !== 0 && (
                      <motion.div
                        initial={{ y: -120, opacity: 0.6 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                        className={`w-[86%] h-[86%] rounded-full ${
                          val === 1 ? 'bg-gradient-to-br from-[#FDBA74] to-[#EA580C]' : 'bg-gradient-to-br from-[#7DD3FC] to-[#0284C7]'
                        } ${isWin ? 'ring-4 ring-[#84CC16] shadow-[0_0_20px_#84CC16]' : ''}`}
                      />
                    )}
                  </button>
                )
              })
            )}
          </div>
        </div>

        {(winInfo.winner !== 0 || draw) && (
          <button
            onClick={() => restart(mode)}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#38BDF8] text-[#090D16] font-extrabold text-xs cursor-pointer"
          >
            Play Again
          </button>
        )}
      </div>
    </GameShell>
  )
}
