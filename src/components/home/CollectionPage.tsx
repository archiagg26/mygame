import { useState } from 'react'
import {
  Award,
  Bookmark,
  FolderPlus,
  Heart,
  Play,
  Puzzle,
  RotateCcw,
  Timer,
  Trophy,
  Zap,
} from 'lucide-react'
import { usePlayroom } from '../../context/GameContext'
import { ACHIEVEMENTS, GAME_MAP, getLevelFromXp } from '../../data/games'
import { GALLERY_PUZZLES } from '../../data/puzzleGallery'
import { formatTime } from '../../utils/storage'
import { GameCard } from '../common/GameCard'

export function CollectionPage() {
  const {
    state,
    openStudio,
    addCollection,
    setPlayerName,
    resetAllProgress,
    sfx,
  } = usePlayroom()

  const [newColName, setNewColName] = useState('')
  const [nameInput, setNameInput] = useState(state.playerName)
  const [confirmReset, setConfirmReset] = useState(false)

  const lvl = getLevelFromXp(state.xp)
  const allPuzzles = [...state.customPuzzles, ...GALLERY_PUZZLES]
  const favPuzzles = allPuzzles.filter((p) => state.favouritePuzzles.includes(p.id))
  const favGames = state.favouriteGames.map((id) => GAME_MAP[id]).filter(Boolean)

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-6 pb-8 space-y-8">
      {/* Profile Card */}
      <div className="pv-card rounded-2xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-[#8B5CF6]/40">
        <div className="flex flex-col sm:flex-row sm:items-center gap-5">
          <div className="w-18 h-18 rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#38BDF8] flex items-center justify-center font-display font-bold text-3xl text-white shrink-0 shadow-[0_0_24px_-4px_rgba(139,92,246,0.7)]">
            {state.playerName.slice(0, 1).toUpperCase()}
          </div>
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="font-display font-bold text-2xl text-white bg-transparent border-b border-transparent focus:border-[#38BDF8] focus:outline-none w-52"
              />
              <button
                onClick={() => { setPlayerName(nameInput); sfx('correct') }}
                className="px-2.5 py-1 rounded-md bg-[#1A2440] text-[10px] font-bold text-[#38BDF8] cursor-pointer"
              >
                Save Name
              </button>
            </div>
            <div className="flex items-center gap-3 text-xs text-[#CBD5E1]">
              <span className="font-bold text-[#84CC16] flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 fill-[#84CC16]" /> LEVEL {lvl.level}
              </span>
              <span className="w-40 h-2 rounded-full bg-[#1C253D] overflow-hidden">
                <span className="block h-full bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8]" style={{ width: `${lvl.pct}%` }} />
              </span>
              <span className="font-mono text-[#94A3B8]">{state.xp} XP</span>
            </div>
          </div>
        </div>

        <div>
          {!confirmReset ? (
            <button onClick={() => setConfirmReset(true)} className="px-4 py-2 rounded-lg bg-[#1A2440] border border-[#2C3A5E] text-xs font-bold text-[#94A3B8] hover:text-white flex items-center gap-1.5 cursor-pointer">
              <RotateCcw className="w-3.5 h-3.5" /> Reset Local Data
            </button>
          ) : (
            <div className="flex items-center gap-2 bg-[#171F36] border border-[#F43F5E]/50 rounded-lg px-3 py-1.5">
              <span className="text-xs font-bold text-[#FB7185]">Clear everything?</span>
              <button onClick={() => { resetAllProgress(); setConfirmReset(false) }} className="px-2.5 py-1 rounded bg-[#F43F5E] text-white text-xs font-bold cursor-pointer">Yes</button>
              <button onClick={() => setConfirmReset(false)} className="px-2.5 py-1 rounded bg-[#25304D] text-white text-xs font-bold cursor-pointer">No</button>
            </div>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Games Played', value: state.totalPlayed, icon: Play, color: '#38BDF8' },
          { label: 'Games Completed', value: state.totalWins, icon: Trophy, color: '#84CC16' },
          { label: 'Total Playtime', value: formatTime(state.totalPlaytimeSeconds), icon: Timer, color: '#A78BFA' },
          { label: 'Best Win Streak', value: state.bestStreak, icon: Zap, color: '#FB923C' },
        ].map((st) => (
          <div key={st.label} className="pv-card rounded-xl p-5 flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${st.color}1F`, color: st.color }}>
              <st.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[10px] font-bold uppercase tracking-wider text-[#64748B]">{st.label}</div>
              <div className="font-mono font-bold text-2xl text-white tabular-nums">{st.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Created Puzzles */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <Puzzle className="w-5 h-5 text-[#8B5CF6]" /> Created Puzzles ({state.customPuzzles.length})
          </h2>
          <button onClick={() => openStudio({ tab: 'create' })} className="px-3.5 py-2 rounded-lg bg-[#8B5CF6] text-white text-xs font-bold cursor-pointer">
            + Create New
          </button>
        </div>
        {state.customPuzzles.length === 0 ? (
          <div className="pv-card rounded-xl p-8 text-center text-sm text-[#94A3B8]">
            You haven’t uploaded a custom jigsaw yet. Open Puzzle Studio to turn any image into an interlocking puzzle!
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {state.customPuzzles.map((p) => (
              <button key={p.id} onClick={() => openStudio({ tab: 'play', puzzleId: p.id })} className="pv-card pv-card-hover rounded-xl overflow-hidden text-left cursor-pointer">
                <img src={p.imageUrl} alt={p.title} className="w-full h-36 object-cover" />
                <div className="p-3">
                  <div className="font-bold text-sm text-white truncate">{p.title}</div>
                  <div className="text-[11px] font-mono text-[#84CC16]">{p.pieceCount} pcs · {p.difficulty}</div>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Saved Puzzles & Collections */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div className="pv-card rounded-2xl p-5 space-y-4">
          <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#FB7185]" /> Saved Puzzles ({favPuzzles.length})
          </h2>
          {favPuzzles.length === 0 ? (
            <p className="text-xs text-[#64748B]">Tap the heart on any puzzle inside the Studio Gallery to save it here.</p>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {favPuzzles.map((p) => (
                <button key={p.id} onClick={() => openStudio({ tab: 'play', puzzleId: p.id })} className="rounded-xl overflow-hidden bg-[#0D1324] border border-[#232F4D] text-left cursor-pointer">
                  <img src={p.imageUrl} alt={p.title} className="w-full h-24 object-cover" />
                  <div className="p-2 text-xs font-bold text-white truncate">{p.title}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="pv-card rounded-2xl p-5 space-y-4">
          <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[#38BDF8]" /> Puzzle Collections
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              addCollection(newColName)
              setNewColName('')
              sfx('pop')
            }}
            className="flex gap-2"
          >
            <input
              value={newColName}
              onChange={(e) => setNewColName(e.target.value)}
              placeholder="New collection name..."
              className="flex-1 px-3 py-2 rounded-lg bg-[#0D1324] border border-[#26324E] text-xs text-white"
            />
            <button type="submit" className="px-3.5 py-2 rounded-lg bg-[#38BDF8] text-[#090D16] font-bold text-xs flex items-center gap-1 cursor-pointer">
              <FolderPlus className="w-3.5 h-3.5" /> Add
            </button>
          </form>
          <div className="space-y-2">
            {state.collections.map((c) => (
              <div key={c.id} className="rounded-xl bg-[#0D1324] border border-[#232F4D] px-4 py-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-white">{c.name}</div>
                  <div className="text-[11px] text-[#94A3B8]">{c.puzzleIds.length} puzzles saved</div>
                </div>
                <button onClick={() => openStudio({ tab: 'gallery' })} className="text-xs font-bold text-[#38BDF8] cursor-pointer">Open →</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Favourite Games */}
      {favGames.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display font-bold text-2xl text-white">Favourite Games</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {favGames.map((g) => <GameCard key={g.id} game={g} />)}
          </div>
        </section>
      )}

      {/* Achievements */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-[#FB923C]" /> Achievements
          </h2>
          <span className="font-mono text-xs font-bold text-[#84CC16]">
            {state.achievements.length}/{ACHIEVEMENTS.length} unlocked
          </span>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {ACHIEVEMENTS.map((a) => {
            const earned = state.achievements.includes(a.id)
            return (
              <div key={a.id} className={`pv-card rounded-xl p-4 flex items-start gap-3 ${earned ? 'border-[#8B5CF6]/60' : 'opacity-55'}`}>
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${a.accent}22`, color: a.accent }}
                >
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <div className="font-display font-bold text-sm text-white">{a.title}</div>
                    <span className="text-[10px] font-mono font-bold text-[#84CC16]">+{a.xpReward} XP</span>
                  </div>
                  <p className="text-xs text-[#94A3B8] mt-0.5">{a.description}</p>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
