import { useCallback, useEffect, useRef, useState } from 'react'
import { Play, Trophy } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { GameShell } from '../../common/GameShell'

const PADS = [
  { id: 0, label: 'Green', color: '#84CC16', glow: '#BEF264', freq: 329.63 },
  { id: 1, label: 'Red', color: '#F43F5E', glow: '#FDA4AF', freq: 261.63 },
  { id: 2, label: 'Yellow', color: '#FACC15', glow: '#FEF08A', freq: 392.0 },
  { id: 3, label: 'Blue', color: '#38BDF8', glow: '#BAE6FD', freq: 440.0 },
]

function playPadTone(freq: number, enabled: boolean) {
  if (!enabled) return
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new AudioCtx()
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.value = freq
    g.gain.setValueAtTime(0.001, ctx.currentTime)
    g.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 0.02)
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.28)
    osc.connect(g)
    g.connect(ctx.destination)
    osc.start()
    osc.stop(ctx.currentTime + 0.3)
    setTimeout(() => ctx.close().catch(() => {}), 360)
  } catch {
    // ignore
  }
}

export function SimonSaysGame() {
  const { state, sfx, recordResult } = usePlayroom()
  const [sequence, setSequence] = useState<number[]>([])
  const [playerIdx, setPlayerIdx] = useState(0)
  const [activePad, setActivePad] = useState<number | null>(null)
  const [phase, setPhase] = useState<'idle' | 'showing' | 'input' | 'over'>('idle')
  const [paused, setPaused] = useState(false)
  const timerIds = useRef<number[]>([])

  const clearTimers = () => {
    timerIds.current.forEach((id) => window.clearTimeout(id))
    timerIds.current = []
  }

  useEffect(() => () => clearTimers(), [])

  const playSequence = useCallback(
    (seq: number[]) => {
      clearTimers()
      setPhase('showing')
      const speed = Math.max(280, 560 - seq.length * 22)
      seq.forEach((padId, step) => {
        const t1 = window.setTimeout(() => {
          setActivePad(padId)
          playPadTone(PADS[padId].freq, state.soundEnabled)
          const t2 = window.setTimeout(() => setActivePad(null), speed * 0.62)
          timerIds.current.push(t2)
        }, 420 + step * speed)
        timerIds.current.push(t1)
      })
      const done = window.setTimeout(() => {
        setPlayerIdx(0)
        setPhase('input')
      }, 450 + seq.length * speed)
      timerIds.current.push(done)
    },
    [state.soundEnabled]
  )

  const startNew = () => {
    const first = [Math.floor(Math.random() * 4)]
    setSequence(first)
    setPlayerIdx(0)
    setPaused(false)
    playSequence(first)
  }

  const pressPad = (id: number) => {
    if (paused || phase !== 'input') return
    setActivePad(id)
    playPadTone(PADS[id].freq, state.soundEnabled)
    setTimeout(() => setActivePad(null), 180)

    if (sequence[playerIdx] !== id) {
      setPhase('over')
      sfx('lose')
      recordResult({ gameId: 'simon', won: sequence.length >= 4, score: (sequence.length - 1) * 100 })
      return
    }

    if (playerIdx + 1 === sequence.length) {
      const nextSeq = [...sequence, Math.floor(Math.random() * 4)]
      setSequence(nextSeq)
      setPhase('showing')
      const t = window.setTimeout(() => playSequence(nextSeq), 620)
      timerIds.current.push(t)
    } else {
      setPlayerIdx((i) => i + 1)
    }
  }

  const round = Math.max(0, sequence.length)
  const score = Math.max(0, (round - (phase === 'over' ? 1 : 1)) * 100)

  return (
    <GameShell
      gameId="simon"
      subtitle="Watch & listen to the pattern, then repeat it back!"
      score={Math.max(0, score)}
      paused={paused}
      disablePause={phase === 'idle' || phase === 'over'}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={startNew}
    >
      <div className="pv-card rounded-2xl p-6 sm:p-10 flex flex-col items-center gap-6">
        <div className="text-sm font-bold text-white font-mono">
          {phase === 'idle'
            ? 'READY TO TEST YOUR MEMORY?'
            : phase === 'showing'
            ? `ROUND ${round} · WATCH THE PATTERN`
            : phase === 'input'
            ? `ROUND ${round} · YOUR TURN (${playerIdx}/${sequence.length})`
            : `GAME OVER · REACHED ROUND ${round}`}
        </div>

        <div className="grid grid-cols-2 gap-4 bg-[#090D16] p-5 rounded-3xl border-2 border-[#25304D]">
          {PADS.map((pad) => {
            const lit = activePad === pad.id
            return (
              <button
                key={pad.id}
                onClick={() => pressPad(pad.id)}
                disabled={phase !== 'input'}
                aria-label={pad.label}
                style={{
                  backgroundColor: lit ? pad.glow : pad.color,
                  boxShadow: lit ? `0 0 38px ${pad.color}` : 'none',
                  opacity: lit ? 1 : 0.72,
                }}
                className={`w-28 h-28 sm:w-36 sm:h-36 rounded-2xl transition-all duration-100 cursor-pointer border-2 border-white/15 ${
                  lit ? 'scale-105' : 'hover:opacity-90'
                }`}
              />
            )
          })}
        </div>

        {(phase === 'idle' || phase === 'over') && (
          <button
            onClick={startNew}
            className="px-7 py-3 rounded-xl bg-gradient-to-r from-[#84CC16] to-[#38BDF8] text-[#090D16] font-extrabold text-sm cursor-pointer flex items-center gap-2"
          >
            {phase === 'over' ? <Trophy className="w-4 h-4" /> : <Play className="w-4 h-4 fill-current" />}
            {phase === 'over' ? 'Play Again' : 'Start Simon Says'}
          </button>
        )}
      </div>
    </GameShell>
  )
}
