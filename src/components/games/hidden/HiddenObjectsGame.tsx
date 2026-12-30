import { useCallback, useEffect, useState } from 'react'
import { CheckCircle2, HelpCircle, Search, Trophy } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { GameShell } from '../../common/GameShell'

interface HiddenItem {
  id: string
  label: string
  cx: number
  cy: number
  r: number
}

interface HiddenScene {
  id: string
  title: string
  timeLimit: number
  bg: string
  items: HiddenItem[]
}

const SCENES: HiddenScene[] = [
  {
    id: 'office',
    title: 'The Noir Study',
    timeLimit: 100,
    bg: '#101324',
    items: [
      { id: 'key', label: 'Brass Key', cx: 112, cy: 274, r: 28 },
      { id: 'lens', label: 'Magnifier', cx: 298, cy: 148, r: 30 },
      { id: 'compass', label: 'Compass', cx: 434, cy: 258, r: 28 },
      { id: 'letter', label: 'Sealed Letter', cx: 184, cy: 170, r: 30 },
      { id: 'flask', label: 'Blue Vial', cx: 518, cy: 132, r: 28 },
      { id: 'ring', label: 'Gold Ring', cx: 358, cy: 312, r: 26 },
    ],
  },
  {
    id: 'attic',
    title: 'Clockwork Attic',
    timeLimit: 100,
    bg: '#151021',
    items: [
      { id: 'gear', label: 'Neon Gear', cx: 138, cy: 118, r: 28 },
      { id: 'owl', label: 'Owl Figurine', cx: 468, cy: 224, r: 30 },
      { id: 'lantern', label: 'Mini Lantern', cx: 254, cy: 286, r: 28 },
      { id: 'dagger', label: 'Letter Opener', cx: 374, cy: 136, r: 30 },
      { id: 'gem', label: 'Violet Gem', cx: 88, cy: 296, r: 26 },
      { id: 'scroll', label: 'Rolled Scroll', cx: 526, cy: 300, r: 30 },
    ],
  },
]

export function HiddenObjectsGame() {
  const { sfx, recordResult } = usePlayroom()
  const [sceneIdx, setSceneIdx] = useState(0)
  const scene = SCENES[sceneIdx]

  const [foundIds, setFoundIds] = useState<string[]>([])
  const [hintId, setHintId] = useState<string | null>(null)
  const [timeLeft, setTimeLeft] = useState(scene.timeLimit)
  const [score, setScore] = useState(0)
  const [paused, setPaused] = useState(false)
  const [status, setStatus] = useState<'playing' | 'won' | 'timeout'>('playing')

  const restart = useCallback((idx: number) => {
    setSceneIdx(idx)
    setFoundIds([])
    setHintId(null)
    setTimeLeft(SCENES[idx].timeLimit)
    setScore(0)
    setPaused(false)
    setStatus('playing')
  }, [])

  useEffect(() => {
    if (status !== 'playing' || paused) return
    const id = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setStatus('timeout')
          sfx('lose')
          recordResult({ gameId: 'hidden', won: false, score })
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [paused, recordResult, score, sfx, status])

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (status !== 'playing' || paused) return
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 600
    const y = ((e.clientY - rect.top) / rect.height) * 360

    const hit = scene.items.find((it) => !foundIds.includes(it.id) && Math.hypot(it.cx - x, it.cy - y) <= it.r + 12)
    if (hit) {
      const next = [...foundIds, hit.id]
      setFoundIds(next)
      if (hintId === hit.id) setHintId(null)
      const nextScore = score + 160
      setScore(nextScore)
      sfx('correct')
      if (next.length === scene.items.length) {
        const finalScore = nextScore + timeLeft * 5
        setScore(finalScore)
        setStatus('won')
        celebrateGrandWin()
        sfx('win')
        recordResult({ gameId: 'hidden', won: true, score: finalScore, timeSeconds: scene.timeLimit - timeLeft })
      }
    } else {
      setTimeLeft((t) => Math.max(0, t - 3))
      sfx('mismatch')
    }
  }

  const triggerHint = () => {
    const target = scene.items.find((i) => !foundIds.includes(i.id))
    if (!target) return
    setHintId(target.id)
    sfx('hint')
  }

  return (
    <GameShell
      gameId="hidden"
      subtitle={`${scene.title} — Locate all 6 concealed artifacts before time expires`}
      score={score}
      elapsedSeconds={timeLeft}
      timerLabel="Left"
      paused={paused}
      disablePause={status !== 'playing'}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={() => restart(sceneIdx)}
      headerExtra={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-2">
            {SCENES.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => restart(idx)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  sceneIdx === idx ? 'bg-[#F59E0B] border-[#F59E0B] text-[#090D16]' : 'bg-[#141B2D] border-[#26324E] text-[#CBD5E1]'
                }`}
              >
                {s.title}
              </button>
            ))}
          </div>
          <button onClick={triggerHint} disabled={status !== 'playing'} className="px-3.5 py-1.5 rounded-lg bg-[#38BDF8]/20 border border-[#38BDF8]/50 text-[#38BDF8] text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40">
            <HelpCircle className="w-3.5 h-3.5" /> Scanner Hint
          </button>
        </div>
      }
    >
      <div className="pv-card rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="rounded-xl overflow-hidden border border-[#2C3A5E] max-w-4xl mx-auto">
          <svg viewBox="0 0 600 360" onClick={handleSvgClick} className="w-full h-auto block cursor-crosshair select-none">
            <rect width="600" height="360" fill={scene.bg} />
            {/* Architectural room backdrop */}
            <rect y="235" width="600" height="125" fill="#181F36" />
            <rect x="40" y="34" width="170" height="175" rx="10" fill="#1C2340" stroke="#2D3C63" strokeWidth="3" />
            <line x1="40" y1="95" x2="210" y2="95" stroke="#2D3C63" strokeWidth="4" />
            <line x1="40" y1="150" x2="210" y2="150" stroke="#2D3C63" strokeWidth="4" />
            <rect x="245" y="42" width="160" height="145" rx="10" fill="#0B1326" stroke="#38BDF8" strokeWidth="2.5" opacity="0.7" />
            <rect x="445" y="44" width="120" height="165" rx="10" fill="#1C2340" stroke="#2D3C63" strokeWidth="3" />
            <line x1="445" y1="100" x2="565" y2="100" stroke="#2D3C63" strokeWidth="3" />
            <line x1="445" y1="155" x2="565" y2="155" stroke="#2D3C63" strokeWidth="3" />
            {/* Books & clutter */}
            {[55, 75, 95, 130, 155].map((x, i) => (
              <rect key={x} x={x} y={50 + (i % 2) * 8} width="14" height={44 - (i % 2) * 8} fill={['#8B5CF6', '#334155', '#FB923C', '#1E3A5F', '#475569'][i]} />
            ))}
            {/* Desk */}
            <rect x="76" y="232" width="448" height="22" rx="6" fill="#2A203A" stroke="#4C3B66" strokeWidth="2" />
            <rect x="96" y="254" width="32" height="90" fill="#1E172C" />
            <rect x="472" y="254" width="32" height="90" fill="#1E172C" />

            {/* ACTUAL HIDDEN OBJECTS (distinct, accurate coords!) */}
            {scene.id === 'office' ? (
              <g>
                {/* Key */}
                <g transform="translate(112 274)">
                  <circle cx="-10" cy="0" r="8" stroke="#FB923C" strokeWidth="4" fill="none" />
                  <line x1="-2" y1="0" x2="18" y2="0" stroke="#FB923C" strokeWidth="4" />
                  <line x1="12" y1="0" x2="12" y2="8" stroke="#FB923C" strokeWidth="4" />
                </g>
                {/* Magnifier */}
                <g transform="translate(298 148)">
                  <circle r="13" fill="#38BDF8" fillOpacity="0.25" stroke="#38BDF8" strokeWidth="3.5" />
                  <line x1="9" y1="9" x2="20" y2="20" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
                </g>
                {/* Compass */}
                <g transform="translate(434 258)">
                  <circle r="14" fill="#111827" stroke="#84CC16" strokeWidth="3" />
                  <polygon points="0,-10 4,0 0,10 -4,0" fill="#FB923C" />
                </g>
                {/* Sealed Letter */}
                <g transform="translate(184 170) rotate(-12)">
                  <rect x="-18" y="-12" width="36" height="24" rx="4" fill="#E2E8F0" />
                  <polyline points="-18,-12 0,2 18,-12" stroke="#64748B" strokeWidth="2" fill="none" />
                  <circle cx="0" cy="2" r="4" fill="#F43F5E" />
                </g>
                {/* Blue Vial */}
                <g transform="translate(518 132)">
                  <rect x="-4" y="-18" width="8" height="10" fill="#94A3B8" />
                  <circle cx="0" cy="4" r="14" fill="#38BDF8" />
                </g>
                {/* Gold Ring */}
                <circle cx="358" cy="312" r="11" fill="none" stroke="#FACC15" strokeWidth="5" />
              </g>
            ) : (
              <g>
                {/* Gear */}
                <circle cx="138" cy="118" r="15" fill="none" stroke="#84CC16" strokeWidth="7" strokeDasharray="6 4" />
                {/* Owl */}
                <g transform="translate(468 224)">
                  <ellipse rx="14" ry="18" fill="#A78BFA" />
                  <circle cx="-5" cy="-5" r="4" fill="#090D16" /><circle cx="5" cy="-5" r="4" fill="#090D16" />
                </g>
                {/* Lantern */}
                <rect x="242" y="272" width="24" height="30" rx="6" fill="#FB923C" stroke="#FEF08A" strokeWidth="2" />
                {/* Letter Opener */}
                <line x1="354" y1="146" x2="396" y2="124" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" />
                {/* Violet Gem */}
                <polygon points="88,278 104,296 88,314 72,296" fill="#C084FC" />
                {/* Scroll */}
                <rect x="506" y="290" width="40" height="18" rx="8" fill="#FDE68A" stroke="#B45309" strokeWidth="2" />
              </g>
            )}

            {/* Found rings */}
            {scene.items.filter((i) => foundIds.includes(i.id)).map((it) => (
              <circle key={it.id} cx={it.cx} cy={it.cy} r={it.r} fill="rgba(132,204,22,0.18)" stroke="#84CC16" strokeWidth="3.5" />
            ))}
            {/* Hint pulse */}
            {hintId && (() => {
              const t = scene.items.find((i) => i.id === hintId)
              if (!t) return null
              return (
                <circle cx={t.cx} cy={t.cy} r={t.r + 4} fill="none" stroke="#38BDF8" strokeWidth="3.5" strokeDasharray="7 5">
                  <animate attributeName="r" values={`${t.r};${t.r + 12};${t.r}`} dur="1s" repeatCount="indefinite" />
                </circle>
              )
            })()}
          </svg>
        </div>

        {/* Checklist */}
        <div className="flex flex-wrap justify-center gap-2">
          {scene.items.map((it) => {
            const done = foundIds.includes(it.id)
            return (
              <span
                key={it.id}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border flex items-center gap-1.5 ${
                  done ? 'bg-[#84CC16]/20 border-[#84CC16] text-[#D9F99D] line-through' : 'bg-[#0D1324] border-[#26324E] text-[#E2E8F0]'
                }`}
              >
                {done ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Search className="w-3 h-3 text-[#FB923C]" />}
                {it.label}
              </span>
            )
          })}
        </div>

        {status !== 'playing' && (
          <div className="max-w-sm mx-auto rounded-xl bg-[#0D1324] border border-[#84CC16]/60 p-5 text-center space-y-2">
            <Trophy className="w-8 h-8 mx-auto text-[#84CC16]" />
            <h3 className="font-display font-bold text-xl text-white">
              {status === 'won' ? 'All Artifacts Recovered!' : 'Time Expired!'}
            </h3>
            <p className="text-xs text-[#94A3B8]">Score: {score}</p>
            <button onClick={() => restart((sceneIdx + 1) % SCENES.length)} className="px-5 py-2 rounded-lg bg-[#F59E0B] text-[#090D16] font-bold text-xs cursor-pointer">
              {status === 'won' ? 'Next Scene →' : 'Retry Scene'}
            </button>
          </div>
        )}
      </div>
    </GameShell>
  )
}
