import { useCallback, useEffect, useRef, useState } from 'react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { GameShell } from '../../common/GameShell'

const COLORS = ['#38BDF8', '#8B5CF6', '#FB923C', '#84CC16', '#EC4899']
const COLS = 10
const MAX_ROWS = 11
const R = 21
const W = COLS * R * 2 + R + 16
const H = 500
const SHOOTER_X = W / 2
const SHOOTER_Y = H - 36

interface Cell {
  color: string | null
}

function makeGrid(rows = 5): Cell[][] {
  return Array.from({ length: MAX_ROWS }, (_, r) =>
    Array.from({ length: COLS }, () => ({
      color: r < rows ? COLORS[Math.floor(Math.random() * COLORS.length)] : null,
    }))
  )
}

function cellCenter(r: number, c: number) {
  const offset = r % 2 === 1 ? R : 0
  return { x: 8 + R + c * R * 2 + offset, y: 12 + R + r * (R * 1.75) }
}

function neighbors(r: number, c: number): [number, number][] {
  const even = r % 2 === 0
  const deltas = even
    ? [[-1, -1], [-1, 0], [0, -1], [0, 1], [1, -1], [1, 0]]
    : [[-1, 0], [-1, 1], [0, -1], [0, 1], [1, 0], [1, 1]]
  return deltas
    .map(([dr, dc]) => [r + dr, c + dc] as [number, number])
    .filter(([nr, nc]) => nr >= 0 && nr < MAX_ROWS && nc >= 0 && nc < COLS)
}

export function BubbleShooterGame() {
  const { sfx, recordResult } = usePlayroom()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const gridRef = useRef<Cell[][]>(makeGrid(5))
  const angleRef = useRef(-Math.PI / 2)
  const shotRef = useRef<{ x: number; y: number; vx: number; vy: number; color: string } | null>(null)
  const currentColorRef = useRef(COLORS[0])
  const nextColorRef = useRef(COLORS[1])
  const scoreRef = useRef(0)

  const [score, setScore] = useState(0)
  const [nextColor, setNextColor] = useState(COLORS[1])
  const [paused, setPaused] = useState(false)
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')

  const restart = useCallback(() => {
    gridRef.current = makeGrid(5)
    shotRef.current = null
    scoreRef.current = 0
    currentColorRef.current = COLORS[Math.floor(Math.random() * COLORS.length)]
    const nc = COLORS[Math.floor(Math.random() * COLORS.length)]
    nextColorRef.current = nc
    setNextColor(nc)
    setScore(0)
    setPaused(false)
    setStatus('playing')
  }, [])

  const snapAndResolve = useCallback(
    (bx: number, by: number, color: string) => {
      const grid = gridRef.current
      let bestR = 0
      let bestC = 0
      let bestDist = Infinity
      for (let r = 0; r < MAX_ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          if (grid[r][c].color) continue
          const pt = cellCenter(r, c)
          const d = Math.hypot(pt.x - bx, pt.y - by)
          if (d < bestDist) {
            bestDist = d
            bestR = r
            bestC = c
          }
        }
      }
      grid[bestR][bestC].color = color

      // BFS matching color cluster
      const visited = new Set<string>([`${bestR},${bestC}`])
      const stack: [number, number][] = [[bestR, bestC]]
      const cluster: [number, number][] = []
      while (stack.length) {
        const [r, c] = stack.pop()!
        cluster.push([r, c])
        for (const [nr, nc] of neighbors(r, c)) {
          const key = `${nr},${nc}`
          if (!visited.has(key) && grid[nr][nc].color === color) {
            visited.add(key)
            stack.push([nr, nc])
          }
        }
      }

      if (cluster.length >= 3) {
        for (const [r, c] of cluster) grid[r][c].color = null
        let dropped = 0
        // Drop floating clusters disconnected from row 0
        const anchored = new Set<string>()
        const q: [number, number][] = []
        for (let c = 0; c < COLS; c++) {
          if (grid[0][c].color) {
            anchored.add(`0,${c}`)
            q.push([0, c])
          }
        }
        while (q.length) {
          const [r, c] = q.pop()!
          for (const [nr, nc] of neighbors(r, c)) {
            const k = `${nr},${nc}`
            if (!anchored.has(k) && grid[nr][nc].color) {
              anchored.add(k)
              q.push([nr, nc])
            }
          }
        }
        for (let r = 0; r < MAX_ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            if (grid[r][c].color && !anchored.has(`${r},${c}`)) {
              grid[r][c].color = null
              dropped++
            }
          }
        }
        scoreRef.current += (cluster.length + dropped * 2) * 35
        setScore(scoreRef.current)
        sfx('match')
      } else {
        sfx('pop')
      }

      // Advance colors
      currentColorRef.current = nextColorRef.current
      const nc = COLORS[Math.floor(Math.random() * COLORS.length)]
      nextColorRef.current = nc
      setNextColor(nc)

      // Check win / lose
      const remaining = grid.flat().filter((cell) => cell.color !== null).length
      if (remaining === 0) {
        setStatus('won')
        celebrateGrandWin()
        sfx('win')
        recordResult({ gameId: 'bubble', won: true, score: scoreRef.current + 300 })
      } else if (grid[MAX_ROWS - 1].some((cell) => cell.color !== null)) {
        setStatus('lost')
        sfx('lose')
        recordResult({ gameId: 'bubble', won: false, score: scoreRef.current })
      }
    },
    [recordResult, sfx]
  )

  useEffect(() => {
    let raf = 0
    const loop = () => {
      const canvas = canvasRef.current
      if (canvas) {
        const ctx = canvas.getContext('2d')!
        ctx.fillStyle = '#081020'
        ctx.fillRect(0, 0, W, H)

        // Danger line
        ctx.strokeStyle = 'rgba(244,63,94,0.35)'
        ctx.setLineDash([8, 6])
        ctx.beginPath()
        ctx.moveTo(0, H - 80)
        ctx.lineTo(W, H - 80)
        ctx.stroke()
        ctx.setLineDash([])

        // Update active shot
        if (shotRef.current && !paused && status === 'playing') {
          const s = shotRef.current
          s.x += s.vx
          s.y += s.vy
          if (s.x < R + 4 || s.x > W - R - 4) s.vx *= -1
          let hit = s.y <= R + 12
          if (!hit) {
            outer: for (let r = 0; r < MAX_ROWS; r++) {
              for (let c = 0; c < COLS; c++) {
                if (!gridRef.current[r][c].color) continue
                const pt = cellCenter(r, c)
                if (Math.hypot(pt.x - s.x, pt.y - s.y) <= R * 1.85) {
                  hit = true
                  break outer
                }
              }
            }
          }
          if (hit) {
            const shot = shotRef.current
            shotRef.current = null
            snapAndResolve(shot.x, shot.y, shot.color)
          }
        }

        // Draw grid bubbles
        for (let r = 0; r < MAX_ROWS; r++) {
          for (let c = 0; c < COLS; c++) {
            const col = gridRef.current[r][c].color
            if (!col) continue
            const pt = cellCenter(r, c)
            ctx.beginPath()
            ctx.arc(pt.x, pt.y, R - 1.5, 0, Math.PI * 2)
            ctx.fillStyle = col
            ctx.fill()
            ctx.beginPath()
            ctx.arc(pt.x - 6, pt.y - 6, 4.5, 0, Math.PI * 2)
            ctx.fillStyle = 'rgba(255,255,255,0.45)'
            ctx.fill()
          }
        }

        // Aim guide line
        if (status === 'playing') {
          ctx.strokeStyle = 'rgba(56,189,248,0.55)'
          ctx.lineWidth = 2
          ctx.setLineDash([7, 7])
          ctx.beginPath()
          ctx.moveTo(SHOOTER_X, SHOOTER_Y)
          ctx.lineTo(SHOOTER_X + Math.cos(angleRef.current) * 190, SHOOTER_Y + Math.sin(angleRef.current) * 190)
          ctx.stroke()
          ctx.setLineDash([])
        }

        // Active bubble
        if (shotRef.current) {
          ctx.beginPath()
          ctx.arc(shotRef.current.x, shotRef.current.y, R - 1.5, 0, Math.PI * 2)
          ctx.fillStyle = shotRef.current.color
          ctx.fill()
        }

        // Shooter bubble
        ctx.beginPath()
        ctx.arc(SHOOTER_X, SHOOTER_Y, R, 0, Math.PI * 2)
        ctx.fillStyle = currentColorRef.current
        ctx.fill()
        ctx.strokeStyle = '#FFFFFF'
        ctx.lineWidth = 2.5
        ctx.stroke()
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [paused, snapAndResolve, status])

  const aimAt = (clientX: number, clientY: number) => {
    const rect = canvasRef.current!.getBoundingClientRect()
    const x = ((clientX - rect.left) / rect.width) * W
    const y = ((clientY - rect.top) / rect.height) * H
    const ang = Math.atan2(y - SHOOTER_Y, x - SHOOTER_X)
    angleRef.current = Math.min(-0.18, Math.max(-Math.PI + 0.18, ang))
  }

  const fire = () => {
    if (paused || status !== 'playing' || shotRef.current) return
    const speed = 10
    shotRef.current = {
      x: SHOOTER_X,
      y: SHOOTER_Y,
      vx: Math.cos(angleRef.current) * speed,
      vy: Math.sin(angleRef.current) * speed,
      color: currentColorRef.current,
    }
    sfx('flip')
  }

  return (
    <GameShell
      gameId="bubble"
      subtitle="Move mouse to aim · Click / tap to launch · Match 3+ bubbles"
      score={score}
      paused={paused}
      disablePause={status !== 'playing'}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={restart}
      headerExtra={
        <div className="flex items-center gap-3 text-xs font-bold text-[#CBD5E1]">
          <span>Next bubble:</span>
          <span className="w-5 h-5 rounded-full border-2 border-white" style={{ backgroundColor: nextColor }} />
        </div>
      }
    >
      <div className="pv-card rounded-2xl p-4 sm:p-6 flex flex-col items-center gap-4">
        <div className="rounded-xl overflow-hidden border-2 border-[#38BDF8]/50 shadow-2xl max-w-full">
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            onPointerMove={(e) => aimAt(e.clientX, e.clientY)}
            onPointerDown={(e) => { aimAt(e.clientX, e.clientY); fire() }}
            className="w-full max-w-[460px] h-auto block cursor-crosshair touch-none"
          />
        </div>
        {status !== 'playing' && (
          <div className="text-center space-y-2">
            <div className="font-display font-bold text-2xl text-white">
              {status === 'won' ? 'Board Cleared!' : 'Bubbles Reached the Line!'}
            </div>
            <button onClick={restart} className="px-6 py-2 rounded-lg bg-[#38BDF8] text-[#090D16] font-bold text-xs cursor-pointer">
              Play Again
            </button>
          </div>
        )}
      </div>
    </GameShell>
  )
}
