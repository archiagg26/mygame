import { Play, Star, Users } from 'lucide-react'
import { usePlayroom } from '../../context/GameContext'
import type { GameMeta } from '../../types/game'
import { formatCompactNumber } from '../../utils/storage'
import { GameThumbnail } from './GameThumbnail'

export function GameCard({ game, compact = false }: { game: GameMeta; compact?: boolean }) {
  const { openGame, state } = usePlayroom()
  const stats = state.games[game.id]

  return (
    <article
      onClick={() => openGame(game.id)}
      className="group pv-card pv-card-hover rounded-xl overflow-hidden flex flex-col cursor-pointer"
    >
      <div className="relative aspect-[16/10] overflow-hidden border-b border-[#1E2942] bg-[#0C1222]">
        <GameThumbnail gameId={game.id} className="group-hover:scale-105 transition-transform duration-300" />
        {/* Top badges */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
          {game.isMultiplayer && (
            <span className="px-2 py-0.5 rounded-md bg-[#8B5CF6] text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 shadow-md">
              <Users className="w-3 h-3" /> Co-op
            </span>
          )}
          {game.isNew && (
            <span className="px-2 py-0.5 rounded-md bg-[#84CC16] text-[#090D16] text-[10px] font-extrabold uppercase tracking-wider shadow-md">
              New
            </span>
          )}
        </div>
        <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#090D16]/80 backdrop-blur-sm text-[#FDE047] text-[10px] font-bold flex items-center gap-1 border border-white/10">
          <Star className="w-3 h-3 fill-[#FDE047]" /> {game.rating}
        </span>

        {/* Hover play overlay */}
        <div className="absolute inset-0 bg-[#090D16]/45 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <span className="px-4 py-2 rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] text-white text-xs font-bold flex items-center gap-1.5 shadow-lg">
            <Play className="w-3.5 h-3.5 fill-white" /> PLAY NOW
          </span>
        </div>
      </div>

      <div className={`flex-1 flex flex-col ${compact ? 'p-3' : 'p-4'}`}>
        <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider mb-1">
          <span style={{ color: game.accentColor }}>{game.category}</span>
          <span className="text-[#64748B]">{formatCompactNumber(game.plays)} plays</span>
        </div>
        <h3 className={`font-display font-bold text-white group-hover:text-[#38BDF8] transition-colors truncate ${compact ? 'text-sm' : 'text-base'}`}>
          {game.title}
        </h3>
        {!compact && (
          <p className="text-xs text-[#94A3B8] mt-1.5 line-clamp-2 flex-1 leading-relaxed">
            {game.description}
          </p>
        )}
        <div className="mt-3 pt-2.5 border-t border-[#1E2942] flex items-center justify-between gap-2 text-[11px]">
          <span className="text-[#94A3B8] font-medium truncate">
            {game.difficulty} · {game.playerMode === 'Single & Co-op' ? 'Co-op' : 'Solo'}
          </span>
          {stats?.bestScore > 0 ? (
            <span className="font-mono font-bold text-[#84CC16]">Best {stats.bestScore}</span>
          ) : (
            <span className="font-bold text-[#A78BFA] group-hover:translate-x-0.5 transition-transform">Play →</span>
          )}
        </div>
      </div>
    </article>
  )
}
