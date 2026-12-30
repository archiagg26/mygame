import { useCallback, useState } from 'react'
import { motion } from 'framer-motion'
import { Trophy, Users, Cpu } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { GameShell } from '../../common/GameShell'

type Cell = 'X' | 'O' | null
type Mode = 'ai_easy' | 'ai_hard' | 'pvp'

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
]

function checkWinner(board: Cell[]): { winner: 'X' | 'O' | 'draw' | null; line: number[] } {
  for (const line of LINES) {
    const [a, b, c] = line
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line }
    }
  }
  if (board.every(Boolean)) return { winner: 'draw', line: [] }
  return { winner: null, line: [] }
}

function minimax(board: Cell[], isMax: boolean): number {
  const { winner } = checkWinner(board)
  if (winner === 'O') return 10
  if (winner === 'X') return -10
  if (winner === 'draw') return 0
  let best = isMax ? -Infinity : Infinity
  for (let i = 0; i < 9; i++) {
    if (board[i]) continue
    board[i] = isMax ? 'O' : 'X'
    const val = minimax(board, !isMax)
    board[i] = null
    best = isMax ? Math.max(best, val) : Math.min(best, val)
  }
  return best
}

function pickAiMove(board: Cell[], hard: boolean): number {
  const empties = board.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0)
  if (empties.length === 0) return -1
  if (!hard) return empties[Math.floor(Math.random() * empties.length)]
  let bestScore = -Infinity
  let move = empties[0]
  for (const idx of empties) {
    board[idx] = 'O'
    const s = minimax(board, false)
    board[idx] = null
    if (s > bestScore) {
      bestScore = s
      move = idx
    }
  }
  return move
}

export function TicTacToeGame() {
  const { sfx, recordResult } = usePlayroom()
  const [mode, setMode] = useState<Mode>('ai_easy')
  const [board, setBoard] = useState<Cell[]>(Array(9).fill(null))
  const [turn, setTurn] = useState<'X' | 'O'>('X')
  const [winInfo, setWinInfo] = useState<{ winner: 'X' | 'O' | 'draw' | null; line: number[] }>({ winner: null, line: [] })
  const [scores, setScores] = useState({ X: 0, O: 0, draw: 0 })
  const [paused, setPaused] = useState(false)

  const restart = useCallback((nextMode: Mode = mode) => {
    setMode(nextMode)
    setBoard(Array(9).fill(null))
    setTurn('X')
    setWinInfo({ winner: null, line: [] })
    setPaused(false)
  }, [mode])

  const finishRound = (result: { winner: 'X' | 'O' | 'draw' | null; line: number[] }, nextBoard: Cell[]) => {
    setBoard(nextBoard)
    setWinInfo(result)
    if (!result.winner) return
    setScores((prev) => ({
      X: prev.X + (result.winner === 'X' ? 1 : 0),
      O: prev.O + (result.winner === 'O' ? 1 : 0),
      draw: prev.draw + (result.winner === 'draw' ? 1 : 0),
    }))
    if (result.winner === 'X') {
      celebrateGrandWin()
      sfx('win')
      recordResult({ gameId: 'tictactoe', won: true, score: (scores.X + 1) * 100 })
    } else if (result.winner === 'O') {
      sfx(mode === 'pvp' ? 'win' : 'lose')
      recordResult({ gameId: 'tictactoe', won: mode === 'pvp', score: scores.X * 100 })
    } else {
      sfx('mismatch')
    }
  }

  const playCell = (idx: number) => {
    if (paused || winInfo.winner || board[idx]) return
    if (mode !== 'pvp' && turn !== 'X') return

    const next = [...board]
    next[idx] = turn
    sfx('pop')

    const res = checkWinner(next)
    if (res.winner) {
      finishRound(res, next)
      return
    }

    if (mode === 'pvp') {
      setBoard(next)
      setTurn(turn === 'X' ? 'O' : 'X')
    } else {
      setBoard(next)
      setTurn('O')
      window.setTimeout(() => {
        const aiCopy = [...next]
        const aiIdx = pickAiMove(aiCopy, mode === 'ai_hard')
        if (aiIdx >= 0) {
          aiCopy[aiIdx] = 'O'
          sfx('click')
          const aiRes = checkWinner(aiCopy)
          if (aiRes.winner) finishRound(aiRes, aiCopy)
          else {
            setBoard(aiCopy)
            setTurn('X')
          }
        }
      }, 320)
    }
  }

  return (
    <GameShell
      gameId="tictactoe"
      subtitle="Line up three in a row — classic X vs O showdown"
      score={scores.X * 100}
      paused={paused}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={() => restart(mode)}
      headerExtra={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'ai_easy', label: 'Easy AI', icon: Cpu },
                { id: 'ai_hard', label: 'Hard AI (Unbeatable)', icon: Cpu },
                { id: 'pvp', label: '2 Players (Same Device)', icon: Users },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => restart(id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
                  mode === id ? 'bg-[#38BDF8] border-[#38BDF8] text-[#090D16]' : 'bg-[#141B2D] border-[#26324E] text-[#CBD5E1]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {label}
              </button>
            ))}
          </div>
          <div className="flex gap-3 text-xs font-mono font-bold">
            <span className="text-[#38BDF8]">X: {scores.X}</span>
            <span className="text-[#94A3B8]">Draw: {scores.draw}</span>
            <span className="text-[#FB923C]">O: {scores.O}</span>
          </div>
        </div>
      }
    >
      <div className="pv-card rounded-2xl p-6 sm:p-10 flex flex-col items-center gap-6">
        <div className="text-sm font-bold text-white">
          {winInfo.winner
            ? winInfo.winner === 'draw'
              ? "It's a Draw!"
              : `${winInfo.winner === 'X' ? 'Player X' : mode === 'pvp' ? 'Player O' : 'AI (O)'} Wins!`
            : `Turn: ${turn === 'X' ? 'X (Blue)' : mode === 'pvp' ? 'O (Orange)' : 'AI Thinking...'}`}
        </div>

        <div className="grid grid-cols-3 gap-3 bg-[#090D16] p-4 rounded-2xl border border-[#25304D]">
          {board.map((val, idx) => {
            const isWin = winInfo.line.includes(idx)
            return (
              <button
                key={idx}
                onClick={() => playCell(idx)}
                className={`w-22 h-22 sm:w-28 sm:h-28 rounded-xl border-2 flex items-center justify-center font-display font-bold text-5xl sm:text-6xl transition-all cursor-pointer ${
                  isWin
                    ? 'bg-[#84CC16]/20 border-[#84CC16] shadow-[0_0_24px_rgba(132,204,22,0.5)]'
                    : 'bg-[#12192B] hover:bg-[#19233E] border-[#26324E]'
                }`}
              >
                {val && (
                  <motion.span
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 18 }}
                    className={val === 'X' ? 'text-[#38BDF8]' : 'text-[#FB923C]'}
                  >
                    {val}
                  </motion.span>
                )}
              </button>
            )
          })}
        </div>

        {winInfo.winner && (
          <button
            onClick={() => restart(mode)}
            className="px-7 py-2.5 rounded-xl bg-gradient-to-r from-[#38BDF8] to-[#8B5CF6] text-white font-bold text-xs cursor-pointer flex items-center gap-1.5"
          >
            <Trophy className="w-4 h-4" /> Play Next Round
          </button>
        )}
      </div>
    </GameShell>
  )
}
