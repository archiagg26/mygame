import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUp, ChevronRight, Trophy } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { burstPastelConfetti, celebrateGrandWin } from '../../../utils/confetti'
import { formatTime } from '../../../utils/storage'
import { GameShell } from '../../common/GameShell'
import { FIRE_WATER_LEVELS, LEVEL_H, LEVEL_W } from './levels'

const PW = 24
const PH = 36
const GRAV = 0.56
const JUMP = -11.4
const SPEED = 3.8

interface PlayerState {
  x: number
  y: number
  vx: number
  vy: number
  grounded: boolean
  facing: 1 | -1
  walkCycle: number
  type: 'fire' | 'water'
}

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  maxLife: number
  size: number
  color: string
}

// Deterministic seeded helper for stone masonry texture
function hash2(a: number, b: number): number {
  const n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453123
  return n - Math.floor(n)
}

export function FireWaterGame() {
  const { sfx, recordResult } = usePlayroom()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null)

  const [levelIdx, setLevelIdx] = useState(0)
  const level = FIRE_WATER_LEVELS[levelIdx]

  const [score, setScore] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)
  const [status, setStatus] = useState<'playing' | 'level_clear' | 'all_clear' | 'hurt'>('playing')
  const [hurtReason, setHurtReason] = useState<string>('')
  const [gemCount, setGemCount] = useState(0)
  const [showTouch, setShowTouch] = useState(false)

  // Live refs for 60fps loop
  const levelRef = useRef(level)
  const fireRef = useRef<PlayerState>({
    x: level.fireSpawn.x, y: level.fireSpawn.y, vx: 0, vy: 0, grounded: false, facing: 1, walkCycle: 0, type: 'fire',
  })
  const waterRef = useRef<PlayerState>({
    x: level.waterSpawn.x, y: level.waterSpawn.y, vx: 0, vy: 0, grounded: false, facing: 1, walkCycle: 0, type: 'water',
  })
  const collectedRef = useRef<Set<string>>(new Set())
  const gateLatchRef = useRef<Record<string, number>>({})
  const gateOpenAnimRef = useRef<Record<string, number>>({}) // 0 closed .. 1 open
  const fireDoorAnimRef = useRef(0)
  const waterDoorAnimRef = useRef(0)
  const particlesRef = useRef<Particle[]>([])
  const dustRef = useRef(
    Array.from({ length: 24 }, (_, i) => ({
      x: hash2(i, 1) * LEVEL_W,
      y: hash2(i, 2) * LEVEL_H,
      r: 1 + hash2(i, 3) * 1.8,
      sp: 0.15 + hash2(i, 4) * 0.25,
      phase: hash2(i, 5) * Math.PI * 2,
    }))
  )
  const keysRef = useRef<Record<string, boolean>>({})
  const statusRef = useRef(status)
  const pausedRef = useRef(paused)
  const scoreRef = useRef(score)
  const elapsedRef = useRef(elapsed)

  useEffect(() => { statusRef.current = status }, [status])
  useEffect(() => { pausedRef.current = paused }, [paused])
  useEffect(() => { scoreRef.current = score }, [score])
  useEffect(() => { elapsedRef.current = elapsed }, [elapsed])

  // Pre-render rich mossy temple masonry background once for silky 60fps
  useEffect(() => {
    const off = document.createElement('canvas')
    off.width = LEVEL_W
    off.height = LEVEL_H
    const bctx = off.getContext('2d')!

    // Deep atmospheric stone-olive temple interior gradient
    const base = bctx.createLinearGradient(0, 0, 0, LEVEL_H)
    base.addColorStop(0, '#1D241E')
    base.addColorStop(0.55, '#262C22')
    base.addColorStop(1, '#191D16')
    bctx.fillStyle = base
    bctx.fillRect(0, 0, LEVEL_W, LEVEL_H)

    // Carved stone brick blocks with subtle color variation & mortar
    const bh = 32
    const bw = 64
    for (let row = 0; row < Math.ceil(LEVEL_H / bh); row++) {
      const offset = row % 2 === 0 ? 0 : bw / 2
      for (let col = -1; col < Math.ceil(LEVEL_W / bw) + 1; col++) {
        const bx = col * bw + offset
        const by = row * bh
        const h = hash2(row, col)
        const shade = Math.round(32 + h * 18)
        const gTint = Math.round(36 + h * 20)
        bctx.fillStyle = `rgb(${shade}, ${gTint}, ${Math.round(28 + h * 12)})`
        bctx.fillRect(bx + 1.5, by + 1.5, bw - 3, bh - 3)
        // Top highlight bevel
        bctx.fillStyle = 'rgba(220, 210, 175, 0.05)'
        bctx.fillRect(bx + 2, by + 2, bw - 4, 3)
        // Subtle moss patch on random stones
        if (h > 0.78) {
          bctx.fillStyle = 'rgba(84, 130, 56, 0.18)'
          bctx.beginPath()
          bctx.roundRect(bx + 4, by + 2, 18 + (h - 0.78) * 90, 8, 4)
          bctx.fill()
        }
      }
    }

    // Distant carved temple arches / recessed pillars for depth
    bctx.fillStyle = 'rgba(10, 14, 10, 0.28)'
    for (const px of [125, 345, 565]) {
      bctx.fillRect(px, 0, 52, LEVEL_H)
      bctx.fillStyle = 'rgba(210, 195, 145, 0.06)'
      bctx.fillRect(px + 2, 0, 3, LEVEL_H)
      bctx.fillStyle = 'rgba(10, 14, 10, 0.28)'
    }

    // Warm diagonal shafts of jungle sunlight
    const ray1 = bctx.createLinearGradient(90, 0, 290, 360)
    ray1.addColorStop(0, 'rgba(255, 232, 150, 0.12)')
    ray1.addColorStop(1, 'rgba(255, 232, 150, 0)')
    bctx.fillStyle = ray1
    bctx.beginPath()
    bctx.moveTo(70, 0); bctx.lineTo(185, 0); bctx.lineTo(360, LEVEL_H); bctx.lineTo(200, LEVEL_H); bctx.closePath()
    bctx.fill()

    const ray2 = bctx.createLinearGradient(460, 0, 640, 380)
    ray2.addColorStop(0, 'rgba(210, 240, 165, 0.09)')
    ray2.addColorStop(1, 'rgba(210, 240, 165, 0)')
    bctx.fillStyle = ray2
    bctx.beginPath()
    bctx.moveTo(470, 0); bctx.lineTo(560, 0); bctx.lineTo(710, LEVEL_H); bctx.lineTo(590, LEVEL_H); bctx.closePath()
    bctx.fill()

    // Soft vignette around temple edges
    const vig = bctx.createRadialGradient(LEVEL_W / 2, LEVEL_H / 2, 160, LEVEL_W / 2, LEVEL_H / 2, 500)
    vig.addColorStop(0, 'rgba(0,0,0,0)')
    vig.addColorStop(1, 'rgba(6, 9, 6, 0.58)')
    bctx.fillStyle = vig
    bctx.fillRect(0, 0, LEVEL_W, LEVEL_H)

    bgCanvasRef.current = off
  }, [])

  const spawnBurst = (x: number, y: number, color: string, count = 12) => {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2
      const sp = 1.2 + Math.random() * 2.8
      particlesRef.current.push({
        x, y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 1.2,
        life: 0,
        maxLife: 26 + Math.random() * 18,
        size: 2.5 + Math.random() * 3.5,
        color,
      })
    }
  }

  const loadLevel = useCallback((idx: number, keepScore = false) => {
    const safeIdx = Math.max(0, Math.min(FIRE_WATER_LEVELS.length - 1, idx))
    const lv = FIRE_WATER_LEVELS[safeIdx]
    levelRef.current = lv
    setLevelIdx(safeIdx)
    fireRef.current = { x: lv.fireSpawn.x, y: lv.fireSpawn.y, vx: 0, vy: 0, grounded: false, facing: 1, walkCycle: 0, type: 'fire' }
    waterRef.current = { x: lv.waterSpawn.x, y: lv.waterSpawn.y, vx: 0, vy: 0, grounded: false, facing: 1, walkCycle: 0, type: 'water' }
    collectedRef.current = new Set()
    gateLatchRef.current = {}
    gateOpenAnimRef.current = {}
    fireDoorAnimRef.current = 0
    waterDoorAnimRef.current = 0
    particlesRef.current = []
    setGemCount(0)
    if (!keepScore) {
      setScore(0)
      scoreRef.current = 0
      setElapsed(0)
    }
    setHurtReason('')
    setPaused(false)
    setStatus('playing')
  }, [])

  useEffect(() => {
    if (status !== 'playing' || paused) return
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(id)
  }, [status, paused])

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault()
      keysRef.current[e.code] = true
      if (e.code === 'KeyR') loadLevel(levelIdx, true)
    }
    const up = (e: KeyboardEvent) => { keysRef.current[e.code] = false }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [levelIdx, loadLevel])

  useEffect(() => {
    let raf = 0

    const collidePlayer = (p: PlayerState, solids: { x: number; y: number; w: number; h: number }[]) => {
      p.x += p.vx
      if (p.x < 0) p.x = 0
      if (p.x + PW > LEVEL_W) p.x = LEVEL_W - PW
      for (const s of solids) {
        if (p.x < s.x + s.w && p.x + PW > s.x && p.y < s.y + s.h && p.y + PH > s.y) {
          if (p.vx > 0) p.x = s.x - PW
          else if (p.vx < 0) p.x = s.x + s.w
        }
      }
      p.vy = Math.min(12, p.vy + GRAV)
      p.y += p.vy
      p.grounded = false
      for (const s of solids) {
        if (p.x < s.x + s.w && p.x + PW > s.x && p.y < s.y + s.h && p.y + PH > s.y) {
          if (p.vy > 0) {
            p.y = s.y - PH; p.vy = 0; p.grounded = true
          } else if (p.vy < 0) {
            p.y = s.y + s.h; p.vy = 0
          }
        }
      }
      if (p.y > LEVEL_H) { p.y = LEVEL_H - PH; p.vy = 0; p.grounded = true }
    }

    // Classic expressive articulated Fireboy & Watergirl-style characters!
    const drawCharacter = (ctx: CanvasRenderingContext2D, p: PlayerState, t: number) => {
      const cx = p.x + PW / 2
      const isFire = p.type === 'fire'
      const moving = Math.abs(p.vx) > 0.2
      const legSwing = moving && p.grounded ? Math.sin(p.walkCycle) * 5.5 : p.grounded ? 0 : 4
      const bob = moving && p.grounded ? Math.abs(Math.cos(p.walkCycle)) * 2 : 0

      ctx.save()
      ctx.translate(cx, p.y - bob)

      // Ground contact shadow
      if (p.grounded) {
        ctx.fillStyle = 'rgba(0,0,0,0.38)'
        ctx.beginPath()
        ctx.ellipse(0, PH + bob, 12, 3.5, 0, 0, Math.PI * 2)
        ctx.fill()
      }

      // Little running legs
      ctx.strokeStyle = isFire ? '#C2410C' : '#0284C7'
      ctx.lineWidth = 4.5
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(-4, 24); ctx.lineTo(-4 - legSwing, PH - 1)
      ctx.moveTo(4, 24); ctx.lineTo(4 + legSwing, PH - 1)
      ctx.stroke()

      // Little swinging arms
      ctx.strokeStyle = isFire ? '#F97316' : '#38BDF8'
      ctx.lineWidth = 3.6
      ctx.beginPath()
      ctx.moveTo(-7, 19); ctx.lineTo(-12 + legSwing * 0.5, 25)
      ctx.moveTo(7, 19); ctx.lineTo(12 - legSwing * 0.5, 25)
      ctx.stroke()

      // Animated elemental head hair / crown
      if (isFire) {
        // Flickering orange-yellow flame hair!
        const fl1 = Math.sin(t * 0.014) * 3
        const fl2 = Math.cos(t * 0.017) * 3.5
        ctx.shadowColor = '#F97316'
        ctx.shadowBlur = 14
        const fGrad = ctx.createRadialGradient(0, 10, 2, 0, 8, 19)
        fGrad.addColorStop(0, '#FEF08A')
        fGrad.addColorStop(0.55, '#FB923C')
        fGrad.addColorStop(1, '#DC2626')
        ctx.fillStyle = fGrad
        ctx.beginPath()
        ctx.moveTo(-11, 14)
        ctx.quadraticCurveTo(-15, -2, -6, -6 + fl1)
        ctx.quadraticCurveTo(-2, -16 + fl2, 2, -9)
        ctx.quadraticCurveTo(6, -18 - fl1, 9, -5 + fl2)
        ctx.quadraticCurveTo(15, 0, 11, 14)
        ctx.quadraticCurveTo(10, 26, 0, 27)
        ctx.quadraticCurveTo(-10, 26, -11, 14)
        ctx.fill()
      } else {
        // Flowing cyan water-drop hair / ponytail!
        const sway = Math.sin(t * 0.012) * 2.5 - p.facing * 4
        ctx.shadowColor = '#38BDF8'
        ctx.shadowBlur = 14
        const wGrad = ctx.createRadialGradient(-2, 10, 2, 0, 10, 18)
        wGrad.addColorStop(0, '#E0F2FE')
        wGrad.addColorStop(0.5, '#38BDF8')
        wGrad.addColorStop(1, '#0284C7')
        ctx.fillStyle = wGrad
        // Ponytail tuft
        ctx.beginPath()
        ctx.moveTo(-p.facing * 5, 2)
        ctx.quadraticCurveTo(-p.facing * 18 + sway, -6, -p.facing * 16 + sway, 10)
        ctx.quadraticCurveTo(-p.facing * 10, 14, -p.facing * 4, 10)
        ctx.fill()
        // Smooth round head + body
        ctx.beginPath()
        ctx.moveTo(0, -6)
        ctx.bezierCurveTo(14, -2, 14, 24, 0, 27)
        ctx.bezierCurveTo(-14, 24, -14, -2, 0, -6)
        ctx.fill()
        // Gloss sheen
        ctx.shadowBlur = 0
        ctx.fillStyle = 'rgba(255,255,255,0.65)'
        ctx.beginPath()
        ctx.ellipse(-4, 5, 2.5, 4.5, -0.35, 0, Math.PI * 2)
        ctx.fill()
      }

      // Expressive face looking toward running direction!
      ctx.shadowBlur = 0
      const eyeX = p.facing * 2.2
      ctx.fillStyle = isFire ? '#450A0A' : '#082F49'
      ctx.beginPath()
      ctx.ellipse(eyeX - 4.2, 11.5, 3, 3.8, 0, 0, Math.PI * 2)
      ctx.ellipse(eyeX + 4.2, 11.5, 3, 3.8, 0, 0, Math.PI * 2)
      ctx.fill()
      // Bright eyeshine
      ctx.fillStyle = isFire ? '#FEF08A' : '#E0F2FE'
      ctx.beginPath()
      ctx.arc(eyeX - 3.6, 10.5, 1.4, 0, Math.PI * 2)
      ctx.arc(eyeX + 4.8, 10.5, 1.4, 0, Math.PI * 2)
      ctx.fill()
      // Cute smile
      ctx.strokeStyle = isFire ? '#450A0A' : '#082F49'
      ctx.lineWidth = 1.6
      ctx.beginPath()
      ctx.arc(eyeX, 16, 2.8, 0.15, Math.PI - 0.15)
      ctx.stroke()

      ctx.restore()
    }

    // Ornate carved stone temple door
    const drawTempleDoor = (ctx: CanvasRenderingContext2D, x: number, y: number, isFire: boolean, openFrac: number) => {
      const color = isFire ? '#FB923C' : '#38BDF8'
      const glow = isFire ? '#FEF08A' : '#BAE6FD'
      const dw = 42
      const dh = 54

      // Outer carved mossy stone frame
      ctx.fillStyle = '#3C4236'
      ctx.strokeStyle = '#1E231B'
      ctx.lineWidth = 2.5
      ctx.beginPath()
      ctx.roundRect(x - 6, y - 8, dw + 12, dh + 8, [22, 22, 2, 2])
      ctx.fill()
      ctx.stroke()

      // Inner recessed doorway glow
      const inner = ctx.createLinearGradient(x, y, x, y + dh)
      inner.addColorStop(0, isFire ? '#451A03' : '#082F49')
      inner.addColorStop(1, '#050705')
      ctx.fillStyle = inner
      ctx.beginPath()
      ctx.roundRect(x, y, dw, dh, [18, 18, 0, 0])
      ctx.fill()

      // Sliding stone door slab (lifts UP when player arrives!)
      ctx.save()
      ctx.beginPath()
      ctx.roundRect(x, y, dw, dh, [18, 18, 0, 0])
      ctx.clip()

      // Portal light behind slab
      if (openFrac > 0.05) {
        ctx.fillStyle = color
        ctx.globalAlpha = 0.25 + openFrac * 0.45
        ctx.fillRect(x, y, dw, dh)
        ctx.globalAlpha = 1
      }

      const slabY = y - openFrac * (dh - 6)
      ctx.fillStyle = '#535A4C'
      ctx.fillRect(x, slabY, dw, dh)
      ctx.strokeStyle = '#2B3027'
      ctx.lineWidth = 2
      ctx.strokeRect(x + 2, slabY + 2, dw - 4, dh - 4)

      // Carved glowing element emblem on the door!
      ctx.fillStyle = color
      ctx.shadowColor = color
      ctx.shadowBlur = 8
      if (isFire) {
        // Flame crest
        ctx.beginPath()
        ctx.moveTo(x + dw / 2, slabY + 14)
        ctx.quadraticCurveTo(x + dw / 2 + 12, slabY + 28, x + dw / 2, slabY + 40)
        ctx.quadraticCurveTo(x + dw / 2 - 12, slabY + 28, x + dw / 2, slabY + 14)
        ctx.fill()
      } else {
        // Water droplet crest
        ctx.beginPath()
        ctx.moveTo(x + dw / 2, slabY + 14)
        ctx.bezierCurveTo(x + dw / 2 + 12, slabY + 30, x + dw / 2 + 10, slabY + 41, x + dw / 2, slabY + 41)
        ctx.bezierCurveTo(x + dw / 2 - 10, slabY + 41, x + dw / 2 - 12, slabY + 30, x + dw / 2, slabY + 14)
        ctx.fill()
      }
      ctx.restore()

      // Keyring emblem dot on arch top
      ctx.fillStyle = glow
      ctx.shadowColor = color
      ctx.shadowBlur = openFrac > 0.2 ? 12 : 4
      ctx.beginPath()
      ctx.arc(x + dw / 2, y - 3, 3.5, 0, Math.PI * 2)
      ctx.fill()
      ctx.shadowBlur = 0
    }

    // Faceted sparkling crystal diamond
    const drawDiamond = (ctx: CanvasRenderingContext2D, x: number, y: number, isFire: boolean, t: number) => {
      const bob = Math.sin(t * 0.005 + x * 0.04) * 3.5
      const cy = y + bob
      const base = isFire ? '#F97316' : '#0EA5E9'
      const bright = isFire ? '#FEF08A' : '#E0F2FE'
      const deep = isFire ? '#B91C1C' : '#0369A1'

      ctx.save()
      ctx.translate(x, cy)
      ctx.shadowColor = base
      ctx.shadowBlur = 12

      // Outer diamond silhouette
      ctx.fillStyle = base
      ctx.beginPath()
      ctx.moveTo(0, -12); ctx.lineTo(10, 0); ctx.lineTo(0, 12); ctx.lineTo(-10, 0); ctx.closePath()
      ctx.fill()

      // Facets for genuine gem look
      ctx.fillStyle = bright
      ctx.beginPath()
      ctx.moveTo(0, -12); ctx.lineTo(5, -1); ctx.lineTo(-5, -1); ctx.closePath()
      ctx.fill()
      ctx.fillStyle = deep
      ctx.beginPath()
      ctx.moveTo(0, 12); ctx.lineTo(10, 0); ctx.lineTo(0, 2); ctx.closePath()
      ctx.fill()

      ctx.shadowBlur = 0
      ctx.restore()
    }

    const loop = () => {
      const canvas = canvasRef.current
      if (canvas) {
        const ctx = canvas.getContext('2d')!
        const lv = levelRef.current
        const now = Date.now()

        // Active switch checks (generous 3s latch)
        const activeSwitchIds = new Set<string>()
        for (const sw of lv.switches) {
          const hitByFire = fireRef.current.x + PW > sw.x - 18 && fireRef.current.x < sw.x + 18 && Math.abs(fireRef.current.y + PH - (sw.y + 10)) < 22
          const hitByWater = waterRef.current.x + PW > sw.x - 18 && waterRef.current.x < sw.x + 18 && Math.abs(waterRef.current.y + PH - (sw.y + 10)) < 22
          if (hitByFire || hitByWater) {
            gateLatchRef.current[sw.gateId] = now + 3000
            activeSwitchIds.add(sw.id)
          }
        }

        const openGates = new Set<string>()
        for (const g of lv.gates) {
          const targetOpen = (gateLatchRef.current[g.id] ?? 0) > now ? 1 : 0
          const cur = gateOpenAnimRef.current[g.id] ?? 0
          gateOpenAnimRef.current[g.id] = cur + (targetOpen - cur) * 0.16
          if (targetOpen === 1 || cur > 0.65) openGates.add(g.id)
        }

        // Simulation step
        if (statusRef.current === 'playing' && !pausedRef.current) {
          const keys = keysRef.current
          const f = fireRef.current
          const w = waterRef.current

          f.vx = (keys.KeyD ? SPEED : 0) - (keys.KeyA ? SPEED : 0)
          if (f.vx > 0) f.facing = 1
          else if (f.vx < 0) f.facing = -1
          if (Math.abs(f.vx) > 0.1) f.walkCycle += 0.3
          if (keys.KeyW && f.grounded) {
            f.vy = JUMP; f.grounded = false; sfx('flip')
          }

          w.vx = (keys.ArrowRight ? SPEED : 0) - (keys.ArrowLeft ? SPEED : 0)
          if (w.vx > 0) w.facing = 1
          else if (w.vx < 0) w.facing = -1
          if (Math.abs(w.vx) > 0.1) w.walkCycle += 0.3
          if (keys.ArrowUp && w.grounded) {
            w.vy = JUMP; w.grounded = false; sfx('flip')
          }

          const solids = [...lv.platforms, ...lv.gates.filter((g) => !openGates.has(g.id))]
          collidePlayer(f, solids)
          collidePlayer(w, solids)

          // Ambient character trail particles
          if (Math.random() < 0.22) {
            particlesRef.current.push({
              x: f.x + PW / 2 + (Math.random() - 0.5) * 14, y: f.y + 4,
              vx: (Math.random() - 0.5) * 0.4, vy: -0.7 - Math.random() * 0.9,
              life: 0, maxLife: 24, size: 2 + Math.random() * 2, color: '#FEF08A',
            })
          }
          if (Math.random() < 0.16) {
            particlesRef.current.push({
              x: w.x + PW / 2 + (Math.random() - 0.5) * 14, y: w.y + 10,
              vx: (Math.random() - 0.5) * 0.4, vy: -0.4 - Math.random() * 0.6,
              life: 0, maxLife: 22, size: 2 + Math.random() * 1.5, color: '#BAE6FD',
            })
          }

          // Gems collection with sparkle burst
          for (const gem of lv.gems) {
            if (collectedRef.current.has(gem.id)) continue
            const p = gem.type === 'fire' ? f : w
            if (Math.hypot(p.x + PW / 2 - gem.x, p.y + PH / 2 - gem.y) < 26) {
              collectedRef.current.add(gem.id)
              setGemCount(collectedRef.current.size)
              setScore((s) => s + 100)
              spawnBurst(gem.x, gem.y, gem.type === 'fire' ? '#FEF08A' : '#7DD3FC', 14)
              sfx('correct')
            }
          }

          // Hazard pools
          for (const pool of lv.pools) {
            const hitFire = f.x + PW - 4 > pool.x && f.x + 4 < pool.x + pool.w && f.y + PH >= pool.y && f.y + PH <= pool.y + 18
            const hitWater = w.x + PW - 4 > pool.x && w.x + 4 < pool.x + pool.w && w.y + PH >= pool.y && w.y + PH <= pool.y + 18
            if (pool.type === 'water' && hitFire) {
              spawnBurst(f.x + PW / 2, f.y + PH / 2, '#E2E8F0', 22)
              setHurtReason('Ember touched blue water! Try hopping right over it.')
              setStatus('hurt'); sfx('wrong'); break
            }
            if (pool.type === 'fire' && hitWater) {
              spawnBurst(w.x + PW / 2, w.y + PH / 2, '#E2E8F0', 22)
              setHurtReason('Aqua touched orange lava! Jump over it together.')
              setStatus('hurt'); sfx('wrong'); break
            }
            if (pool.type === 'acid' && (hitFire || hitWater)) {
              spawnBurst((hitFire ? f.x : w.x) + PW / 2, (hitFire ? f.y : w.y) + PH / 2, '#84CC16', 22)
              setHurtReason('Oops! Green slime hurts both Fire & Water.')
              setStatus('hurt'); sfx('wrong'); break
            }
          }

          // Door proximity animation & victory check
          const fireAtDoor = Math.hypot(f.x + PW / 2 - (lv.fireDoor.x + 21), f.y + PH - (lv.fireDoor.y + 54)) < 32
          const waterAtDoor = Math.hypot(w.x + PW / 2 - (lv.waterDoor.x + 21), w.y + PH - (lv.waterDoor.y + 54)) < 32

          fireDoorAnimRef.current += ((fireAtDoor ? 1 : 0) - fireDoorAnimRef.current) * 0.14
          waterDoorAnimRef.current += ((waterAtDoor ? 1 : 0) - waterDoorAnimRef.current) * 0.14

          if (fireAtDoor && waterAtDoor) {
            const nextScore = scoreRef.current + 300
            setScore(nextScore)
            if (lv.id >= FIRE_WATER_LEVELS.length) {
              setStatus('all_clear')
              celebrateGrandWin()
            } else {
              setStatus('level_clear')
              burstPastelConfetti()
            }
            sfx('win')
            recordResult({ gameId: 'firewater', won: true, score: nextScore, timeSeconds: elapsedRef.current })
          }
        }

        // ============ RENDER FOREST TEMPLE ============
        if (bgCanvasRef.current) {
          ctx.drawImage(bgCanvasRef.current, 0, 0)
        }

        // Subtle hanging jungle vines from ceiling
        ctx.strokeStyle = 'rgba(74, 124, 52, 0.55)'
        ctx.lineWidth = 3
        for (const vx of [42, 162, 294, 438, 608, 718]) {
          const sway = Math.sin(now * 0.0014 + vx) * 4
          const vlen = 34 + (vx % 3) * 18
          ctx.beginPath()
          ctx.moveTo(vx, 0)
          ctx.quadraticCurveTo(vx + sway, vlen * 0.55, vx - sway * 0.6, vlen)
          ctx.stroke()
          ctx.fillStyle = 'rgba(110, 168, 68, 0.7)'
          ctx.beginPath()
          ctx.ellipse(vx + sway * 0.3, vlen * 0.65, 5, 3, 0.6, 0, Math.PI * 2)
          ctx.fill()
        }

        // Energy cable connecting each switch to its gate
        for (const sw of lv.switches) {
          const g = lv.gates.find((x) => x.id === sw.gateId)
          if (!g) continue
          const lit = activeSwitchIds.has(sw.id) || openGates.has(g.id)
          ctx.save()
          ctx.strokeStyle = lit ? sw.color : 'rgba(148,163,184,0.22)'
          ctx.lineWidth = lit ? 3 : 2
          ctx.setLineDash([6, 5])
          ctx.beginPath()
          ctx.moveTo(sw.x, sw.y + 8)
          ctx.lineTo(sw.x, g.y + g.h * 0.5)
          ctx.lineTo(g.x + g.w / 2, g.y + g.h * 0.5)
          ctx.stroke()
          ctx.restore()
        }

        // Ornate carved exit doors (slightly shifted to sit flush on platform)
        drawTempleDoor(ctx, lv.fireDoor.x - 3, lv.fireDoor.y - 3, true, fireDoorAnimRef.current)
        drawTempleDoor(ctx, lv.waterDoor.x - 3, lv.waterDoor.y - 3, false, waterDoorAnimRef.current)

        // Rich chiseled mossy stone platforms
        for (const p of lv.platforms) {
          // Under drop shadow
          ctx.fillStyle = 'rgba(0,0,0,0.42)'
          ctx.fillRect(p.x + 2, p.y + 5, p.w, p.h)

          // Stone body gradient
          const pGrad = ctx.createLinearGradient(0, p.y, 0, p.y + p.h)
          pGrad.addColorStop(0, '#626856')
          pGrad.addColorStop(0.4, '#474C3E')
          pGrad.addColorStop(1, '#2B2F25')
          ctx.fillStyle = pGrad
          ctx.beginPath()
          ctx.roundRect(p.x, p.y, p.w, p.h, 3)
          ctx.fill()

          // Stone segment seams
          ctx.strokeStyle = 'rgba(20,24,18,0.55)'
          ctx.lineWidth = 1.5
          for (let sx = p.x + 42; sx < p.x + p.w - 10; sx += 44) {
            ctx.beginPath(); ctx.moveTo(sx, p.y + 2); ctx.lineTo(sx + (sx % 3 - 1) * 2, p.y + p.h - 1); ctx.stroke()
          }

          // Top golden-moss trim edge
          ctx.fillStyle = '#809457'
          ctx.fillRect(p.x + 1, p.y, p.w - 2, 4)
          ctx.fillStyle = 'rgba(235, 224, 175, 0.25)'
          ctx.fillRect(p.x + 1, p.y, p.w - 2, 1.5)
        }

        // Recessed animated bubbling liquid pools!
        for (const pool of lv.pools) {
          const isFire = pool.type === 'fire'
          const isWater = pool.type === 'water'
          const main = isFire ? '#F97316' : isWater ? '#0EA5E9' : '#84CC16'
          const bright = isFire ? '#FEF08A' : isWater ? '#BAE6FD' : '#D9F99D'
          const deep = isFire ? '#9A3412' : isWater ? '#075985' : '#3F6212'

          // Stone basin rim
          ctx.fillStyle = '#1E2219'
          ctx.fillRect(pool.x - 4, pool.y - 1, pool.w + 8, 15)

          ctx.save()
          ctx.shadowColor = main
          ctx.shadowBlur = 12
          const lGrad = ctx.createLinearGradient(0, pool.y, 0, pool.y + 13)
          lGrad.addColorStop(0, main)
          lGrad.addColorStop(1, deep)
          ctx.fillStyle = lGrad
          ctx.fillRect(pool.x, pool.y, pool.w, 13)

          // Animated wavy liquid crest!
          ctx.strokeStyle = bright
          ctx.lineWidth = 2.4
          ctx.beginPath()
          for (let wx = 0; wx <= pool.w; wx += 6) {
            const wy = pool.y + 1.5 + Math.sin(now * 0.008 + wx * 0.16) * 2
            if (wx === 0) ctx.moveTo(pool.x + wx, wy)
            else ctx.lineTo(pool.x + wx, wy)
          }
          ctx.stroke()
          ctx.restore()

          // Spawn rising bubbles / sparks
          if (Math.random() < 0.08) {
            particlesRef.current.push({
              x: pool.x + 8 + Math.random() * (pool.w - 16),
              y: pool.y,
              vx: (Math.random() - 0.5) * 0.4,
              vy: -0.7 - Math.random() * 0.8,
              life: 0,
              maxLife: 24 + Math.random() * 16,
              size: isFire ? 2 : 2.6,
              color: bright,
            })
          }
        }

        // Mechanical carved pressure switches
        for (const sw of lv.switches) {
          const active = activeSwitchIds.has(sw.id) || openGates.has(sw.gateId)
          // Base housing
          ctx.fillStyle = '#2B3025'
          ctx.fillRect(sw.x - 20, sw.y + 7, 40, 5)
          // Depressing glowing plate
          ctx.save()
          ctx.fillStyle = sw.color
          ctx.shadowColor = sw.color
          ctx.shadowBlur = active ? 14 : 5
          ctx.beginPath()
          ctx.roundRect(sw.x - 16, active ? sw.y + 5 : sw.y, 32, active ? 5 : 9, 3)
          ctx.fill()
          ctx.restore()
        }

        // Sliding mechanical temple gates
        for (const g of lv.gates) {
          const openAmt = gateOpenAnimRef.current[g.id] ?? 0
          const curH = Math.max(14, g.h * (1 - openAmt * 0.86))
          ctx.save()
          ctx.fillStyle = '#4A5044'
          ctx.strokeStyle = g.color
          ctx.lineWidth = 2.5
          ctx.beginPath()
          ctx.roundRect(g.x, g.y, g.w, curH, 4)
          ctx.fill()
          ctx.stroke()
          // Glowing rune strip
          ctx.fillStyle = g.color
          ctx.shadowColor = g.color
          ctx.shadowBlur = 10
          ctx.fillRect(g.x + g.w / 2 - 2.5, g.y + 6, 5, Math.max(4, curH - 12))
          ctx.restore()
        }

        // Spinning faceted gems
        for (const gem of lv.gems) {
          if (!collectedRef.current.has(gem.id)) {
            drawDiamond(ctx, gem.x, gem.y, gem.type === 'fire', now)
          }
        }

        // Ambient drifting temple dust motes
        for (const d of dustRef.current) {
          const dx = d.x + Math.sin(now * 0.0008 + d.phase) * 14
          const dy = (d.y - now * d.sp * 0.02 + LEVEL_H * 4) % LEVEL_H
          ctx.fillStyle = 'rgba(255, 240, 185, 0.25)'
          ctx.beginPath()
          ctx.arc(dx, dy, d.r, 0, Math.PI * 2)
          ctx.fill()
        }

        // Active particles (gem bursts, sparks, bubbles, splash!)
        for (let i = particlesRef.current.length - 1; i >= 0; i--) {
          const pt = particlesRef.current[i]
          pt.x += pt.vx
          pt.y += pt.vy
          pt.life += 1
          if (pt.life >= pt.maxLife) {
            particlesRef.current.splice(i, 1)
            continue
          }
          ctx.globalAlpha = 1 - pt.life / pt.maxLife
          ctx.fillStyle = pt.color
          ctx.beginPath()
          ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.globalAlpha = 1

        // Draw expressive characters last (in front!)
        drawCharacter(ctx, fireRef.current, now)
        drawCharacter(ctx, waterRef.current, now)
      }
      raf = requestAnimationFrame(loop)
    }

    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [recordResult, sfx])

  const setVirtualKey = (code: string, down: boolean) => {
    keysRef.current[code] = down
  }

  return (
    <GameShell
      gameId="firewater"
      subtitle={`Forest Temple · Level ${level.id}/${FIRE_WATER_LEVELS.length}: ${level.title}`}
      score={score}
      elapsedSeconds={elapsed}
      paused={paused}
      disablePause={status !== 'playing'}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={() => loadLevel(levelIdx, true)}
      headerExtra={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {FIRE_WATER_LEVELS.map((lv, idx) => (
              <button
                key={lv.id}
                onClick={() => loadLevel(idx, true)}
                className={`w-8 h-8 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                  levelIdx === idx
                    ? 'bg-gradient-to-br from-[#FB923C] to-[#38BDF8] border-white text-[#090D16]'
                    : 'bg-[#141B2D] border-[#26324E] text-[#CBD5E1] hover:border-[#38BDF8]'
                }`}
              >
                {lv.id}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-3 text-xs font-bold">
            <span className="font-mono text-[#84CC16]">GEMS {gemCount}/{level.gems.length}</span>
            <button
              onClick={() => setShowTouch((v) => !v)}
              className="px-2.5 py-1 rounded-md bg-[#172038] border border-[#2C3A5E] text-[#CBD5E1] cursor-pointer text-[11px]"
            >
              {showTouch ? 'Hide Touch Pad' : 'Touch Controls'}
            </button>
          </div>
        </div>
      }
    >
      <div className="pv-card rounded-2xl p-4 sm:p-6 flex flex-col items-center gap-3.5">
        <div className="w-full max-w-[760px] flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="px-3 py-1 rounded-lg bg-[#FB923C]/15 border border-[#FB923C]/45 text-[#FED7AA] font-bold whitespace-nowrap">
            Ember (Fire): <span className="font-mono text-white ml-1">W / A / D</span>
          </div>
          <div className="text-[11px] text-[#94A3B8] text-center hidden md:block truncate max-w-[330px]">{level.tip}</div>
          <div className="px-3 py-1 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/45 text-[#BAE6FD] font-bold whitespace-nowrap">
            Aqua (Water): <span className="font-mono text-white ml-1">↑ / ← / →</span>
          </div>
        </div>

        <div className="relative w-full max-w-[760px]">
          <canvas
            ref={canvasRef}
            width={LEVEL_W}
            height={LEVEL_H}
            className="w-full h-auto rounded-xl border-4 border-[#3E4537] block shadow-[0_20px_50px_-15px_rgba(0,0,0,0.9)]"
          />

          {status === 'hurt' && (
            <div className="absolute inset-0 bg-[#0B0F0B]/78 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center p-6 text-center gap-3">
              <div className="font-display font-bold text-2xl text-[#FB7185]">Splash! Try Again</div>
              <p className="text-sm text-[#E2E8F0] max-w-sm">{hurtReason}</p>
              <button onClick={() => loadLevel(levelIdx, true)} className="px-6 py-2.5 rounded-xl bg-[#FB923C] text-[#090D16] font-extrabold text-xs cursor-pointer">
                Retry Level {level.id} (R)
              </button>
            </div>
          )}

          {(status === 'level_clear' || status === 'all_clear') && (
            <div className="absolute inset-0 bg-[#0B0F0B]/78 backdrop-blur-sm rounded-xl flex flex-col items-center justify-center p-6 text-center gap-3">
              <Trophy className="w-10 h-10 text-[#FACC15]" />
              <div className="font-display font-bold text-3xl text-white">
                {status === 'all_clear' ? 'Temple Conquered!' : `Level ${level.id} Complete!`}
              </div>
              <p className="text-sm text-[#CBD5E1]">
                Score: <strong className="text-[#84CC16]">{score}</strong> · Time: <strong className="text-white">{formatTime(elapsed)}</strong>
              </p>
              <div className="flex gap-2">
                <button onClick={() => loadLevel(levelIdx, true)} className="px-5 py-2.5 rounded-xl bg-[#1A2440] text-white font-bold text-xs cursor-pointer">
                  Replay
                </button>
                {status === 'level_clear' ? (
                  <button
                    onClick={() => loadLevel(levelIdx + 1, true)}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#FB923C] to-[#38BDF8] text-[#090D16] font-extrabold text-xs cursor-pointer flex items-center gap-1"
                  >
                    Next Level <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button onClick={() => loadLevel(0, false)} className="px-6 py-2.5 rounded-xl bg-[#84CC16] text-[#090D16] font-extrabold text-xs cursor-pointer">
                    Play All Again
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {showTouch && (
          <div className="w-full max-w-[760px] flex justify-between gap-4 pt-1">
            <div className="flex gap-1.5">
              <button onPointerDown={() => setVirtualKey('KeyA', true)} onPointerUp={() => setVirtualKey('KeyA', false)} onPointerLeave={() => setVirtualKey('KeyA', false)} className="w-12 h-12 rounded-xl bg-[#FB923C]/25 border border-[#FB923C] text-white flex items-center justify-center"><ArrowLeft className="w-5 h-5" /></button>
              <button onPointerDown={() => setVirtualKey('KeyW', true)} onPointerUp={() => setVirtualKey('KeyW', false)} onPointerLeave={() => setVirtualKey('KeyW', false)} className="w-12 h-12 rounded-xl bg-[#FB923C]/25 border border-[#FB923C] text-white flex items-center justify-center"><ArrowUp className="w-5 h-5" /></button>
              <button onPointerDown={() => setVirtualKey('KeyD', true)} onPointerUp={() => setVirtualKey('KeyD', false)} onPointerLeave={() => setVirtualKey('KeyD', false)} className="w-12 h-12 rounded-xl bg-[#FB923C]/25 border border-[#FB923C] text-white flex items-center justify-center"><ArrowRight className="w-5 h-5" /></button>
            </div>
            <div className="flex gap-1.5">
              <button onPointerDown={() => setVirtualKey('ArrowLeft', true)} onPointerUp={() => setVirtualKey('ArrowLeft', false)} onPointerLeave={() => setVirtualKey('ArrowLeft', false)} className="w-12 h-12 rounded-xl bg-[#38BDF8]/25 border border-[#38BDF8] text-white flex items-center justify-center"><ArrowLeft className="w-5 h-5" /></button>
              <button onPointerDown={() => setVirtualKey('ArrowUp', true)} onPointerUp={() => setVirtualKey('ArrowUp', false)} onPointerLeave={() => setVirtualKey('ArrowUp', false)} className="w-12 h-12 rounded-xl bg-[#38BDF8]/25 border border-[#38BDF8] text-white flex items-center justify-center"><ArrowUp className="w-5 h-5" /></button>
              <button onPointerDown={() => setVirtualKey('ArrowRight', true)} onPointerUp={() => setVirtualKey('ArrowRight', false)} onPointerLeave={() => setVirtualKey('ArrowRight', false)} className="w-12 h-12 rounded-xl bg-[#38BDF8]/25 border border-[#38BDF8] text-white flex items-center justify-center"><ArrowRight className="w-5 h-5" /></button>
            </div>
          </div>
        )}
      </div>
    </GameShell>
  )
}
