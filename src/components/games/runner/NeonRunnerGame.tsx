import { useCallback, useEffect, useRef, useState } from 'react'
import { usePlayroom } from '../../../context/GameContext'
import { GameShell } from '../../common/GameShell'

const W = 680
const H = 300
const GROUND = 246

interface Obs {
  x: number
  y: number
  w: number
  h: number
  type: 'barrier' | 'drone' | 'orb'
}

export function NeonRunnerGame() {
  const { sfx, recordResult } = usePlayroom()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const playerRef = useRef({ x: 96, y: GROUND - 50, vy: 0, sliding: false, grounded: true })
  const obsRef = useRef<Obs[]>([])
  const speedRef = useRef(5.8)
  const scoreRef = useRef(0)
  const spawnTimerRef = useRef(0)
  const startedRef = useRef(false)

  const [score, setScore] = useState(0)
  const [paused, setPaused] = useState(false)
  const [started, setStarted] = useState(false)
  const [gameOver, setGameOver] = useState(false)

  const restart = useCallback(() => {
    playerRef.current = { x: 96, y: GROUND - 50, vy: 0, sliding: false, grounded: true }
    obsRef.current = []
    speedRef.current = 5.8
    scoreRef.current = 0
    spawnTimerRef.current = 0
    startedRef.current = true
    setScore(0)
    setPaused(false)
    setStarted(true)
    setGameOver(false)
  }, [])

  const jump = useCallback(() => {
    if (!startedRef.current) {
      restart()
      return
    }
    if (gameOver || paused) return
    const p = playerRef.current
    if (p.grounded) {
      p.vy = -12.6
      p.grounded = false
      p.sliding = false
      sfx('flip')
    }
  }, [gameOver, paused, restart, sfx])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'ArrowUp' || e.key === 'w') {
        e.preventDefault()
        jump()
      }
      if (e.key === 'ArrowDown' || e.key === 's') playerRef.current.sliding = true
    }
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown' || e.key === 's') playerRef.current.sliding = false
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [jump])

  useEffect(() => {
    let raf = 0
    const loop = () => {
      const canvas = canvasRef.current
      if (canvas) {
        const ctx = canvas.getContext('2d')!
        const bg = ctx.createLinearGradient(0, 0, 0, H)
        bg.addColorStop(0, '#090E1C')
        bg.addColorStop(1, '#1B1438')
        ctx.fillStyle = bg
        ctx.fillRect(0, 0, W, H)

        // Retro sun
        ctx.fillStyle = 'rgba(251,146,60,0.3)'
        ctx.beginPath()
        ctx.arc(540, 115, 58, 0, Math.PI * 2)
        ctx.fill()

        // Ground
        ctx.fillStyle = '#0F172A'
        ctx.fillRect(0, GROUND, W, H - GROUND)
        ctx.strokeStyle = '#84CC16'
        ctx.lineWidth = 3
        ctx.beginPath()
        ctx.moveTo(0, GROUND)
        ctx.lineTo(W, GROUND)
        ctx.stroke()

        if (startedRef.current && !paused && !gameOver) {
          const p = playerRef.current
          p.vy += 0.68
          p.y += p.vy
          const ph = p.sliding ? 26 : 50
          if (p.y + ph >= GROUND) {
            p.y = GROUND - ph
            p.vy = 0
            p.grounded = true
          }

          speedRef.current = Math.min(12.5, speedRef.current + 0.0022)
          scoreRef.current += 1
          if (scoreRef.current % 6 === 0) setScore(scoreRef.current)

          spawnTimerRef.current -= 1
          if (spawnTimerRef.current <= 0) {
            const roll = Math.random()
            if (roll < 0.5) obsRef.current.push({ x: W + 20, y: GROUND - 38, w: 22, h: 38, type: 'barrier' })
            else if (roll < 0.78) obsRef.current.push({ x: W + 20, y: GROUND - 68, w: 38, h: 22, type: 'drone' })
            else obsRef.current.push({ x: W + 20, y: GROUND - 96, w: 18, h: 18, type: 'orb' })
            spawnTimerRef.current = Math.max(46, Math.round(98 - speedRef.current * 4))
          }

          for (let i = obsRef.current.length - 1; i >= 0; i--) {
            const o = obsRef.current[i]
            o.x -= speedRef.current
            if (o.x + o.w < -10) {
              obsRef.current.splice(i, 1)
              continue
            }
            const pw = 28
            const hit = p.x + pw > o.x && p.x < o.x + o.w && p.y + ph > o.y && p.y < o.y + o.h
            if (hit) {
              if (o.type === 'orb') {
                obsRef.current.splice(i, 1)
                scoreRef.current += 120
                setScore(scoreRef.current)
                sfx('correct')
              } else {
                setGameOver(true)
                sfx('lose')
                recordResult({ gameId: 'runner', won: scoreRef.current >= 500, score: scoreRef.current })
              }
            }
          }
        }

        // Draw player
        const p = playerRef.current
        const ph = p.sliding ? 26 : 50
        ctx.fillStyle = '#38BDF8'
        ctx.beginPath()
        ctx.roundRect(p.x, p.y, 28, ph, 7)
        ctx.fill()
        ctx.fillStyle = '#84CC16'
        ctx.fillRect(p.x + 14, p.y + 8, 10, 6)

        // Draw obstacles
        for (const o of obsRef.current) {
          if (o.type === 'barrier') {
            ctx.fillStyle = '#F43F5E'
            ctx.beginPath(); ctx.roundRect(o.x, o.y, o.w, o.h, 4); ctx.fill()
          } else if (o.type === 'drone') {
            ctx.fillStyle = '#8B5CF6'
            ctx.beginPath(); ctx.roundRect(o.x, o.y, o.w, o.h, 6); ctx.fill()
          } else {
            ctx.fillStyle = '#FACC15'
            ctx.beginPath(); ctx.arc(o.x + 9, o.y + 9, 9, 0, Math.PI * 2); ctx.fill()
          }
        }
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [gameOver, paused, recordResult, sfx])

  return (
    <GameShell
      gameId="runner"
      subtitle="Space / Up / Tap to jump · Down arrow to slide under drones"
      score={score}
      paused={paused}
      disablePause={gameOver || !started}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={restart}
    >
      <div className="pv-card rounded-2xl p-4 sm:p-6 flex flex-col items-center gap-4">
        <div className="relative w-full max-w-[680px]">
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            onPointerDown={jump}
            className="w-full h-auto rounded-xl border-2 border-[#84CC16]/50 block cursor-pointer touch-none"
          />
          {!started && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#090D16]/60 rounded-xl">
              <button onClick={restart} className="px-7 py-3 rounded-xl bg-gradient-to-r from-[#84CC16] to-[#38BDF8] text-[#090D16] font-extrabold text-sm cursor-pointer">
                START RUN
              </button>
            </div>
          )}
          {gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#090D16]/75 rounded-xl">
              <div className="font-display font-bold text-3xl text-white">Crashed!</div>
              <div className="font-mono text-[#84CC16] font-bold">Distance Score: {score}</div>
              <button onClick={restart} className="px-6 py-2.5 rounded-xl bg-[#84CC16] text-[#090D16] font-extrabold text-xs cursor-pointer">
                Run Again
              </button>
            </div>
          )}
        </div>
      </div>
    </GameShell>
  )
}
