import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { GameShell } from '../../common/GameShell'

const GRID = 18
const SPEEDS = { chill: 155, normal: 110, turbo: 75 }
type SpeedKey = keyof typeof SPEEDS
type Pt = { x: number; y: number }

function randFood(snake: Pt[]): Pt {
  while (true) {
    const pt = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) }
    if (!snake.some((s) => s.x === pt.x && s.y === pt.y)) return pt
  }
}

export function CyberSnakeGame() {
  const { sfx, recordResult } = usePlayroom()
  const [speed, setSpeed] = useState<SpeedKey>('normal')
  const [snake, setSnake] = useState<Pt[]>([{ x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }])
  const [food, setFood] = useState<Pt>({ x: 13, y: 9 })
  const [gold, setGold] = useState<Pt | null>(null)
  const dirRef = useRef<Pt>({ x: 1, y: 0 })
  const [score, setScore] = useState(0)
  const [paused, setPaused] = useState(false)
  const [gameOver, setGameOver] = useState(false)

  const restart = useCallback((sp: SpeedKey = speed) => {
    setSpeed(sp)
    const init = [{ x: 9, y: 9 }, { x: 8, y: 9 }, { x: 7, y: 9 }]
    setSnake(init)
    setFood(randFood(init))
    setGold(null)
    dirRef.current = { x: 1, y: 0 }
    setScore(0)
    setPaused(false)
    setGameOver(false)
  }, [speed])

  const changeDir = useCallback((nx: number, ny: number) => {
    if (dirRef.current.x === -nx && dirRef.current.y === -ny) return
    dirRef.current = { x: nx, y: ny }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) e.preventDefault()
      if (e.key === 'ArrowUp' || e.key === 'w') changeDir(0, -1)
      if (e.key === 'ArrowDown' || e.key === 's') changeDir(0, 1)
      if (e.key === 'ArrowLeft' || e.key === 'a') changeDir(-1, 0)
      if (e.key === 'ArrowRight' || e.key === 'd') changeDir(1, 0)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [changeDir])

  useEffect(() => {
    if (paused || gameOver) return
    const id = window.setInterval(() => {
      setSnake((prev) => {
        const head = { x: prev[0].x + dirRef.current.x, y: prev[0].y + dirRef.current.y }
        if (head.x < 0 || head.x >= GRID || head.y < 0 || head.y >= GRID || prev.some((s) => s.x === head.x && s.y === head.y)) {
          setGameOver(true)
          sfx('lose')
          recordResult({ gameId: 'snake', won: score >= 150, score })
          return prev
        }
        const ateFood = head.x === food.x && head.y === food.y
        const ateGold = gold && head.x === gold.x && head.y === gold.y
        const next = [head, ...prev]
        if (!ateFood && !ateGold) next.pop()
        if (ateFood) {
          setScore((s) => s + 25)
          setFood(randFood(next))
          if (Math.random() < 0.25 && !gold) setGold(randFood(next))
          sfx('pop')
        }
        if (ateGold) {
          setScore((s) => s + 80)
          setGold(null)
          sfx('correct')
        }
        return next
      })
    }, SPEEDS[speed])
    return () => clearInterval(id)
  }, [food, gameOver, gold, paused, recordResult, score, sfx, speed])

  return (
    <GameShell
      gameId="snake"
      subtitle="Arrow keys / WASD or D-pad · Eat neon cores & golden orbs"
      score={score}
      paused={paused}
      disablePause={gameOver}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={() => restart(speed)}
      headerExtra={
        <div className="flex gap-2">
          {(['chill', 'normal', 'turbo'] as SpeedKey[]).map((sp) => (
            <button
              key={sp}
              onClick={() => restart(sp)}
              className={`px-3 py-1 rounded-lg text-xs font-bold uppercase border cursor-pointer ${
                speed === sp ? 'bg-[#84CC16] border-[#84CC16] text-[#090D16]' : 'bg-[#141B2D] border-[#26324E] text-[#CBD5E1]'
              }`}
            >
              {sp}
            </button>
          ))}
        </div>
      }
    >
      <div className="pv-card rounded-2xl p-4 sm:p-6 flex flex-col items-center gap-5">
        <div
          className="grid bg-[#090E16] p-2 rounded-xl border-2 border-[#84CC16]/45"
          style={{ gridTemplateColumns: `repeat(${GRID}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: GRID * GRID }, (_, idx) => {
            const x = idx % GRID
            const y = Math.floor(idx / GRID)
            const sIdx = snake.findIndex((s) => s.x === x && s.y === y)
            const isFood = food.x === x && food.y === y
            const isGold = gold?.x === x && gold?.y === y
            return (
              <div
                key={idx}
                className={`w-4 h-4 sm:w-5 sm:h-5 rounded-[4px] border border-[#111926]/60 ${
                  sIdx === 0
                    ? 'bg-[#D9F99D]'
                    : sIdx > 0
                    ? 'bg-[#84CC16]'
                    : isFood
                    ? 'bg-[#FB923C] rounded-full'
                    : isGold
                    ? 'bg-[#FACC15] rounded-full shadow-[0_0_8px_#FACC15]'
                    : ''
                }`}
              />
            )
          })}
        </div>

        <div className="grid grid-cols-3 gap-2 w-36 sm:hidden">
          <div />
          <button onClick={() => changeDir(0, -1)} className="p-2.5 rounded-lg bg-[#1A2440] text-white flex justify-center"><ArrowUp className="w-4 h-4" /></button>
          <div />
          <button onClick={() => changeDir(-1, 0)} className="p-2.5 rounded-lg bg-[#1A2440] text-white flex justify-center"><ArrowLeft className="w-4 h-4" /></button>
          <button onClick={() => changeDir(0, 1)} className="p-2.5 rounded-lg bg-[#1A2440] text-white flex justify-center"><ArrowDown className="w-4 h-4" /></button>
          <button onClick={() => changeDir(1, 0)} className="p-2.5 rounded-lg bg-[#1A2440] text-white flex justify-center"><ArrowRight className="w-4 h-4" /></button>
        </div>

        {gameOver && (
          <div className="text-center space-y-2">
            <div className="font-display font-bold text-2xl text-white">Game Over! Score: {score}</div>
            <button onClick={() => restart(speed)} className="px-6 py-2 rounded-lg bg-[#84CC16] text-[#090D16] font-extrabold text-xs cursor-pointer">
              Slither Again
            </button>
          </div>
        )}
      </div>
    </GameShell>
  )
}
