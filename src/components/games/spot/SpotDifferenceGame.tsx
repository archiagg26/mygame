import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, CheckCircle2, Eye, HelpCircle, Sparkles, Trophy } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { SPOT_SCENES } from '../../../data/spotScenes'
import { burstPastelConfetti, celebrateGrandWin } from '../../../utils/confetti'
import { GameShell } from '../../common/GameShell'
import { SceneRenderer } from './SceneRenderer'

export function SpotDifferenceGame() {
  const { sfx, recordResult } = usePlayroom()

  const [levelIdx, setLevelIdx] = useState(0)
  const scene = SPOT_SCENES[levelIdx]

  const [foundIds, setFoundIds] = useState<string[]>([])
  const [hintId, setHintId] = useState<string | null>(null)
  const [hintsUsed, setHintsUsed] = useState(0)
  const [wrongMarks, setWrongMarks] = useState<{ id: number; x: number; y: number }[]>([])
  const [timeLeft, setTimeLeft] = useState(scene.timeLimit)
  const [score, setScore] = useState(0)
  const [paused, setPaused] = useState(false)
  const [status, setStatus] = useState<'playing' | 'won' | 'timeout'>('playing')

  const startLevel = useCallback((idx: number) => {
    const safeIdx = idx % SPOT_SCENES.length
    setLevelIdx(safeIdx)
    setFoundIds([])
    setHintId(null)
    setHintsUsed(0)
    setWrongMarks([])
    setTimeLeft(SPOT_SCENES[safeIdx].timeLimit)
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
          recordResult({
            gameId: 'spot',
            won: false,
            score,
            meta: { hintsUsed },
          })
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(id)
  }, [status, paused, sfx, recordResult, score, hintsUsed])

  const handleClick = (x: number, y: number) => {
    if (status !== 'playing' || paused) return

    const hit = scene.differences.find(
      (d) => !foundIds.includes(d.id) && Math.hypot(d.cx - x, d.cy - y) <= d.r + 10
    )

    if (hit) {
      const nextFound = [...foundIds, hit.id]
      setFoundIds(nextFound)
      if (hintId === hit.id) setHintId(null)
      const gained = 150
      const nextScore = score + gained
      setScore(nextScore)
      sfx('correct')
      burstPastelConfetti()

      if (nextFound.length === scene.differences.length) {
        const finalScore = nextScore + timeLeft * 4 - hintsUsed * 50
        setScore(Math.max(200, finalScore))
        setStatus('won')
        celebrateGrandWin()
        sfx('win')
        recordResult({
          gameId: 'spot',
          won: true,
          score: Math.max(200, finalScore),
          timeSeconds: scene.timeLimit - timeLeft,
          meta: { hintsUsed },
        })
      }
    } else {
      // Gentle miss feedback
      sfx('mismatch')
      setTimeLeft((t) => Math.max(0, t - 3))
      const id = Date.now() + Math.random()
      setWrongMarks((prev) => [...prev, { id, x, y }])
      setTimeout(() => {
        setWrongMarks((prev) => prev.filter((m) => m.id !== id))
      }, 650)
    }
  }

  const triggerHint = () => {
    if (status !== 'playing' || paused) return
    const nextTarget = scene.differences.find((d) => !foundIds.includes(d.id))
    if (!nextTarget) return
    setHintId(nextTarget.id)
    setHintsUsed((h) => h + 1)
    sfx('hint')
  }

  const activeHintDef = hintId ? scene.differences.find((d) => d.id === hintId) : null

  return (
    <GameShell
      gameId="spot"
      subtitle={`${scene.title} — ${scene.subtitle}`}
      score={score}
      elapsedSeconds={timeLeft}
      timerLabel="Left"
      paused={paused}
      disablePause={status !== 'playing'}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={() => startLevel(levelIdx)}
      headerExtra={
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {SPOT_SCENES.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => {
                  sfx('pop')
                  startLevel(idx)
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                  levelIdx === idx
                    ? 'bg-[#2E8C6B] border-[#2E8C6B] text-white shadow-sm'
                    : 'bg-white/85 border-[#BCE7D5] text-[#2B7A60] hover:bg-white'
                }`}
              >
                {idx + 1}. {s.title.split(' ').slice(-1)[0]}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <span className="px-3.5 py-1.5 rounded-full bg-white/90 border border-white text-xs font-bold text-[#2B7A60] flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" /> {foundIds.length} / 5 Found
            </span>
            <button
              onClick={triggerHint}
              disabled={status !== 'playing'}
              className="px-3.5 py-1.5 rounded-full bg-[#FFF3C4] hover:bg-[#FFE899] border border-[#F0D57C] text-[#8E6514] text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <HelpCircle className="w-3.5 h-3.5" /> Hint
            </button>
          </div>
        </div>
      }
    >
      <div className="rounded-[2.25rem] bg-gradient-to-br from-[#E7F8F1] via-[#EEF7FF] to-[#FFF6E8] border border-[#BCE7D5] shadow-cozy p-4 sm:p-7 space-y-5">
        {activeHintDef && status === 'playing' && (
          <div className="rounded-2xl bg-[#FFF6D6] border border-[#F2D98A] px-4 py-2.5 text-xs sm:text-sm text-[#7A5714] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#D49D2A] shrink-0" />
            <span>
              <strong>Hint:</strong> {activeHintDef.hint}
            </span>
          </div>
        )}

        {/* Side-by-side scenes */}
        <div className="grid md:grid-cols-2 gap-4 sm:gap-5">
          <div className="rounded-3xl bg-white p-2.5 border-2 border-[#BFE6D6] shadow-cozy overflow-hidden">
            <div className="px-3 pb-2 pt-1 flex items-center justify-between text-xs font-bold text-[#317A62]">
              <span>Original Scene</span>
              <span className="text-[10px] uppercase tracking-wider opacity-75">Tap differences on either side</span>
            </div>
            <div className="rounded-2xl overflow-hidden border border-[#E5F2EC]">
              <SceneRenderer
                scene={scene}
                variant="original"
                foundIds={foundIds}
                hintId={hintId}
                wrongMarks={wrongMarks}
                onSceneClick={handleClick}
              />
            </div>
          </div>

          <div className="rounded-3xl bg-white p-2.5 border-2 border-[#F5C5D7] shadow-cozy overflow-hidden">
            <div className="px-3 pb-2 pt-1 flex items-center justify-between text-xs font-bold text-[#AD4470]">
              <span>Spot the 5 Differences</span>
              <span className="text-[10px] uppercase tracking-wider opacity-75">Level {levelIdx + 1} / {SPOT_SCENES.length}</span>
            </div>
            <div className="rounded-2xl overflow-hidden border border-[#F7E5EC]">
              <SceneRenderer
                scene={scene}
                variant="altered"
                foundIds={foundIds}
                hintId={hintId}
                wrongMarks={wrongMarks}
                onSceneClick={handleClick}
              />
            </div>
          </div>
        </div>

        {/* Checklist chips */}
        <div className="flex flex-wrap justify-center gap-2">
          {scene.differences.map((d, i) => {
            const found = foundIds.includes(d.id)
            return (
              <span
                key={d.id}
                className={`px-3 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-all ${
                  found
                    ? 'bg-[#DDF5EC] border-[#9ADBC2] text-[#236B53]'
                    : 'bg-white/80 border-[#E2EDE8] text-[#83968F]'
                }`}
              >
                {found ? <CheckCircle2 className="w-3.5 h-3.5" /> : <span className="w-2 h-2 rounded-full bg-[#C7D6D0]" />}
                {found ? d.label : `Difference #${i + 1}`}
              </span>
            )
          })}
        </div>

        {status !== 'playing' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto rounded-3xl bg-white border-2 border-[#B3E4CF] shadow-cozy-lg p-6 text-center space-y-3"
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFF3C4] text-[#9A6D12] flex items-center justify-center">
              {status === 'won' ? <Trophy className="w-6 h-6" /> : <Eye className="w-6 h-6" />}
            </div>
            <h3 className="font-display font-bold text-2xl text-[#352B3B]">
              {status === 'won' ? 'Eagle-Eyed Victory!' : 'Time’s Up!'}
            </h3>
            <p className="text-sm text-[#6B5F74]">
              {status === 'won'
                ? `You spotted all 5 differences in ${scene.title}! Score: ${score}`
                : `You caught ${foundIds.length} of 5 differences. Give it another look!`}
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-1">
              <button
                onClick={() => startLevel(levelIdx)}
                className="px-5 py-2.5 rounded-full bg-[#F1F7F4] hover:bg-[#E1F0E9] text-[#2D7A60] text-xs font-bold cursor-pointer"
              >
                Replay Scene
              </button>
              {status === 'won' && (
                <button
                  onClick={() => startLevel(levelIdx + 1)}
                  className="px-6 py-2.5 rounded-full bg-[#2E8C6B] hover:bg-[#237558] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5"
                >
                  {levelIdx + 1 < SPOT_SCENES.length ? 'Next Scene' : 'Play Scene 1'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </motion.div>
        )}
      </div>
    </GameShell>
  )
}
