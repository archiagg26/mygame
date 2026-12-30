import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  AlertCircle,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Clock,
  Coffee,
  CupSoda,
  FileText,
  Flame,
  FlaskConical,
  Flower2,
  Footprints,
  Gavel,
  Gem,
  HelpCircle,
  Link2,
  Map as MapIcon,
  MessageCircle,
  Phone,
  Receipt,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import {
  CASE_META,
  CONTRADICTIONS,
  HINTS_POOL,
  MANSION_ROOMS,
  MOTIVE_OPTIONS,
  ROOM_CLUES,
  SUSPECTS,
  TIMELINE_SLOTS,
  type RoomClue,
  type RoomId,
  type SuspectId,
} from '../../../data/mysteryData'
import { celebrateGrandWin, burstPastelConfetti } from '../../../utils/confetti'
import { GameShell } from '../../common/GameShell'
import { MansionMap } from './MansionMap'
import { SuspectPortrait } from './SuspectPortrait'

type DetectiveTab = 'mansion' | 'suspects' | 'timeline' | 'board' | 'accuse'
type GamePhase = 'intro' | 'playing' | 'ending'

interface EndingState {
  code: 'master' | 'partial_motive' | 'partial_evidence' | 'wrong'
  title: string
  subtitle: string
  narrative: string
  finalScore: number
  won: boolean
}

const CLUE_ICONS: Record<string, typeof FileText> = {
  Coffee,
  FileText,
  Gem,
  Flame,
  BookOpen,
  Sparkles,
  FlaskConical,
  Phone,
  Footprints,
  CupSoda,
  Flower2,
  Receipt,
}

export function DetectiveGame() {
  const { sfx, recordResult } = usePlayroom()

  const [phase, setPhase] = useState<GamePhase>('intro')
  const [useTimer, setUseTimer] = useState(true)
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)
  const [tab, setTab] = useState<DetectiveTab>('mansion')

  const [selectedRoom, setSelectedRoom] = useState<RoomId | null>('study')
  const [foundClueIds, setFoundClueIds] = useState<string[]>([])
  const [inspectClue, setInspectClue] = useState<RoomClue | null>(null)

  const [activeSuspect, setActiveSuspect] = useState<SuspectId>('julian')
  const [askedIds, setAskedIds] = useState<string[]>([])

  // Evidence Board contradiction linking
  const [boardSelection, setBoardSelection] = useState<string[]>([])
  const [solvedContradictions, setSolvedContradictions] = useState<string[]>([])
  const [boardFeedback, setBoardFeedback] = useState<{ type: 'ok' | 'miss'; text: string } | null>(null)

  // Hints & scoring
  const [hintsUsed, setHintsUsed] = useState(0)
  const [activeHint, setActiveHint] = useState<string | null>(null)
  const [score, setScore] = useState(0)

  // Accusation state
  const [accuseSuspect, setAccuseSuspect] = useState<SuspectId | null>(null)
  const [accuseMotive, setAccuseMotive] = useState<string | null>(null)
  const [accuseClues, setAccuseClues] = useState<string[]>([])
  const [ending, setEnding] = useState<EndingState | null>(null)

  useEffect(() => {
    if (phase !== 'playing' || paused || !useTimer) return
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(id)
  }, [phase, paused, useTimer])

  const restartCase = () => {
    setPhase('intro')
    setElapsed(0)
    setPaused(false)
    setTab('mansion')
    setSelectedRoom('study')
    setFoundClueIds([])
    setInspectClue(null)
    setActiveSuspect('julian')
    setAskedIds([])
    setBoardSelection([])
    setSolvedContradictions([])
    setBoardFeedback(null)
    setHintsUsed(0)
    setActiveHint(null)
    setScore(0)
    setAccuseSuspect(null)
    setAccuseMotive(null)
    setAccuseClues([])
    setEnding(null)
  }

  const collectClue = (clue: RoomClue) => {
    if (!foundClueIds.includes(clue.id)) {
      setFoundClueIds((prev) => [...prev, clue.id])
      setScore((s) => s + (clue.isKeyProof ? 150 : 90))
      sfx('clue')
    } else {
      sfx('click')
    }
    setInspectClue(clue)
  }

  const askQuestion = (qId: string) => {
    if (!askedIds.includes(qId)) {
      setAskedIds((prev) => [...prev, qId])
      setScore((s) => s + 60)
      sfx('pop')
    } else {
      sfx('click')
    }
  }

  const handleHint = () => {
    const idx = hintsUsed % HINTS_POOL.length
    setActiveHint(HINTS_POOL[idx])
    setHintsUsed((h) => h + 1)
    setScore((s) => Math.max(0, s - 30))
    sfx('hint')
  }

  const toggleBoardClue = (clueId: string) => {
    setBoardFeedback(null)
    if (boardSelection.includes(clueId)) {
      setBoardSelection((prev) => prev.filter((id) => id !== clueId))
      return
    }
    const next = [...boardSelection, clueId]
    if (next.length < 2) {
      sfx('click')
      setBoardSelection(next)
      return
    }
    const [a, b] = next
    const match = CONTRADICTIONS.find(
      (con) =>
        (con.clueA === a && con.clueB === b) ||
        (con.clueA === b && con.clueB === a)
    )
    if (match) {
      if (!solvedContradictions.includes(match.id)) {
        setSolvedContradictions((prev) => [...prev, match.id])
        setScore((s) => s + 220)
        burstPastelConfetti()
      }
      sfx('correct')
      setBoardFeedback({ type: 'ok', text: `Contradiction Found: ${match.title}!` })
    } else {
      sfx('mismatch')
      setBoardFeedback({
        type: 'miss',
        text: 'These two clues don’t directly contradict each other yet. Try pairing a physical clue with a suspect’s claim or source.',
      })
    }
    setBoardSelection([])
  }

  const toggleAccuseClue = (clueId: string) => {
    sfx('click')
    if (accuseClues.includes(clueId)) {
      setAccuseClues((prev) => prev.filter((id) => id !== clueId))
    } else if (accuseClues.length < 3) {
      setAccuseClues((prev) => [...prev, clueId])
    }
  }

  const submitAccusation = () => {
    if (!accuseSuspect || !accuseMotive || accuseClues.length === 0) return

    const rightKiller = accuseSuspect === CASE_META.killerId
    const rightMotive = accuseMotive === CASE_META.trueMotiveId
    const matchedProofs = accuseClues.filter((id) =>
      CASE_META.decisiveClueIds.includes(id)
    ).length
    const timeBonus = useTimer ? Math.max(0, 300 - Math.floor(elapsed / 2)) : 120

    let result: EndingState

    if (rightKiller && rightMotive && matchedProofs >= 2) {
      const total = Math.max(600, score + 650 + timeBonus - hintsUsed * 40)
      result = {
        code: 'master',
        title: 'Case Closed: Master Sleuth!',
        subtitle: 'Airtight deduction — Julian Mercer confesses immediately.',
        narrative:
          'Confronted with the embezzlement ledger, his torn brass cufflink, and the monkshood-stained teacup, Julian’s poised smile crumbles. He admits slipping through the misted conservatory to poison Evelyn’s evening chamomile before she could call her publisher’s forensic accountant at dawn.',
        finalScore: total,
        won: true,
      }
      celebrateGrandWin()
      sfx('win')
    } else if (rightKiller && !rightMotive) {
      const total = Math.max(250, score + 220)
      result = {
        code: 'partial_motive',
        title: 'Right Culprit, Shaky Motive',
        subtitle: 'Julian is detained, though the prosecutor needs the real financial trigger.',
        narrative:
          'You rightly cornered Julian Mercer, whose alibi fell apart under scrutiny—but he insists your motive makes no sense. Check the forced drawer in the Study next time to uncover the $480,000 royalty embezzlement ledger!',
        finalScore: total,
        won: true,
      }
      burstPastelConfetti()
      sfx('correct')
    } else if (rightKiller && matchedProofs < 2) {
      const total = Math.max(220, score + 180)
      result = {
        code: 'partial_evidence',
        title: 'Suspicion Proven, Proof Incomplete',
        subtitle: 'You named Julian correctly, yet stronger physical evidence was needed.',
        narrative:
          'Julian’s nerves betrayed him—you nailed both culprit and motive! Still, pairing the Embezzlement Ledger, Brass Cufflink, and Purple-Stained Teacup locks the courtroom case airtight.',
        finalScore: total,
        won: true,
      }
      burstPastelConfetti()
      sfx('correct')
    } else {
      const accused = SUSPECTS.find((s) => s.id === accuseSuspect)
      result = {
        code: 'wrong',
        title: 'Cold Case: Wrong Accusation',
        subtitle: `${accused?.name ?? 'Your suspect'} had a secret—but not murder.`,
        narrative: `Inspector Brooks checks your theory and shakes his head gently. ${accused?.name} admits to their hidden embarrassment, yet their alibi holds! While the parlor erupts in debate, the real killer slips away into the London fog. Reopen the case to inspect the Study, Kitchen, and Garden trail.`,
        finalScore: Math.max(50, score),
        won: false,
      }
      sfx('lose')
    }

    setEnding(result)
    setScore(result.finalScore)
    setPhase('ending')
    recordResult({
      gameId: 'detective',
      won: result.won,
      score: result.finalScore,
      timeSeconds: useTimer ? elapsed : undefined,
      meta: { detectiveEnding: result.code, hintsUsed },
    })
  }

  const roomObj = MANSION_ROOMS.find((r) => r.id === selectedRoom) ?? MANSION_ROOMS[0]
  const roomClues = ROOM_CLUES.filter((c) => c.roomId === roomObj.id)
  const suspectObj = SUSPECTS.find((s) => s.id === activeSuspect) ?? SUSPECTS[0]
  const foundClues = ROOM_CLUES.filter((c) => foundClueIds.includes(c.id))

  return (
    <GameShell
      gameId="detective"
      subtitle="Hartwell Manor · Case File #042"
      score={score}
      elapsedSeconds={phase !== 'intro' && useTimer ? elapsed : undefined}
      paused={paused}
      disablePause={phase !== 'playing'}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={restartCase}
      headerExtra={
        phase === 'playing' && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: 'mansion', label: 'Mansion', icon: MapIcon },
                  { id: 'suspects', label: 'Suspects', icon: Users },
                  { id: 'timeline', label: 'Timelines', icon: Clock },
                  {
                    id: 'board',
                    label: `Board (${solvedContradictions.length}/${CONTRADICTIONS.length})`,
                    icon: Link2,
                  },
                  { id: 'accuse', label: 'Accuse', icon: Gavel },
                ] as const
              ).map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => {
                    sfx('click')
                    setTab(id)
                  }}
                  className={`px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                    tab === id
                      ? id === 'accuse'
                        ? 'bg-[#D95B87] text-white shadow-sm'
                        : 'bg-[#6E54A8] text-white shadow-sm'
                      : 'bg-white/85 hover:bg-white text-[#5D4C6E]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {label}
                </button>
              ))}
            </div>

            <button
              onClick={handleHint}
              className="px-3.5 py-2 rounded-full bg-[#FFF5CF] hover:bg-[#FFEA9E] border border-[#F0D57C] text-[#8A6112] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              Hint ({hintsUsed})
            </button>
          </div>
        )
      }
    >
      {/* Active Hint Banner */}
      <AnimatePresence>
        {activeHint && phase === 'playing' && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mb-4 rounded-2xl bg-[#FFF7D9] border border-[#F2D98A] px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm text-[#7A5714]"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0 text-[#D49D2A]" />
              <span><strong>Detective’s Note:</strong> {activeHint}</span>
            </div>
            <button onClick={() => setActiveHint(null)} className="p-1 hover:bg-black/5 rounded-full cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* INTRO PHASE */}
      {phase === 'intro' && (
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-[2.25rem] bg-[#FFFDFB] border border-[#DFCCF8] shadow-cozy-lg overflow-hidden"
        >
          <div className="bg-gradient-to-br from-[#3C2D57] via-[#543E78] to-[#74508C] text-white p-7 sm:p-12 relative overflow-hidden">
            <div className="pointer-events-none absolute -top-16 -right-12 w-64 h-64 rounded-full bg-[#F9B8D0]/25 blur-3xl" />
            <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center gap-7">
              <div className="border-4 border-white/25 rounded-[1.75rem] shadow-lg overflow-hidden">
                <SuspectPortrait id="evelyn" size={116} />
              </div>
              <div className="space-y-3 flex-1">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 text-[#FFE5EE] text-xs font-bold">
                  <Sparkles className="w-3.5 h-3.5" /> Rainy Autumn Evening · 10:15 PM
                </div>
                <h2 className="font-display font-bold text-3xl sm:text-4xl leading-tight">
                  The Murder of Evelyn Hart
                </h2>
                <p className="text-sm sm:text-base text-[#EAE0FA] leading-relaxed max-w-2xl">
                  Beloved mystery novelist <strong>Evelyn Hart</strong> has been found dead beside a half-finished cup of chamomile tea inside her private Study at Hartwell Manor. Estimated time of death: <strong>9:25 – 9:35 PM</strong>. Four guests were inside the house. Every single one is hiding a secret—but only one crossed the line into murder.
                </p>
              </div>
            </div>
          </div>

          <div className="p-6 sm:p-10 space-y-6">
            <div>
              <h3 className="font-display font-bold text-xl text-[#352B3B] mb-3">
                Meet Tonight’s Four Suspects
              </h3>
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {SUSPECTS.map((s) => (
                  <div
                    key={s.id}
                    style={{ backgroundColor: s.bgColor }}
                    className="rounded-3xl p-4 border border-white shadow-sm flex flex-col items-center text-center"
                  >
                    <SuspectPortrait id={s.id} size={74} />
                    <div className="font-display font-bold text-base text-[#352B3B] mt-3">{s.name}</div>
                    <div className="text-[11px] font-bold" style={{ color: s.accentColor }}>
                      {s.role}
                    </div>
                    <p className="text-xs text-[#695975] mt-1.5 leading-snug">{s.personality}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 border-t border-[#F0E2F2]">
              <label className="flex items-center gap-2.5 text-sm font-semibold text-[#5E4D6E] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={useTimer}
                  onChange={(e) => setUseTimer(e.target.checked)}
                  className="w-4 h-4 accent-[#6E54A8] rounded"
                />
                Enable optional investigation timer (bonus points for speed)
              </label>

              <button
                onClick={() => {
                  sfx('clue')
                  setPhase('playing')
                }}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-gradient-to-r from-[#6E54A8] to-[#C25382] hover:opacity-95 text-white font-bold text-sm shadow-cozy transition-all hover:-translate-y-0.5 active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4" /> Begin Investigation
              </button>
            </div>
          </div>
        </motion.div>
      )}

      {/* PLAYING PHASE */}
      {phase === 'playing' && (
        <div className="space-y-5">
          {/* TAB 1: MANSION EXPLORATION */}
          {tab === 'mansion' && (
            <div className="space-y-5">
              <MansionMap
                selectedRoom={selectedRoom}
                foundClueIds={foundClueIds}
                onSelectRoom={(id) => {
                  sfx('pop')
                  setSelectedRoom(id)
                }}
              />

              {/* Active Room Scene */}
              <div
                style={{ backgroundColor: roomObj.color, borderColor: roomObj.borderColor }}
                className="rounded-[2rem] border-2 shadow-cozy p-5 sm:p-7"
              >
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="text-[11px] font-extrabold uppercase tracking-widest text-[#7B6694]">
                      Currently Inspecting · {roomObj.subtitle}
                    </div>
                    <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#352B3B]">
                      {roomObj.name}
                    </h3>
                    <p className="text-sm text-[#665674] mt-1">{roomObj.atmosphere}</p>
                  </div>
                </div>

                {/* Interactive hotspot board */}
                <div className="relative rounded-3xl bg-[#FFFDFB]/90 border border-white min-h-[240px] sm:min-h-[260px] p-5 overflow-hidden paper-dots flex flex-col justify-between">
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5 relative z-10">
                    {roomClues.map((clue) => {
                      const found = foundClueIds.includes(clue.id)
                      const Icon = CLUE_ICONS[clue.icon] ?? FileText
                      return (
                        <button
                          key={clue.id}
                          onClick={() => collectClue(clue)}
                          className={`text-left rounded-3xl p-4 border-2 transition-all hover:-translate-y-1 cursor-pointer relative ${
                            found
                              ? 'bg-[#E9F9F2] border-[#9CDCC2] shadow-sm'
                              : 'bg-white border-[#EBD5EE] hover:border-[#C298EE] shadow-cozy'
                          }`}
                        >
                          {!found && (
                            <span className="absolute -top-2 -right-2 px-2.5 py-0.5 rounded-full bg-[#FF8FB8] text-white text-[10px] font-extrabold shadow-sm animate-bounce">
                              New!
                            </span>
                          )}
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                                found
                                  ? 'bg-[#CFF1E2] text-[#26735A]'
                                  : 'bg-[#F2E9FF] text-[#6A4F9E]'
                              }`}
                            >
                              <Icon className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="text-[10px] font-bold uppercase tracking-wider text-[#8C7B99]">
                                {found ? 'Collected ✓' : 'Inspect Clue'}
                              </div>
                              <div className="font-display font-bold text-base text-[#352B3B]">
                                {found ? clue.title : `Suspicious ${clue.shortLabel}`}
                              </div>
                            </div>
                          </div>
                          {found && (
                            <p className="text-xs text-[#546B62] mt-2.5 leading-relaxed">
                              {clue.description}
                            </p>
                          )}
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: SUSPECTS & INTERROGATION */}
          {tab === 'suspects' && (
            <div className="grid lg:grid-cols-12 gap-5">
              <div className="lg:col-span-4 space-y-3">
                {SUSPECTS.map((s) => {
                  const active = activeSuspect === s.id
                  return (
                    <button
                      key={s.id}
                      onClick={() => {
                        sfx('click')
                        setActiveSuspect(s.id)
                      }}
                      className={`w-full text-left rounded-3xl p-3.5 border-2 flex items-center gap-3.5 transition-all cursor-pointer ${
                        active
                          ? 'bg-white border-[#7B63B8] shadow-cozy'
                          : 'bg-[#FFFDFB]/80 border-[#EFE2EE] hover:border-[#D4BEF6]'
                      }`}
                    >
                      <SuspectPortrait id={s.id} size={58} />
                      <div className="min-w-0">
                        <div className="font-display font-bold text-base text-[#352B3B] truncate">
                          {s.name}
                        </div>
                        <div className="text-xs font-semibold" style={{ color: s.accentColor }}>
                          {s.role}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>

              <div className="lg:col-span-8 rounded-[2rem] bg-[#FFFDFB] border border-[#E7D8F4] shadow-cozy p-6 sm:p-7 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-4 border-b border-[#F2E9F5]">
                  <SuspectPortrait id={suspectObj.id} size={86} />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-display font-bold text-2xl text-[#352B3B]">
                        {suspectObj.name}
                      </h3>
                      <span
                        className="px-2.5 py-0.5 rounded-full text-xs font-bold"
                        style={{ backgroundColor: suspectObj.bgColor, color: suspectObj.accentColor }}
                      >
                        {suspectObj.role} · Age {suspectObj.age}
                      </span>
                    </div>
                    <p className="text-xs text-[#6E5F7B] mt-1.5 leading-relaxed">
                      {suspectObj.backstory}
                    </p>
                    <p className="text-xs font-semibold text-[#5C4585] mt-2">
                      Alibi: {suspectObj.alibiSummary}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-xs font-extrabold uppercase tracking-widest text-[#8B76A8] flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5" /> Interrogation Questions
                  </div>
                  {suspectObj.interrogation.map((q) => {
                    const locked = Boolean(q.requiresClueId && !foundClueIds.includes(q.requiresClueId))
                    const asked = askedIds.includes(q.id)
                    const requiredClue = q.requiresClueId
                      ? ROOM_CLUES.find((c) => c.id === q.requiresClueId)
                      : null
                    return (
                      <div
                        key={q.id}
                        className={`rounded-3xl border p-4 transition-all ${
                          locked
                            ? 'bg-[#F8F4F8] border-dashed border-[#DFD2E1]'
                            : asked
                            ? 'bg-[#F7F3FF] border-[#D8C7F6]'
                            : 'bg-white border-[#EFE1EE]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="font-semibold text-sm text-[#352B3B]">
                            {locked
                              ? `Locked Question — Find “${requiredClue?.shortLabel ?? 'clue'}” in the mansion`
                              : q.question}
                          </div>
                          {!locked && (
                            <button
                              onClick={() => askQuestion(q.id)}
                              className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer shrink-0 ${
                                asked
                                  ? 'bg-[#E3D8F9] text-[#5B448D]'
                                  : 'bg-[#6E54A8] text-white hover:bg-[#5E4596]'
                              }`}
                            >
                              {asked ? 'Asked ✓' : 'Ask'}
                            </button>
                          )}
                        </div>
                        {asked && !locked && (
                          <div className="mt-3 pt-3 border-t border-[#E6DBF9] space-y-2">
                            <p className="text-sm text-[#4F4161] italic">“{q.answer}”</p>
                            {q.revealsSuspicion && (
                              <div className="text-xs font-semibold text-[#B34775] bg-[#FFEBF2] px-3 py-1.5 rounded-xl inline-block">
                                Note: {q.revealsSuspicion}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: TIMELINE COMPARISON */}
          {tab === 'timeline' && (
            <div className="rounded-[2rem] bg-[#FFFDFB] border border-[#E7D8F4] shadow-cozy p-5 sm:p-7 overflow-hidden">
              <div className="mb-5">
                <h3 className="font-display font-bold text-2xl text-[#352B3B]">
                  Alibi & Timeline Matrix
                </h3>
                <p className="text-xs text-[#796985] mt-1">
                  Compare where every guest claims to have been around Evelyn’s death (<strong>9:25 – 9:35 PM</strong>).
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] border-separate border-spacing-2">
                  <thead>
                    <tr>
                      <th className="text-left text-xs font-extrabold uppercase tracking-wider text-[#8C7B99] p-2">
                        Suspect
                      </th>
                      {TIMELINE_SLOTS.map((slot) => {
                        const deathWindow = slot === '9:30 PM'
                        return (
                          <th
                            key={slot}
                            className={`text-xs font-bold p-2.5 rounded-2xl ${
                              deathWindow
                                ? 'bg-[#FFE5EF] text-[#B34775] border border-[#F5BDD3]'
                                : 'bg-[#F5F0FA] text-[#5B4B75]'
                            }`}
                          >
                            {slot}
                            {deathWindow && <div className="text-[9px] uppercase mt-0.5">Time of Death</div>}
                          </th>
                        )
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    {SUSPECTS.map((s) => (
                      <tr key={s.id}>
                        <td className="p-2">
                          <div className="flex items-center gap-2.5">
                            <SuspectPortrait id={s.id} size={42} />
                            <div>
                              <div className="font-display font-bold text-sm text-[#352B3B] whitespace-nowrap">
                                {s.name}
                              </div>
                              <div className="text-[10px] font-semibold" style={{ color: s.accentColor }}>
                                {s.role}
                              </div>
                            </div>
                          </div>
                        </td>
                        {TIMELINE_SLOTS.map((slot) => {
                          const cell = s.timeline[slot]
                          return (
                            <td
                              key={slot}
                              className={`align-top p-2.5 rounded-2xl text-[11px] leading-snug border ${
                                cell.verified
                                  ? 'bg-[#E9F9F2] border-[#B2E5D0] text-[#285E4B]'
                                  : slot === '9:30 PM'
                                  ? 'bg-[#FFF5F9] border-[#F6D3E1] text-[#5C3F52]'
                                  : 'bg-[#FAF7FB] border-[#EFE7F2] text-[#5B4E68]'
                              }`}
                            >
                              <div>{cell.claim}</div>
                              {cell.note && (
                                <div className="mt-1.5 text-[10px] font-bold text-[#9A5278]">
                                  • {cell.note}
                                </div>
                              )}
                            </td>
                          )
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: INTERACTIVE EVIDENCE BOARD */}
          {tab === 'board' && (
            <div className="rounded-[2rem] bg-[#FBF4EB] border-2 border-[#E7D4BC] shadow-cozy p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display font-bold text-2xl text-[#352B3B] flex items-center gap-2">
                    <Link2 className="w-5 h-5 text-[#C25382]" /> Corkboard Contradictions
                  </h3>
                  <p className="text-xs text-[#78655A] mt-0.5">
                    Select <strong>two collected clues</strong> to pin a red thread and expose a contradiction!
                  </p>
                </div>
                <span className="px-3.5 py-1.5 rounded-full bg-white border border-[#E5CEB8] text-xs font-bold text-[#8A5A3C]">
                  {solvedContradictions.length} / {CONTRADICTIONS.length} Linked
                </span>
              </div>

              {boardFeedback && (
                <div
                  className={`rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold flex items-center gap-2 ${
                    boardFeedback.type === 'ok'
                      ? 'bg-[#DDF5EC] text-[#246E55] border border-[#ADE2CD]'
                      : 'bg-[#FFEAF0] text-[#A84068] border border-[#F5C0D2]'
                  }`}
                >
                  {boardFeedback.type === 'ok' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  {boardFeedback.text}
                </div>
              )}

              {foundClues.length < 2 ? (
                <div className="rounded-3xl bg-white/85 border border-dashed border-[#DFC7AC] p-10 text-center">
                  <p className="font-display font-bold text-lg text-[#5C493F]">
                    Gather at least 2 clues from the mansion first!
                  </p>
                  <button
                    onClick={() => setTab('mansion')}
                    className="mt-4 px-5 py-2 rounded-full bg-[#6E54A8] text-white text-xs font-bold cursor-pointer"
                  >
                    Return to Mansion
                  </button>
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {foundClues.map((clue) => {
                    const selected = boardSelection.includes(clue.id)
                    const linked = solvedContradictions.some((cid) => {
                      const c = CONTRADICTIONS.find((x) => x.id === cid)
                      return c && (c.clueA === clue.id || c.clueB === clue.id)
                    })
                    return (
                      <button
                        key={clue.id}
                        onClick={() => toggleBoardClue(clue.id)}
                        className={`text-left rounded-2xl p-4 border-2 transition-all relative cursor-pointer ${
                          selected
                            ? 'bg-[#FFF5FA] border-[#D95B87] shadow-cozy -rotate-1 scale-[1.02]'
                            : linked
                            ? 'bg-[#EEFAF5] border-[#8BD2B4]'
                            : 'bg-[#FFFDFB] border-[#E8D8C6] hover:border-[#C99A73]'
                        }`}
                      >
                        <span
                          className={`absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rounded-full border-2 border-white shadow-sm ${
                            selected ? 'bg-[#D95B87]' : linked ? 'bg-[#3D9B7E]' : 'bg-[#B98B68]'
                          }`}
                        />
                        <div className="text-[10px] font-bold uppercase tracking-wider text-[#9A7E6B]">
                          {clue.category}
                        </div>
                        <div className="font-display font-bold text-base text-[#352B3B]">
                          {clue.title}
                        </div>
                        <p className="text-xs text-[#6D5B53] mt-1 line-clamp-2">{clue.description}</p>
                      </button>
                    )
                  })}
                </div>
              )}

              {solvedContradictions.length > 0 && (
                <div className="space-y-2.5 pt-3 border-t border-[#E6D1BA]">
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#7A5E4D]">
                    Proven Contradictions
                  </div>
                  {solvedContradictions.map((cid) => {
                    const con = CONTRADICTIONS.find((x) => x.id === cid)!
                    return (
                      <div key={cid} className="rounded-2xl bg-white border border-[#BCE5D4] p-4">
                        <div className="font-display font-bold text-sm text-[#246E55]">
                          ✓ {con.title}
                        </div>
                        <p className="text-xs text-[#546B62] mt-1">{con.explanation}</p>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: FINAL ACCUSATION */}
          {tab === 'accuse' && (
            <div className="rounded-[2.25rem] bg-[#FFFDFB] border-2 border-[#F2C3D6] shadow-cozy p-6 sm:p-8 space-y-7">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE5EF] text-[#B34775] text-xs font-bold mb-2">
                  <Gavel className="w-3.5 h-3.5" /> Final Accusation
                </div>
                <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#352B3B]">
                  Who Murdered Evelyn Hart?
                </h3>
                <p className="text-sm text-[#766682] mt-1">
                  Make your deduction carefully—multiple endings await depending on your killer, motive, and proof!
                </p>
              </div>

              {/* 1. Suspect */}
              <div className="space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-widest text-[#7E639F]">
                  1. Name the Killer
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  {SUSPECTS.map((s) => {
                    const selected = accuseSuspect === s.id
                    return (
                      <button
                        key={s.id}
                        onClick={() => {
                          sfx('click')
                          setAccuseSuspect(s.id)
                        }}
                        className={`rounded-3xl p-4 border-2 flex flex-col items-center text-center transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#F5EFFF] border-[#6E54A8] shadow-cozy'
                            : 'bg-white border-[#ECE0EC] hover:border-[#D4BEF6]'
                        }`}
                      >
                        <SuspectPortrait id={s.id} size={64} />
                        <div className="font-display font-bold text-sm text-[#352B3B] mt-2.5">
                          {s.name}
                        </div>
                        <div className="text-[11px] font-semibold" style={{ color: s.accentColor }}>
                          {s.role}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 2. Motive */}
              <div className="space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-widest text-[#7E639F]">
                  2. Choose the True Motive
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  {MOTIVE_OPTIONS.map((m) => {
                    const selected = accuseMotive === m.id
                    return (
                      <button
                        key={m.id}
                        onClick={() => {
                          sfx('click')
                          setAccuseMotive(m.id)
                        }}
                        className={`text-left rounded-2xl p-4 border-2 transition-all cursor-pointer ${
                          selected
                            ? 'bg-[#FFF0F6] border-[#D95B87] shadow-sm'
                            : 'bg-white border-[#EDE1EC] hover:border-[#F0B8CE]'
                        }`}
                      >
                        <div className="font-display font-bold text-base text-[#352B3B]">{m.label}</div>
                        <div className="text-xs text-[#73627E] mt-1">{m.detail}</div>
                      </button>
                    )
                  })}
                </div>
              </div>

              {/* 3. Proving Evidence */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-extrabold uppercase tracking-widest text-[#7E639F]">
                    3. Select up to 3 Pieces of Proving Evidence
                  </div>
                  <span className="text-xs font-bold text-[#B34775]">{accuseClues.length}/3 selected</span>
                </div>
                {foundClues.length === 0 ? (
                  <p className="text-sm text-[#8F7A9C] italic">
                    You haven’t collected any clues yet—explore the Mansion first!
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {foundClues.map((clue) => {
                      const active = accuseClues.includes(clue.id)
                      return (
                        <button
                          key={clue.id}
                          onClick={() => toggleAccuseClue(clue.id)}
                          className={`px-3.5 py-2 rounded-full text-xs font-bold border-2 transition-all cursor-pointer ${
                            active
                              ? 'bg-[#6E54A8] border-[#6E54A8] text-white shadow-sm'
                              : 'bg-white border-[#E7D8EC] text-[#5B496E] hover:border-[#C2A8E8]'
                          }`}
                        >
                          {clue.title}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-[#F4E7EF] flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-[#806E8C]">
                  Collected: <strong>{foundClues.length}/{ROOM_CLUES.length} clues</strong> · Linked:{' '}
                  <strong>{solvedContradictions.length}/3 contradictions</strong>
                </div>
                <button
                  disabled={!accuseSuspect || !accuseMotive || accuseClues.length === 0}
                  onClick={submitAccusation}
                  className="px-8 py-3.5 rounded-full bg-gradient-to-r from-[#D95B87] to-[#7B63B8] text-white font-bold text-sm shadow-cozy transition-all hover:-translate-y-0.5 active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-2"
                >
                  <Gavel className="w-4 h-4" /> Present Accusation
                </button>
              </div>
            </div>
          )}

          {/* Persistent Evidence Inventory Tray */}
          <div className="rounded-3xl bg-[#FFFDFB]/90 border border-[#E8DCEE] shadow-cozy p-4 sm:p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#7A61B4] flex items-center gap-1.5">
                <Briefcase className="w-3.5 h-3.5" /> Evidence Inventory ({foundClues.length}/{ROOM_CLUES.length})
              </div>
            </div>
            {foundClues.length === 0 ? (
              <p className="text-xs text-[#91809D]">
                Click any glowing card inside Hartwell Manor’s rooms to gather evidence.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {foundClues.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      sfx('click')
                      setInspectClue(c)
                    }}
                    className="px-3 py-1.5 rounded-full bg-[#F2EBFF] hover:bg-[#E5DAFF] border border-[#DACCF8] text-[#5B428F] text-xs font-bold transition-colors cursor-pointer"
                  >
                    {c.shortLabel}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ENDING PHASE */}
      {phase === 'ending' && ending && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="rounded-[2.25rem] bg-[#FFFDFB] border-2 border-[#DECFF8] shadow-cozy-lg p-7 sm:p-12 text-center space-y-6"
        >
          <div
            className={`w-20 h-20 mx-auto rounded-[1.75rem] flex items-center justify-center shadow-sm ${
              ending.code === 'master'
                ? 'bg-[#DDF5EC] text-[#28755C]'
                : ending.won
                ? 'bg-[#FFF3C4] text-[#9A6D12]'
                : 'bg-[#FFE5EF] text-[#B34775]'
            }`}
          >
            {ending.code === 'master' ? (
              <CheckCircle2 className="w-10 h-10" />
            ) : (
              <Sparkles className="w-10 h-10" />
            )}
          </div>

          <div className="max-w-2xl mx-auto space-y-2">
            <div className="text-xs font-extrabold uppercase tracking-widest text-[#8B6CC4]">
              Case File #042 · Ending Reached
            </div>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-[#352B3B]">
              {ending.title}
            </h2>
            <p className="text-sm font-semibold text-[#B34775]">{ending.subtitle}</p>
            <p className="text-sm sm:text-base text-[#665674] leading-relaxed pt-2">
              {ending.narrative}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-3">
            <div className="px-5 py-3 rounded-2xl bg-[#F4EEFF] border border-[#DFCFF8]">
              <div className="text-[10px] font-bold uppercase text-[#7B63B8]">Investigation Score</div>
              <div className="font-display font-bold text-2xl text-[#352B3B]">{ending.finalScore}</div>
            </div>
            <div className="px-5 py-3 rounded-2xl bg-[#FFF6D6] border border-[#F3DC98]">
              <div className="text-[10px] font-bold uppercase text-[#9A6D12]">Clues Found</div>
              <div className="font-display font-bold text-2xl text-[#352B3B]">
                {foundClues.length}/{ROOM_CLUES.length}
              </div>
            </div>
            <div className="px-5 py-3 rounded-2xl bg-[#FFEAF2] border border-[#F5C5D7]">
              <div className="text-[10px] font-bold uppercase text-[#AD4470]">Contradictions</div>
              <div className="font-display font-bold text-2xl text-[#352B3B]">
                {solvedContradictions.length}/3
              </div>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <button
              onClick={restartCase}
              className="px-7 py-3 rounded-full bg-[#6E54A8] hover:bg-[#5E4596] text-white font-bold text-sm shadow-cozy cursor-pointer"
            >
              Play Case Again
            </button>
            <button
              onClick={() => {
                setPhase('playing')
                setTab('board')
              }}
              className="px-6 py-3 rounded-full bg-[#F3ECF8] hover:bg-[#E7DBF3] text-[#56436E] font-bold text-sm cursor-pointer"
            >
              Review Evidence
            </button>
          </div>
        </motion.div>
      )}

      {/* Clue Inspection Modal */}
      <AnimatePresence>
        {inspectClue && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#2C2136]/40 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setInspectClue(null)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.94, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#FFFDFB] rounded-[2rem] border-2 border-[#E3D3FA] shadow-cozy-lg max-w-md w-full p-6 sm:p-7 space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#EDE3FF] text-[#664A9A] text-[10px] font-bold uppercase tracking-wider">
                    {inspectClue.category}
                  </span>
                  <h4 className="font-display font-bold text-2xl text-[#352B3B] mt-1.5">
                    {inspectClue.title}
                  </h4>
                </div>
                <button
                  onClick={() => setInspectClue(null)}
                  className="p-2 rounded-full bg-[#F5EDF7] text-[#6E5E7B] hover:bg-[#EBE0F0] cursor-pointer"
                  aria-label="Close clue inspection"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-sm text-[#4F415E] leading-relaxed">{inspectClue.description}</p>
              <div className="rounded-2xl bg-[#FFF6DF] border border-[#F3DFA1] p-4 text-xs sm:text-sm text-[#6E5422] leading-relaxed">
                <strong>Forensic Note:</strong> {inspectClue.detail}
              </div>
              <button
                onClick={() => setInspectClue(null)}
                className="w-full py-2.5 rounded-full bg-[#6E54A8] text-white font-bold text-sm cursor-pointer"
              >
                Save to Evidence Bag
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </GameShell>
  )
}
