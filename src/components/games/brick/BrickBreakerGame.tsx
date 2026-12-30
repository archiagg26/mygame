import { useCallback, useEffect, useRef, useState } from 'react'
import { Heart } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { GameShell } from '../../common/GameShell'

const W = 620
const H = 440

interface Brick {
  x: number
  y: number
  w: number
  h: number
  hp: number
  color: string
}

interface PowerUp {
  x: number
  y: number
  type: 'wide' | 'life'
}

function buildLevel(level: number): Brick[] {
  const bricks: Brick[] = []
  const rows = 4 + Math.min(2, level - 1)
  const cols = 9
  const bw = 58
  const bh = 20
  const gap = 7
  const palette = ['#F43F5E', '#FB923C', '#FACC15', '#84CC16', '#38BDF8', '#8B5CF6']
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      bricks.push({
        x: 22 + c * (bw + gap),
        y: 44 + r * (bh + gap),
        w: bw,
        h: bh,
        hp: level >= 2 && r === 0 ? 2 : 1,
        color: palette[r % palette.length],
      })
    }
  }
  return bricks
}

export function BrickBreakerGame() {
  const { sfx, recordResult } = usePlayroom()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const paddleRef = useRef({ x: W / 2 - 55, w: 110 })
  const ballRef = useRef({ x: W / 2, y: H - 60, vx: 3.8, vy: -4.2, r: 8 })
  const bricksRef = useRef<Brick[]>(buildLevel(1))
  const powerRef = useRef<PowerUp[]>([])
  const scoreRef = useRef(0)
  const livesRef = useRef(3)
  const levelRef = useRef(1)
  const keysRef = useRef({ left: false, right: false })

  const [score, setScore] = useState(0)
  const [lives, setLives] = useState(3)
  const [level, setLevel] = useState(1)
  const [paused, setPaused] = useState(false)
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')

  const restart = useCallback(() => {
    paddleRef.current = { x: W / 2 - 55, w: 110 }
    ballRef.current = { x: W / 2, y: H - 60, vx: 3.8, vy: -4.2, r: 8 }
    bricksRef.current = buildLevel(1)
    powerRef.current = []
    scoreRef.current = 0
    livesRef.current = 3
    levelRef.current = 1
    setScore(0)
    setLives(3)
    setLevel(1)
    setPaused(false)
    setStatus('playing')
  }, [])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.left = true
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.right = true
    }
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.left = false
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.right = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [])

  useEffect(() => {
    let raf = 0
    const tick = () => {
      const canvas = canvasRef.current
      if (canvas) {
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = '#090F1E'
        ctx.fillRect(0, 0, W, H)

        if (!paused && status === 'playing') {
          const pad = paddleRef.current
          if (keysRef.current.left) pad.x = Math.max(8, pad.x - 7)
          if (keysRef.current.right) pad.x = Math.min(W - pad.w - 8, pad.x + 7)

          const b = ballRef.current
          b.x += b.vx
          b.y += b.vy

          if (b.x < b.r || b.x > W - b.r) b.vx *= -1
          if (b.y < b.r) b.vy *= -1

          // Paddle collision
          if (b.y + b.r >= H - 28 && b.y - b.r <= H - 14 && b.x >= pad.x && b.x <= pad.x + pad.w && b.vy > 0) {
            const hitNorm = (b.x - (pad.x + pad.w / 2)) / (pad.w / 2)
            const speed = Math.min(7.4, Math.hypot(b.vx, b.vy) + 0.08)
            b.vx = hitNorm * speed * 0.85
            b.vy = -Math.sqrt(Math.max(4, speed * speed - b.vx * b.vx))
            sfx('click')
          }

          // Brick collision
          for (let i = bricksRef.current.length - 1; i >= 0; i--) {
            const br = bricksRef.current[i]
            if (b.x + b.r > br.x && b.x - b.r < br.x + br.w && b.y + b.r > br.y && b.y - b.r < br.y + br.h) {
              b.vy *= -1
              br.hp -= 1
              if (br.hp <= 0) {
                if (Math.random() < 0.18) {
                  powerRef.current.push({ x: br.x + br.w / 2, y: br.y + br.h / 2, type: Math.random() < 0.7 ? 'wide' : 'life' })
                }
                bricksRef.current.splice(i, 1)
                scoreRef.current += 60
                setScore(scoreRef.current)
                sfx('pop')
              } else {
                sfx('click')
              }
              break
            }
          }

          // Power-ups fall
          for (let i = powerRef.current.length - 1; i >= 0; i--) {
            const pu = powerRef.current[i]
            pu.y += 2.6
            if (pu.y >= H - 30 && pu.x >= pad.x && pu.x <= pad.x + pad.w) {
              if (pu.type === 'wide') pad.w = Math.min(180, pad.w + 30)
              else {
                livesRef.current = Math.min(5, livesRef.current + 1)
                setLives(livesRef.current)
              }
              powerRef.current.splice(i, 1)
              sfx('correct')
            } else if (pu.y > H) {
              powerRef.current.splice(i, 1)
            }
          }

          // Next level / win
          if (bricksRef.current.length === 0) {
            if (levelRef.current < 3) {
              levelRef.current += 1
              setLevel(levelRef.current)
              bricksRef.current = buildLevel(levelRef.current)
              ballRef.current = { x: W / 2, y: H - 60, vx: 4.2, vy: -4.8, r: 8 }
              sfx('match')
            } else {
              setStatus('won')
              celebrateGrandWin()
              sfx('win')
              recordResult({ gameId: 'brick', won: true, score: scoreRef.current + 300 })
            }
          }

          // Bottom miss
          if (b.y > H + 12) {
            livesRef.current -= 1
            setLives(livesRef.current)
            if (livesRef.current <= 0) {
              setStatus('lost')
              sfx('lose')
              recordResult({ gameId: 'brick', won: false, score: scoreRef.current })
            } else {
              ballRef.current = { x: pad.x + pad.w / 2, y: H - 56, vx: 3.8, vy: -4.4, r: 8 }
              sfx('wrong')
            }
          }
        }

        // Draw bricks
        for (const br of bricksRef.current) {
          ctx.fillStyle = br.color
          ctx.globalAlpha = br.hp > 1 ? 1 : 0.9
          ctx.beginPath()
          ctx.roundRect(br.x, br.y, br.w, br.h, 5)
          ctx.fill()
          if (br.hp > 1) {
            ctx.strokeStyle = '#FFFFFF'
            ctx.lineWidth = 2
            ctx.stroke()
          }
        }
        ctx.globalAlpha = 1

        // Draw powerups
        for (const pu of powerRef.current) {
          ctx.fillStyle = pu.type === 'wide' ? '#38BDF8' : '#F43F5E'
          ctx.beginPath()
          ctx.arc(pu.x, pu.y, 9, 0, Math.PI * 2)
          ctx.fill()
        }

        // Paddle
        const grad = ctx.createLinearGradient(paddleRef.current.x, 0, paddleRef.current.x + paddleRef.current.w, 0)
        grad.addColorStop(0, '#38BDF8')
        grad.addColorStop(1, '#8B5CF6')
        ctx.fillStyle = grad
        ctx.beginPath()
        ctx.roundRect(paddleRef.current.x, H - 28, paddleRef.current.w, 13, 6)
        ctx.fill()

        // Ball
        ctx.fillStyle = '#84CC16'
        ctx.beginPath()
        ctx.arc(ballRef.current.x, ballRef.current.y, ballRef.current.r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [paused, recordResult, sfx, status])

  const movePaddle = (clientX: number) => {
    const rect = canvasRef.current!.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * W
    paddleRef.current.x = Math.max(8, Math.min(W - paddleRef.current.w - 8, x - paddleRef.current.w / 2))
  }

  return (
    <GameShell
      gameId="brick"
      subtitle="Move mouse/touch or Arrow keys · Break all 3 neon stages"
      score={score}
      paused={paused}
      disablePause={status !== 'playing'}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={restart}
      headerExtra={
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="text-[#38BDF8] font-mono">STAGE {level} / 3</span>
          <div className="flex items-center gap-1">
            {Array.from({ length: lives }).map((_, i) => (
              <Heart key={i} className="w-4 h-4 text-[#F43F5E] fill-[#F43F5E]" />
            ))}
          </div>
        </div>
      }
    >
      <div className="pv-card rounded-2xl p-4 sm:p-6 flex flex-col items-center gap-4">
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onPointerMove={(e) => movePaddle(e.clientX)}
          className="w-full max-w-[620px] h-auto rounded-xl border-2 border-[#FB923C]/50 block touch-none"
        />
        {status !== 'playing' && (
          <div className="text-center space-y-2">
            <div className="font-display font-bold text-2xl text-white">
              {status === 'won' ? 'All Shields Shattered!' : 'Ball Lost!'}
            </div>
            <button onClick={restart} className="px-6 py-2 rounded-lg bg-[#FB923C] text-[#090D16] font-bold text-xs cursor-pointer">
              Play Again
            </button>
          </div>
        )}
      </div>
    </GameShell>
  )
}
