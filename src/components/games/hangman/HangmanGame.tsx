import { useCallback, useEffect, useState } from 'react'
import { HelpCircle, Trophy } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { GameShell } from '../../common/GameShell'

type Cat = 'Animals' | 'Food' | 'Countries' | 'Movies'

const WORD_POOL: Record<Cat, { word: string; hint: string }[]> = {
  Animals: [
    { word: 'ELEPHANT', hint: 'Largest land animal with a long trunk.' },
    { word: 'PENGUIN', hint: 'Tuxedo bird that loves icy oceans.' },
    { word: 'DOLPHIN', hint: 'Smart smiling ocean mammal.' },
    { word: 'GIRAFFE', hint: 'Tallest animal on the savanna.' },
    { word: 'KANGAROO', hint: 'Famous hopping jumper from Australia.' },
  ],
  Food: [
    { word: 'PANCAKE', hint: 'Fluffy breakfast stack drenched in syrup.' },
    { word: 'POPCORN', hint: 'Classic crunchy movie-theater snack.' },
    { word: 'LASAGNA', hint: 'Layered baked Italian pasta dish.' },
    { word: 'MANGO', hint: 'Sweet golden king of summer fruits.' },
    { word: 'CUPCAKE', hint: 'Mini frosted cake in a paper wrapper.' },
  ],
  Countries: [
    { word: 'JAPAN', hint: 'Land of sushi, sakura, and bullet trains.' },
    { word: 'INDIA', hint: 'Home of the Taj Mahal, cricket, and spices.' },
    { word: 'BRAZIL', hint: 'Famous for carnival and football legends.' },
    { word: 'FRANCE', hint: 'Known for the Eiffel Tower and croissants.' },
    { word: 'CANADA', hint: 'Maple leaf flag and snowy mountains.' },
  ],
  Movies: [
    { word: 'AVATAR', hint: 'Blue Na’vi world called Pandora.' },
    { word: 'TITANIC', hint: 'Classic ship romance starring Jack and Rose.' },
    { word: 'FROZEN', hint: 'Sisters Elsa and Anna sing Let It Go.' },
    { word: 'BATMAN', hint: 'Gotham City’s caped vigilante hero.' },
    { word: 'INCEPTION', hint: 'Dream-inside-a-dream sci-fi thriller.' },
  ],
}

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
const MAX_WRONG = 6

export function HangmanGame() {
  const { sfx, recordResult } = usePlayroom()
  const [cat, setCat] = useState<Cat>('Animals')
  const [itemIdx, setItemIdx] = useState(0)
  const item = WORD_POOL[cat][itemIdx % WORD_POOL[cat].length]

  const [guessed, setGuessed] = useState<string[]>([])
  const [showHint, setShowHint] = useState(false)
  const [score, setScore] = useState(0)
  const [paused, setPaused] = useState(false)

  const wrongLetters = guessed.filter((ch) => !item.word.includes(ch))
  const won = item.word.split('').every((ch) => guessed.includes(ch))
  const lost = wrongLetters.length >= MAX_WRONG

  const pickNew = useCallback((nextCat: Cat = cat) => {
    setCat(nextCat)
    setItemIdx((i) => i + 1)
    setGuessed([])
    setShowHint(false)
    setPaused(false)
  }, [cat])

  const guessLetter = useCallback((ch: string) => {
    if (paused || won || lost || guessed.includes(ch)) return
    const next = [...guessed, ch]
    setGuessed(next)
    if (item.word.includes(ch)) {
      sfx('correct')
      const nowWon = item.word.split('').every((l) => next.includes(l))
      if (nowWon) {
        const gained = 200 + (MAX_WRONG - wrongLetters.length) * 40 - (showHint ? 40 : 0)
        const nextScore = score + gained
        setScore(nextScore)
        celebrateGrandWin()
        sfx('win')
        recordResult({ gameId: 'hangman', won: true, score: nextScore })
      }
    } else {
      sfx('wrong')
      if (wrongLetters.length + 1 >= MAX_WRONG) {
        sfx('lose')
        recordResult({ gameId: 'hangman', won: false, score })
      }
    }
  }, [guessed, item.word, lost, paused, recordResult, score, sfx, showHint, won, wrongLetters.length])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^[a-zA-Z]$/.test(e.key)) guessLetter(e.key.toUpperCase())
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [guessLetter])

  const wrong = wrongLetters.length

  return (
    <GameShell
      gameId="hangman"
      subtitle="Guess the classic word letter by letter before 6 misses"
      score={score}
      paused={paused}
      disablePause={won || lost}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={() => pickNew(cat)}
      headerExtra={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(WORD_POOL) as Cat[]).map((c) => (
              <button
                key={c}
                onClick={() => pickNew(c)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                  cat === c ? 'bg-[#8B5CF6] border-[#8B5CF6] text-white' : 'bg-[#141B2D] border-[#26324E] text-[#CBD5E1]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <button
            onClick={() => { setShowHint(true); sfx('hint') }}
            className="px-3 py-1.5 rounded-lg bg-[#FB923C]/20 border border-[#FB923C]/50 text-[#FED7AA] text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" /> Hint
          </button>
        </div>
      }
    >
      <div className="pv-card rounded-2xl p-6 sm:p-8 flex flex-col items-center gap-6">
        <div className="flex flex-col md:flex-row items-center gap-8">
          {/* Neon Gallows SVG */}
          <svg viewBox="0 0 180 180" className="w-40 h-40 shrink-0" fill="none">
            <path d="M20 165H120M50 165V20H125V42" stroke="#8B5CF6" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
            {wrong >= 1 && <circle cx="125" cy="58" r="16" stroke="#38BDF8" strokeWidth="4.5" />}
            {wrong >= 2 && <line x1="125" y1="74" x2="125" y2="116" stroke="#38BDF8" strokeWidth="4.5" strokeLinecap="round" />}
            {wrong >= 3 && <line x1="125" y1="84" x2="100" y2="102" stroke="#FB923C" strokeWidth="4.5" strokeLinecap="round" />}
            {wrong >= 4 && <line x1="125" y1="84" x2="150" y2="102" stroke="#FB923C" strokeWidth="4.5" strokeLinecap="round" />}
            {wrong >= 5 && <line x1="125" y1="116" x2="104" y2="144" stroke="#84CC16" strokeWidth="4.5" strokeLinecap="round" />}
            {wrong >= 6 && <line x1="125" y1="116" x2="146" y2="144" stroke="#84CC16" strokeWidth="4.5" strokeLinecap="round" />}
          </svg>

          <div className="text-center md:text-left space-y-4">
            <div className="text-xs font-mono font-bold text-[#94A3B8]">
              MISSES: <span className={wrong >= 4 ? 'text-[#F43F5E]' : 'text-[#FB923C]'}>{wrong} / {MAX_WRONG}</span>
            </div>
            <div className="flex flex-wrap justify-center md:justify-start gap-2">
              {item.word.split('').map((ch, i) => {
                const show = guessed.includes(ch) || lost
                return (
                  <span
                    key={i}
                    className={`w-9 h-12 sm:w-11 sm:h-14 border-b-4 flex items-center justify-center font-display font-bold text-2xl sm:text-3xl ${
                      show ? (lost && !guessed.includes(ch) ? 'border-[#F43F5E] text-[#FB7185]' : 'border-[#84CC16] text-white') : 'border-[#475569]'
                    }`}
                  >
                    {show ? ch : ''}
                  </span>
                )
              })}
            </div>
            {showHint && (
              <p className="text-xs text-[#FDE68A] bg-[#FB923C]/15 border border-[#FB923C]/40 px-3 py-2 rounded-lg inline-block">
                Hint: {item.hint}
              </p>
            )}
          </div>
        </div>

        {/* Clickable keyboard */}
        <div className="flex flex-wrap justify-center gap-1.5 max-w-xl">
          {LETTERS.map((ch) => {
            const used = guessed.includes(ch)
            const hit = used && item.word.includes(ch)
            return (
              <button
                key={ch}
                disabled={used || won || lost}
                onClick={() => guessLetter(ch)}
                className={`w-9 h-10 sm:w-10 sm:h-11 rounded-lg font-mono font-bold text-sm border cursor-pointer transition-colors ${
                  hit
                    ? 'bg-[#84CC16] border-[#D9F99D] text-[#090D16]'
                    : used
                    ? 'bg-[#131929] border-[#1F293D] text-[#475569]'
                    : 'bg-[#1B243D] hover:bg-[#8B5CF6] border-[#2F3F68] text-white'
                }`}
              >
                {ch}
              </button>
            )
          })}
        </div>

        {(won || lost) && (
          <div className="text-center space-y-2">
            <div className="font-display font-bold text-2xl text-white flex items-center justify-center gap-2">
              {won && <Trophy className="w-6 h-6 text-[#84CC16]" />}
              {won ? 'Word Saved!' : `Oh no! Word was ${item.word}`}
            </div>
            <button onClick={() => pickNew(cat)} className="px-6 py-2.5 rounded-xl bg-[#8B5CF6] text-white font-bold text-xs cursor-pointer">
              Next Word →
            </button>
          </div>
        )}
      </div>
    </GameShell>
  )
}
