import { useCallback, useEffect, useRef, useState } from 'react'
import { usePlayroom } from '../../../context/GameContext'
import { GameShell } from '../../common/GameShell'

const W = 540
const H = 460
const GAP = 148
const PIPE_W = 58

interface Gate {
  x: number
  topH: number
  passed: boolean
}

export function SkyDriftGame() {
  const { sfx, recordResult } = usePlayroom()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const birdRef = useRef({ y: H / 2, vy: 0 })
  const gatesRef = useRef<Gate[]>([])
  const scoreRef = useRef(0)
  const startedRef = useRef(false)
  const overRef = useRef(false)

  const [score, setScore] = useState(0)
  const [started, setStarted] = useState(false)
  const [paused, setPaused] = useState(false)
  const [gameOver, setGameOver] = useState(false)

  const restart = useCallback(() => {
    birdRef.current = { y: H / 2, vy: 0 }
    gatesRef.current = []
    scoreRef.current = 0
    startedRef.current = true
    overRef.current = false
    setScore(0)
    setStarted(true)
    setPaused(false)
    setGameOver(false)
  }, [])

  const flap = useCallback(() => {
    if (!startedRef.current || overRef.current) {
      restart()
      return
    }
    if (paused) return
    birdRef.current.vy = -7.6
    sfx('flip')
  }, [paused, restart, sfx])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.key === 'ArrowUp') {
        e.preventDefault()
        flap()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [flap])

  useEffect(() => {
    let raf = 0
    const loop = () => {
      const canvas = canvasRef.current
      if (canvas) {
        const ctx = canvas.getContext('2d')!
        const sky = ctx.createLinearGradient(0, 0, 0, H)
        sky.addColorStop(0, '#091124')
        sky.addColorStop(1, '#1A1336')
        ctx.fillStyle = sky
        ctx.fillRect(0, 0, W, H)

        // Distant skyline silhouette
        ctx.fillStyle = 'rgba(56,189,248,0.08)'
        for (let i = 0; i < 10; i++) {
          ctx.fillRect(i * 60, H - 70 - (i % 3) * 32, 46, 140)
        }

        if (startedRef.current && !paused && !overRef.current) {
          birdRef.current.vy += 0.36
          birdRef.current.y += birdRef.current.vy

          if (gatesRef.current.length === 0 || gatesRef.current[gatesRef.current.length - 1].x < W - 210) {
            gatesRef.current.push({ x: W + 20, topH: 58 + Math.random() * (H - GAP - 130), passed: false })
          }

          for (let i = gatesRef.current.length - 1; i >= 0; i--) {
            const g = gatesRef.current[i]
            g.x -= 3.1
            if (!g.passed && g.x + PIPE_W < 120) {
              g.passed = true
              scoreRef.current += 1
              setScore(scoreRef.current)
              sfx('correct')
            }
            const bx = 120
            const by = birdRef.current.y
            const hitX = bx + 16 > g.x && bx - 16 < g.x + PIPE_W
            const hitY = by - 13 < g.topH || by + 13 > g.topH + GAP
            if (hitX && hitY) {
              overRef.current = true
              setGameOver(true)
              sfx('lose')
              recordResult({ gameId: 'flappy', won: scoreRef.current >= 5, score: scoreRef.current * 50 })
            }
            if (g.x < -PIPE_W) gatesRef.current.splice(i, 1)
          }

          if (birdRef.current.y < 14 || birdRef.current.y > H - 14) {
            overRef.current = true
            setGameOver(true)
            sfx('lose')
            recordResult({ gameId: 'flappy', won: scoreRef.current >= 5, score: scoreRef.current * 50 })
          }
        }

        // Draw neon crystal gates
        for (const g of gatesRef.current) {
          const grad = ctx.createLinearGradient(g.x, 0, g.x + PIPE_W, 0)
          grad.addColorStop(0, '#38BDF8')
          grad.addColorStop(1, '#8B5CF6')
          ctx.fillStyle = grad
          ctx.beginPath(); ctx.roundRect(g.x, 0, PIPE_W, g.topH, 6); ctx.fill()
          ctx.beginPath(); ctx.roundRect(g.x, g.topH + GAP, PIPE_W, H - g.topH - GAP, 6); ctx.fill()
        }

        // Original Cyber-Owl Glider Artwork
        ctx.save()
        ctx.translate(120, birdRef.current.y)
        ctx.rotate(Math.max(-0.5, Math.min(0.65, birdRef.current.vy * 0.055)))
        // Wing tail
        ctx.fillStyle = '#84CC16'
        ctx.beginPath()
        ctx.moveTo(-16, 0)
        ctx.lineTo(-32, -10)
        ctx.lineTo(-24, 9)
        ctx.closePath()
        ctx.fill()
        // Owl body
        ctx.fillStyle = '#FB923C'
        ctx.beginPath()
        ctx.ellipse(0, 0, 21, 15, 0, 0, Math.PI * 2)
        ctx.fill()
        ctx.strokeStyle = '#FED7AA'
        ctx.lineWidth = 2
        ctx.stroke()
        // Glowing visor eye
        ctx.fillStyle = '#090D16'
        ctx.beginPath(); ctx.arc(8, -3, 5, 0, Math.PI * 2); ctx.fill()
        ctx.fillStyle = '#38BDF8'
        ctx.beginPath(); ctx.arc(9.5, -4, 2, 0, Math.PI * 2); ctx.fill()
        // Beak
        ctx.fillStyle = '#FACC15'
        ctx.beginPath(); ctx.moveTo(19, -3); ctx.lineTo(29, 2); ctx.lineTo(19, 6); ctx.closePath(); ctx.fill()
        ctx.restore()
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [paused, recordResult, sfx])

  return (
    <GameShell
      gameId="flappy"
      subtitle="Space / Up / Tap to glide your cyber-owl between prism gates"
      score={score}
      paused={paused}
      disablePause={!started || gameOver}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={restart}
    >
      <div className="pv-card rounded-2xl p-4 sm:p-6 flex flex-col items-center gap-4">
        <div className="relative w-full max-w-[540px]">
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            onPointerDown={flap}
            className="w-full h-auto rounded-xl border-2 border-[#38BDF8]/50 block cursor-pointer touch-none"
          />
          {!started && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#090D16]/60 rounded-xl">
              <button onClick={restart} className="px-7 py-3 rounded-xl bg-gradient-to-r from-[#38BDF8] to-[#FB923C] text-[#090D16] font-extrabold text-sm cursor-pointer">
                LAUNCH GLIDER
              </button>
            </div>
          )}
          {gameOver && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#090D16]/75 rounded-xl">
              <div className="font-display font-bold text-3xl text-white">Gate Hit!</div>
              <div className="font-mono text-[#38BDF8] font-bold">Gates Cleared: {score}</div>
              <button onClick={restart} className="px-6 py-2.5 rounded-xl bg-[#FB923C] text-[#090D16] font-extrabold text-xs cursor-pointer">
                Fly Again
              </button>
            </div>
          )}
        </div>
      </div>
    </GameShell>
  )
}
