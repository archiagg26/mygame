import { useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { GAMES } from '../../data/games'
import type { GameCategory } from '../../types/game'
import { GameCard } from '../common/GameCard'

type SortKey = 'popular' | 'rating' | 'new' | 'alpha'

export function AllGamesPage() {
  const [category, setCategory] = useState<'All' | GameCategory>('All')
  const [difficulty, setDifficulty] = useState('All')
  const [sort, setSort] = useState<SortKey>('popular')
  const [query, setQuery] = useState('')

  const filtered = GAMES.filter((g) => {
    const matchCat = category === 'All' || g.category === category
    const matchDiff = difficulty === 'All' || g.difficulty === difficulty
    const q = query.trim().toLowerCase()
    const matchQ = !q || g.title.toLowerCase().includes(q) || g.description.toLowerCase().includes(q) || g.category.toLowerCase().includes(q)
    return matchCat && matchDiff && matchQ
  }).sort((a, b) => {
    if (sort === 'popular') return b.plays - a.plays
    if (sort === 'rating') return b.rating - a.rating
    if (sort === 'new') return Number(Boolean(b.isNew)) - Number(Boolean(a.isNew))
    return a.title.localeCompare(b.title)
  })

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-6 pb-8 space-y-6">
      <div className="pv-card rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-end justify-between gap-5">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#38BDF8]">
            Game Library · {GAMES.length} Playable Titles
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mt-1">All Games</h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            Browse Puzzle, Arcade, and Mystery titles — instant browser play, zero downloads.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search games by title or genre..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0D1324] border border-[#26324E] text-sm text-white focus:outline-none focus:border-[#8B5CF6]"
          />
        </div>
      </div>

      {/* Filters & Sort */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {(['All', 'Puzzle', 'Arcade', 'Mystery'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                category === cat
                  ? 'bg-[#8B5CF6] border-[#A78BFA] text-white'
                  : 'bg-[#12192B] border-[#25304D] text-[#94A3B8] hover:text-white'
              }`}
            >
              {cat} ({cat === 'All' ? GAMES.length : GAMES.filter((g) => g.category === cat).length})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-[#64748B]" />
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="px-3 py-2 rounded-lg bg-[#12192B] border border-[#25304D] text-xs font-semibold text-white cursor-pointer"
          >
            <option value="All">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
            <option value="Story">Story</option>
            <option value="All Levels">All Levels</option>
          </select>

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortKey)}
            className="px-3 py-2 rounded-lg bg-[#12192B] border border-[#25304D] text-xs font-semibold text-white cursor-pointer"
          >
            <option value="popular">Sort: Most Played</option>
            <option value="rating">Sort: Highest Rated</option>
            <option value="new">Sort: New Releases</option>
            <option value="alpha">Sort: A – Z</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="pv-card rounded-2xl p-12 text-center">
          <h2 className="font-display font-bold text-xl text-white">No matching games</h2>
          <p className="text-sm text-[#94A3B8] mt-1 mb-4">Clear your search or filters to browse all 18 games.</p>
          <button
            onClick={() => { setQuery(''); setCategory('All'); setDifficulty('All') }}
            className="px-5 py-2 rounded-lg bg-[#8B5CF6] text-white text-xs font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((g) => <GameCard key={g.id} game={g} />)}
        </div>
      )}
    </div>
  )
}
