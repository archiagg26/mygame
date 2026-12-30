import { useEffect, useState } from 'react'
import { Crown, Trophy, Zap } from 'lucide-react'
import { usePlayroom } from '../../context/GameContext'
import { GAMES, getLevelFromXp } from '../../data/games'
import { getSupabaseClient, isSupabaseConfigured } from '../../lib/supabase'
import type { GameId } from '../../types/game'
import { formatTime } from '../../utils/storage'

interface RemoteScoreRow {
  id: string
  display_name: string
  game_id: string
  score: number
  time_seconds: number | null
}

export function LeaderboardPage() {
  const { state, openGame } = usePlayroom()
  const [selectedGame, setSelectedGame] = useState<'all' | GameId>('all')
  const [remoteRows, setRemoteRows] = useState<RemoteScoreRow[]>([])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    const sb = getSupabaseClient()
    if (!sb) return
    const load = async () => {
      let q = sb.from('user_scores').select('id,display_name,game_id,score,time_seconds').order('score', { ascending: false }).limit(20)
      if (selectedGame !== 'all') q = q.eq('game_id', selectedGame)
      const { data } = await q
      if (data) setRemoteRows(data as RemoteScoreRow[])
    }
    void load()
  }, [selectedGame])

  const localRanked = GAMES.map((g) => ({
    game: g,
    stats: state.games[g.id],
  })).sort((a, b) => (b.stats?.bestScore ?? 0) - (a.stats?.bestScore ?? 0))

  const lvl = getLevelFromXp(state.xp)

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-6 pb-8 space-y-6">
      <div className="pv-card rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#FB923C]/40">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-[#FB923C] flex items-center gap-1.5">
            <Crown className="w-3.5 h-3.5" /> Playverse Rankings
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white mt-1">Leaderboard</h1>
          <p className="text-sm text-[#94A3B8] mt-1">
            Personal high scores across every Playverse title {isSupabaseConfigured ? 'plus live global rankings.' : '(connect Supabase for global rankings).'}
          </p>
        </div>
        <div className="px-4 py-3 rounded-xl bg-[#0D1324] border border-[#26324E] text-center">
          <div className="text-[10px] font-bold uppercase text-[#84CC16] flex items-center justify-center gap-1">
            <Zap className="w-3 h-3" /> Your Rank Tier
          </div>
          <div className="font-display font-bold text-2xl text-white">LVL {lvl.level}</div>
          <div className="font-mono text-xs text-[#94A3B8]">{state.xp} XP</div>
        </div>
      </div>

      {/* Global Supabase Leaderboard if configured */}
      {isSupabaseConfigured && (
        <div className="pv-card rounded-2xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display font-bold text-xl text-white">Global Top Scores</h2>
            <select
              value={selectedGame}
              onChange={(e) => setSelectedGame(e.target.value as 'all' | GameId)}
              className="px-3 py-2 rounded-lg bg-[#0D1324] border border-[#26324E] text-xs font-semibold text-white"
            >
              <option value="all">All Games</option>
              {GAMES.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
            </select>
          </div>
          {remoteRows.length === 0 ? (
            <p className="text-xs text-[#64748B]">No submitted global scores for this filter yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-[11px] uppercase text-[#64748B] border-b border-[#1E2942]">
                  <tr>
                    <th className="py-2 text-left">Rank</th>
                    <th className="py-2 text-left">Player</th>
                    <th className="py-2 text-left">Game</th>
                    <th className="py-2 text-right">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {remoteRows.map((row, idx) => (
                    <tr key={row.id} className="border-b border-[#172036]">
                      <td className="py-2.5 font-mono font-bold text-[#FB923C]">#{idx + 1}</td>
                      <td className="py-2.5 font-semibold text-white">{row.display_name}</td>
                      <td className="py-2.5 text-[#94A3B8]">{GAMES.find((g) => g.id === row.game_id)?.title ?? row.game_id}</td>
                      <td className="py-2.5 text-right font-mono font-bold text-[#84CC16]">{row.score}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Personal Bests across all 18 games */}
      <div className="pv-card rounded-2xl p-5 overflow-x-auto">
        <h2 className="font-display font-bold text-xl text-white mb-4 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#38BDF8]" /> Your Personal Bests
        </h2>
        <table className="w-full min-w-[600px] text-sm">
          <thead className="text-[11px] uppercase tracking-wider text-[#64748B] border-b border-[#1E2942]">
            <tr>
              <th className="py-2.5 text-left">Game</th>
              <th className="py-2.5 text-left">Category</th>
              <th className="py-2.5 text-right">Win / Play</th>
              <th className="py-2.5 text-right">Best Time</th>
              <th className="py-2.5 text-right">Best Score</th>
              <th className="py-2.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {localRanked.map(({ game, stats }) => (
              <tr key={game.id} className="border-b border-[#172036] hover:bg-[#141C30]">
                <td className="py-3 font-bold text-white">{game.title}</td>
                <td className="py-3 text-xs font-semibold" style={{ color: game.accentColor }}>{game.category}</td>
                <td className="py-3 text-right font-mono text-xs text-[#94A3B8]">{stats.wins} / {stats.played}</td>
                <td className="py-3 text-right font-mono text-xs text-[#CBD5E1]">{stats.bestTime !== null ? formatTime(stats.bestTime) : '—'}</td>
                <td className="py-3 text-right font-mono font-bold text-[#84CC16]">{stats.bestScore}</td>
                <td className="py-3 text-right">
                  <button onClick={() => openGame(game.id)} className="px-3 py-1 rounded-md bg-[#1E2942] hover:bg-[#8B5CF6] text-xs font-bold text-white cursor-pointer">
                    Play
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
