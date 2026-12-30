import { useCallback, useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { CalendarHeart, Delete, HelpCircle, Lightbulb, Sparkles, Trophy } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { getDailyWord, WORD_BANK, type WordEntry } from '../../../data/wordList'
import { celebrateGrandWin } from '../../../utils/confetti'
import { getTodayKey } from '../../../utils/storage'
import { GameShell } from '../../common/GameShell'

type LetterState = 'correct' | 'present' | 'absent' | 'empty'

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
]

function evaluateGuess(guess: string, target: string): LetterState[] {
  const result: LetterState[] = Array(target.length).fill('absent')
  const remaining: Record<string, number> = {}
  for (let i = 0; i < target.length; i++) {
    if (guess[i] === target[i]) {
      result[i] = 'correct'
    } else {
      remaining[target[i]] = (remaining[target[i]] || 0) + 1
    }
  }
  for (let i = 0; i < target.length; i++) {
    if (result[i] !== 'correct' && remaining[guess[i]] > 0) {
      result[i] = 'present'
      remaining[guess[i]]--
    }
  }
  return result
}

function pickRandomWord(len: 4 | 5 | 6, exclude?: string): WordEntry {
  const list = WORD_BANK[len]
  const pool = exclude ? list.filter((w) => w.word !== exclude) : list
  return pool[Math.floor(Math.random() * pool.length)]
}

export function WordDetectiveGame({ initialDaily = false }: { initialDaily?: boolean }) {
  const { sfx, recordResult } = usePlayroom()
  const maxAttempts = 6
  const todayKey = getTodayKey()

  const [isDaily, setIsDaily] = useState(initialDaily)
  const [wordLength, setWordLength] = useState<4 | 5 | 6>(initialDaily ? 5 : 5)
  const [entry, setEntry] = useState<WordEntry>(() =>
    initialDaily ? getDailyWord(todayKey) : pickRandomWord(5)
  )
  const [guesses, setGuesses] = useState<string[]>([])
  const [current, setCurrent] = useState('')
  const [revealedLetterHint, setRevealedLetterHint] = useState<number | null>(null)
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing')
  const [score, setScore] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)
  const [shakeRow, setShakeRow] = useState(false)
  const [notice, setNotice] = useState<string | null>(null)

  const startGame = useCallback((len: 4 | 5 | 6, dailyMode: boolean) => {
    setIsDaily(dailyMode)
    setWordLength(dailyMode ? 5 : len)
    setEntry((prev) =>
      dailyMode ? getDailyWord(getTodayKey()) : pickRandomWord(len, prev.word)
    )
    setGuesses([])
    setCurrent('')
    setRevealedLetterHint(null)
    setStatus('playing')
    setScore(0)
    setElapsed(0)
    setPaused(false)
    setNotice(null)
  }, [])

  useEffect(() => {
    if (status !== 'playing' || paused) return
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(id)
  }, [status, paused])

  const submitGuess = useCallback(() => {
    if (status !== 'playing' || paused) return
    if (current.length !== entry.word.length) {
      setShakeRow(true)
      setNotice(`Enter all ${entry.word.length} letters first!`)
      sfx('mismatch')
      setTimeout(() => setShakeRow(false), 400)
      return
    }
    setNotice(null)
    const nextGuesses = [...guesses, current]
    setGuesses(nextGuesses)
    setCurrent('')

    if (current === entry.word) {
      const attemptScore = (maxAttempts - nextGuesses.length + 1) * 140
      const bonus = (wordLength === 6 ? 150 : wordLength === 5 ? 80 : 0) + (isDaily ? 100 : 0)
      const hintPenalty = revealedLetterHint !== null ? 90 : 0
      const finalScore = Math.max(120, attemptScore + bonus + Math.max(0, 140 - elapsed) - hintPenalty)
      setScore(finalScore)
      setStatus('won')
      celebrateGrandWin()
      sfx('win')
      recordResult({
        gameId: 'word',
        won: true,
        score: finalScore,
        timeSeconds: elapsed,
        isDaily,
        meta: { wordAttempts: nextGuesses.length },
      })
    } else if (nextGuesses.length >= maxAttempts) {
      setStatus('lost')
      sfx('lose')
      recordResult({
        gameId: 'word',
        won: false,
        score: 40,
        timeSeconds: elapsed,
        isDaily,
      })
    } else {
      sfx('pop')
    }
  }, [current, elapsed, entry.word, guesses, isDaily, paused, recordResult, revealedLetterHint, sfx, status, wordLength])

  const handleKey = useCallback(
    (key: string) => {
      if (status !== 'playing' || paused) return
      if (key === 'ENTER') {
        submitGuess()
      } else if (key === 'BACK') {
        setCurrent((c) => c.slice(0, -1))
        sfx('click')
      } else if (/^[A-Z]$/.test(key) && current.length < entry.word.length) {
        setCurrent((c) => c + key)
        sfx('click')
      }
    },
    [current.length, entry.word.length, paused, sfx, status, submitGuess]
  )

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'Enter') handleKey('ENTER')
      else if (e.key === 'Backspace') handleKey('BACK')
      else if (/^[a-zA-Z]$/.test(e.key)) handleKey(e.key.toUpperCase())
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleKey])

  // Keyboard letter status map
  const keyStates: Record<string, LetterState> = {}
  const priority: Record<LetterState, number> = { correct: 3, present: 2, absent: 1, empty: 0 }
  for (const g of guesses) {
    const evals = evaluateGuess(g, entry.word)
    evals.forEach((st, i) => {
      const ch = g[i]
      if (!keyStates[ch] || priority[st] > priority[keyStates[ch]]) {
        keyStates[ch] = st
      }
    })
  }

  const revealOneLetter = () => {
    if (status !== 'playing' || revealedLetterHint !== null) return
    const idx = Math.floor(Math.random() * entry.word.length)
    setRevealedLetterHint(idx)
    sfx('hint')
  }

  const tileStyle = (st: LetterState) => {
    switch (st) {
      case 'correct':
        return 'bg-[#BFEBD9] border-[#3E9B7D] text-[#1D5A46]'
      case 'present':
        return 'bg-[#FFE7A3] border-[#CC9827] text-[#6F4C08]'
      case 'absent':
        return 'bg-[#E9E1EC] border-[#CBBFD1] text-[#6F6078]'
      default:
        return 'bg-[#FFFDFB] border-[#E8D9B5] text-[#352B3B]'
    }
  }

  return (
    <GameShell
      gameId="word"
      subtitle={isDaily ? `Daily Mystery Word · ${todayKey}` : 'Use the clue to crack the secret word'}
      score={score}
      elapsedSeconds={elapsed}
      paused={paused}
      disablePause={status !== 'playing'}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={() => startGame(wordLength, isDaily)}
      headerExtra={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {([4, 5, 6] as const).map((len) => {
              const active = !isDaily && wordLength === len
              return (
                <button
                  key={len}
                  onClick={() => {
                    sfx('pop')
                    startGame(len, false)
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer ${
                    active
                      ? 'bg-[#D49D2A] border-[#D49D2A] text-white shadow-sm'
                      : 'bg-white/85 border-[#F2DC9B] text-[#8E6514] hover:bg-white'
                  }`}
                >
                  {len === 4 ? 'Easy (4)' : len === 5 ? 'Medium (5)' : 'Hard (6)'}
                </button>
              )
            })}
            <button
              onClick={() => {
                sfx('pop')
                startGame(5, true)
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer ${
                isDaily
                  ? 'bg-[#7B63B8] border-[#7B63B8] text-white shadow-sm'
                  : 'bg-[#F3EEFF] border-[#D5C3F7] text-[#664A9A] hover:bg-white'
              }`}
            >
              <CalendarHeart className="w-3.5 h-3.5" /> Daily Word
            </button>
          </div>

          <button
            onClick={revealOneLetter}
            disabled={status !== 'playing' || revealedLetterHint !== null}
            className="px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white border border-[#F0D57C] text-[#8E6514] text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <HelpCircle className="w-3.5 h-3.5" />
            {revealedLetterHint !== null ? 'Hint Revealed' : 'Reveal Letter'}
          </button>
        </div>
      }
    >
      <div className="rounded-[2.25rem] bg-gradient-to-br from-[#FFF8DF] via-[#FFF4EC] to-[#FFEAF2] border border-[#F5DFA0] shadow-cozy p-5 sm:p-8 flex flex-col items-center gap-5">
        {/* Contextual Hint Card */}
        <div className="w-full max-w-xl rounded-3xl bg-white/90 border border-[#F2DCA0] px-5 py-3.5 flex items-start gap-3 shadow-sm">
          <div className="w-9 h-9 rounded-2xl bg-[#FFF3C4] text-[#B3811A] flex items-center justify-center shrink-0">
            <Lightbulb className="w-4 h-4" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A711D]">
                Clue · {entry.category}
              </span>
              {revealedLetterHint !== null && (
                <span className="px-2 py-0.5 rounded-full bg-[#EDE3FF] text-[#664A9A] text-[10px] font-bold">
                  Letter #{revealedLetterHint + 1} is “{entry.word[revealedLetterHint]}”
                </span>
              )}
            </div>
            <p className="text-xs sm:text-sm text-[#4F4034] font-medium mt-0.5">
              {entry.hint}
            </p>
          </div>
        </div>

        {notice && (
          <div className="px-4 py-1.5 rounded-full bg-[#FFE6EE] text-[#AD4066] text-xs font-bold">
            {notice}
          </div>
        )}

        {/* Word Grid */}
        <div className="flex flex-col gap-2">
          {Array.from({ length: maxAttempts }, (_, rowIdx) => {
            const isSubmitted = rowIdx < guesses.length
            const isCurrent = rowIdx === guesses.length && status === 'playing'
            const word = isSubmitted ? guesses[rowIdx] : isCurrent ? current : ''
            const evals = isSubmitted ? evaluateGuess(word, entry.word) : []

            return (
              <motion.div
                key={rowIdx}
                animate={isCurrent && shakeRow ? { x: [0, -8, 8, -5, 5, 0] } : { x: 0 }}
                transition={{ duration: 0.3 }}
                className="flex gap-2"
              >
                {Array.from({ length: entry.word.length }, (_, colIdx) => {
                  const char = word[colIdx] ?? ''
                  const st: LetterState = isSubmitted ? evals[colIdx] : 'empty'
                  return (
                    <motion.div
                      key={colIdx}
                      initial={isSubmitted ? { scaleY: 0.2 } : false}
                      animate={{ scaleY: 1 }}
                      transition={{ delay: isSubmitted ? colIdx * 0.06 : 0, duration: 0.25 }}
                      className={`w-11 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 flex items-center justify-center font-display font-bold text-xl sm:text-2xl shadow-sm transition-colors ${tileStyle(
                        st
                      )} ${char && !isSubmitted ? 'border-[#D49D2A] scale-[1.03]' : ''}`}
                    >
                      {char}
                    </motion.div>
                  )
                })}
              </motion.div>
            )
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap justify-center gap-3 text-[11px] font-semibold text-[#7A685A]">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-[#BFEBD9] border border-[#3E9B7D]" /> Correct spot
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-[#FFE7A3] border border-[#CC9827]" /> Right letter, wrong spot
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-md bg-[#E9E1EC] border border-[#CBBFD1]" /> Not in word
          </span>
        </div>

        {/* On-Screen Keyboard */}
        <div className="w-full max-w-xl space-y-1.5 pt-1">
          {KEY_ROWS.map((row, rIdx) => (
            <div key={rIdx} className="flex justify-center gap-1 sm:gap-1.5">
              {row.map((key) => {
                const isSpecial = key === 'ENTER' || key === 'BACK'
                const st = !isSpecial ? keyStates[key] ?? 'empty' : 'empty'
                return (
                  <button
                    key={key}
                    onClick={() => handleKey(key)}
                    className={`h-10 sm:h-11 rounded-xl border font-bold text-xs sm:text-sm transition-all active:scale-95 cursor-pointer flex items-center justify-center ${
                      isSpecial
                        ? 'px-2.5 sm:px-4 bg-[#6E54A8] border-[#6E54A8] text-white text-[11px]'
                        : `flex-1 max-w-[44px] ${tileStyle(st)}`
                    }`}
                  >
                    {key === 'BACK' ? <Delete className="w-4 h-4" /> : key}
                  </button>
                )
              })}
            </div>
          ))}
        </div>

        {/* Result Card */}
        {status !== 'playing' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-md rounded-3xl bg-white border-2 border-[#F2DC9B] shadow-cozy-lg p-6 text-center space-y-3"
          >
            <div className="w-12 h-12 mx-auto rounded-2xl bg-[#FFF3C4] text-[#9A6D12] flex items-center justify-center">
              {status === 'won' ? <Trophy className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
            </div>
            <h3 className="font-display font-bold text-2xl text-[#352B3B]">
              {status === 'won' ? 'Word Cracked, Detective!' : 'Case Slipped Away!'}
            </h3>
            <p className="text-sm text-[#6E5E7B]">
              The secret word was <strong className="text-[#6E54A8] tracking-widest">{entry.word}</strong>.
              {status === 'won' && ` Score: ${score} · Guesses: ${guesses.length}/${maxAttempts}`}
            </p>
            <div className="flex justify-center gap-2 pt-1">
              <button
                onClick={() => startGame(wordLength, false)}
                className="px-6 py-2.5 rounded-full bg-[#D49D2A] hover:bg-[#BE8B20] text-white text-xs font-bold cursor-pointer"
              >
                New Mystery Word
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </GameShell>
  )
}
