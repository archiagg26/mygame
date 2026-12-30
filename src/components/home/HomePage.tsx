import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Flame,
  Play,
  Puzzle,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from 'lucide-react'
import { usePlayroom } from '../../context/GameContext'
import { GAME_MAP, GAMES } from '../../data/games'
import { GALLERY_PUZZLES } from '../../data/puzzleGallery'
import { GameCard } from '../common/GameCard'
import { GameThumbnail } from '../common/GameThumbnail'

const HERO_SLIDES = [
  {
    id: 'jigsaw' as const,
    eyebrow: 'Flagship Studio · Live Co-op',
    headline: 'Find your next obsession.',
    sub: 'Play something new. Challenge your brain. Create something together — featuring real-time interlocking Jigsaw rooms.',
    cta: 'Open Puzzle Studio',
    ctaAlt: 'Explore 25 Games',
  },
  {
    id: 'detective' as const,
    eyebrow: 'Interactive Noir Mystery',
    headline: 'Unmask Evelyn Hart’s killer.',
    sub: 'Inspect five rooms, interrogate four suspects, expose timeline contradictions, and unlock 4 distinct endings.',
    cta: 'Play Detective Files',
    ctaAlt: 'Browse Mysteries',
  },
  {
    id: 'runner' as const,
    eyebrow: 'High-Speed Arcade Drop',
    headline: 'Outrun the neon horizon.',
    sub: 'Jump barriers, slide under sky drones, chain plasma cells, and climb the Playverse XP ladder.',
    cta: 'Launch Neon Runner',
    ctaAlt: 'See All Arcade',
  },
]

export function HomePage() {
  const { state, openGame, openStudio, navigate, sfx } = usePlayroom()
  const [slideIdx, setSlideIdx] = useState(0)

  useEffect(() => {
    const id = window.setInterval(() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length), 6500)
    return () => clearInterval(id)
  }, [])

  const slide = HERO_SLIDES[slideIdx]
  const trending = GAMES.filter((g) => g.trending).slice(0, 6)
  const newReleases = GAMES.filter((g) => g.isNew).slice(0, 6)
  const mostPlayed = [...GAMES].sort((a, b) => b.plays - a.plays).slice(0, 6)
  const puzzleOfDay = GALLERY_PUZZLES.find((p) => p.id === state.daily.puzzleOfDayId) ?? GALLERY_PUZZLES[0]
  const bonusGame = GAME_MAP[state.daily.bonusGameId] ?? GAME_MAP.sudoku

  const handleHeroCta = () => {
    if (slide.id === 'jigsaw') openStudio({ tab: 'gallery' })
    else openGame(slide.id)
  }

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-5 pb-8 space-y-12">
      {/* HERO CAROUSEL */}
      <section className="relative rounded-2xl overflow-hidden border border-[#283556] bg-[#0F1528] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.85)]">
        <div className="pv-grid-bg absolute inset-0 opacity-60 pointer-events-none" />
        <div className="pointer-events-none absolute -top-24 left-1/4 w-96 h-96 rounded-full bg-[#8B5CF6]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-1/4 w-96 h-96 rounded-full bg-[#38BDF8]/18 blur-3xl" />

        <div className="relative z-10 grid lg:grid-cols-12 gap-6 items-center p-6 sm:p-10 lg:p-12 min-h-[360px]">
          <div className="lg:col-span-6 space-y-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#8B5CF6]/20 border border-[#8B5CF6]/55 text-[#C4B5FD] text-[11px] font-bold uppercase tracking-widest">
                  <Sparkles className="w-3.5 h-3.5" /> {slide.eyebrow}
                </span>
                <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[54px] leading-[1.06] tracking-tight text-white">
                  {slide.headline}
                </h1>
                <p className="text-sm sm:text-base text-[#CBD5E1] max-w-xl leading-relaxed">
                  {slide.sub}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                onClick={handleHeroCta}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] hover:opacity-95 text-white font-bold text-sm shadow-[0_0_24px_-6px_rgba(139,92,246,0.75)] transition-transform active:scale-95 cursor-pointer flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-white" /> {slide.cta}
              </button>
              <button
                onClick={() => {
                  sfx('click')
                  navigate({ page: 'games' })
                }}
                className="px-5 py-3 rounded-xl bg-[#1A2440] hover:bg-[#233156] border border-[#2F3F68] text-white font-bold text-sm cursor-pointer flex items-center gap-1.5"
              >
                {slide.ctaAlt} <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Slide dots */}
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                className="p-1.5 rounded-lg bg-[#172038] border border-[#2B3A5E] text-[#CBD5E1] hover:text-white cursor-pointer"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {HERO_SLIDES.map((s, idx) => (
                <button
                  key={s.id}
                  onClick={() => setSlideIdx(idx)}
                  aria-label={`Slide ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    slideIdx === idx ? 'w-8 bg-[#38BDF8]' : 'w-2 bg-[#334369]'
                  }`}
                />
              ))}
              <button
                onClick={() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)}
                className="p-1.5 rounded-lg bg-[#172038] border border-[#2B3A5E] text-[#CBD5E1] hover:text-white cursor-pointer"
                aria-label="Next slide"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <button
              onClick={handleHeroCta}
              className="group w-full rounded-2xl overflow-hidden border-2 border-[#334570] hover:border-[#38BDF8] transition-all shadow-2xl block cursor-pointer relative aspect-[16/10]"
            >
              <GameThumbnail gameId={slide.id} className="group-hover:scale-105 transition-transform duration-500" />
              <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-[#090D16]/80 backdrop-blur-md border border-white/15 text-xs font-bold text-[#84CC16]">
                {GAMES.length} Playable Games · Instant Browser Launch
              </div>
            </button>
          </div>
        </div>
      </section>

      {/* CONTINUE PLAYING (if user has history) */}
      {state.recentlyPlayed.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display font-bold text-xl sm:text-2xl text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-[#84CC16]" /> Continue Playing
            </h2>
            <button onClick={() => navigate({ page: 'collection' })} className="text-xs font-bold text-[#38BDF8] hover:underline cursor-pointer">
              My Collection →
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {state.recentlyPlayed.slice(0, 6).map((entry) => {
              const g = GAME_MAP[entry.gameId]
              if (!g) return null
              return <GameCard key={entry.gameId} game={g} compact />
            })}
          </div>
        </section>
      )}

      {/* DAILY CHALLENGES & PUZZLE OF THE DAY */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 pv-card rounded-2xl p-5 sm:p-6 space-y-4 border border-[#FB923C]/35">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#FB923C] flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Daily Challenges · {state.daily.dateKey}
              </span>
              <h2 className="font-display font-bold text-2xl text-white mt-0.5">Earn Bonus XP Today</h2>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-[#FB923C]/15 border border-[#FB923C]/40 text-center">
              <div className="text-[10px] font-bold uppercase text-[#FDBA74]">Streak</div>
              <div className="font-mono font-bold text-lg text-white">{state.dailyStreak}d</div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div className="rounded-xl bg-[#0D1324] border border-[#24304D] p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="font-display font-bold text-base text-white">Daily Word Detective</div>
                <p className="text-xs text-[#94A3B8] mt-1">
                  {state.daily.wordSolved ? `Solved in ${state.daily.wordAttempts} tries (+XP earned)` : 'Crack today’s 5-letter cipher word.'}
                </p>
              </div>
              <button
                onClick={() => openGame('word', 'daily')}
                className="w-full py-2 rounded-lg bg-[#FB923C] hover:bg-[#F97316] text-[#090D16] text-xs font-extrabold cursor-pointer"
              >
                {state.daily.wordSolved ? 'Replay Daily' : 'Start Daily Word'}
              </button>
            </div>

            <div className="rounded-xl bg-[#0D1324] border border-[#24304D] p-4 flex flex-col justify-between gap-3">
              <div>
                <div className="font-display font-bold text-base text-white">Bonus: {bonusGame.title}</div>
                <p className="text-xs text-[#94A3B8] mt-1">
                  {state.daily.bonusCompleted ? 'Bonus challenge cleared!' : 'Win 1 round today for extra streak momentum.'}
                </p>
              </div>
              <button
                onClick={() => openGame(bonusGame.id)}
                className="w-full py-2 rounded-lg bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-xs font-bold cursor-pointer"
              >
                {state.daily.bonusCompleted ? 'Play Again' : 'Launch Bonus'}
              </button>
            </div>
          </div>
        </div>

        {/* Puzzle of the Day */}
        <div className="lg:col-span-5 pv-card rounded-2xl overflow-hidden border border-[#8B5CF6]/45 flex flex-col">
          <div className="relative h-40 overflow-hidden">
            <img src={puzzleOfDay.imageUrl} alt={puzzleOfDay.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D1324] via-transparent to-transparent" />
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-[#8B5CF6] text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
              <Puzzle className="w-3 h-3" /> Puzzle of the Day
            </span>
          </div>
          <div className="p-5 flex-1 flex items-center justify-between gap-4">
            <div>
              <h3 className="font-display font-bold text-lg text-white">{puzzleOfDay.title}</h3>
              <p className="text-xs text-[#94A3B8] mt-0.5">{puzzleOfDay.category} · {puzzleOfDay.pieceCount} pieces</p>
            </div>
            <button
              onClick={() => openStudio({ tab: 'play', puzzleId: puzzleOfDay.id })}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] text-white text-xs font-bold cursor-pointer shrink-0"
            >
              Solve Now
            </button>
          </div>
        </div>
      </section>

      {/* TRENDING GAMES */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#FB923C]" /> Trending Now
          </h2>
          <button onClick={() => navigate({ page: 'games' })} className="text-xs font-bold text-[#38BDF8] hover:underline cursor-pointer">
            View all {GAMES.length} games →
          </button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {trending.map((g) => <GameCard key={g.id} game={g} />)}
        </div>
      </section>

      {/* MULTIPLAYER SPOTLIGHT */}
      <section className="pv-card rounded-2xl p-6 sm:p-8 border border-[#38BDF8]/40 relative overflow-hidden">
        <div className="pointer-events-none absolute right-0 top-0 bottom-0 w-1/2 bg-gradient-to-l from-[#38BDF8]/12 to-transparent" />
        <div className="relative z-10 grid md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-8 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#38BDF8]/15 border border-[#38BDF8]/40 text-[#38BDF8] text-[10px] font-bold uppercase tracking-widest">
              <Users className="w-3 h-3" /> Popular Multiplayer
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-white">
              Build Massive Jigsaws Live Together
            </h2>
            <p className="text-sm text-[#CBD5E1] max-w-2xl leading-relaxed">
              Spin up a private or public puzzle room, share your 6-character code, see live player cursors and chat in real time, with server-authoritative piece locking powered by Supabase Realtime.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                onClick={() => openStudio({ tab: 'room' })}
                className="px-5 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#090D16] font-extrabold text-xs cursor-pointer"
              >
                Create or Join Room
              </button>
              <button
                onClick={() => navigate({ page: 'multiplayer' })}
                className="px-5 py-2.5 rounded-xl bg-[#1A2440] border border-[#2F3F68] text-white font-bold text-xs cursor-pointer"
              >
                Multiplayer Hub →
              </button>
            </div>
          </div>
          <div className="md:col-span-4 rounded-xl overflow-hidden border border-[#2F4169] aspect-[16/10]">
            <GameThumbnail gameId="jigsaw" />
          </div>
        </div>
      </section>

      {/* NEW RELEASES */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-[#84CC16]" /> New Releases & Recently Added
          </h2>
          <button onClick={() => navigate({ page: 'games' })} className="text-xs font-bold text-[#38BDF8] hover:underline cursor-pointer">
            Explore full catalog →
          </button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {newReleases.map((g) => <GameCard key={g.id} game={g} compact />)}
        </div>
      </section>

      {/* MOST PLAYED */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#A78BFA]" /> Most Played on Playverse
          </h2>
          <button onClick={() => navigate({ page: 'leaderboard' })} className="text-xs font-bold text-[#38BDF8] hover:underline cursor-pointer flex items-center gap-1">
            <Trophy className="w-3.5 h-3.5" /> Leaderboard
          </button>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {mostPlayed.map((g) => <GameCard key={g.id} game={g} />)}
        </div>
      </section>
    </div>
  )
}
