import { usePlayroom } from '../../context/GameContext'
import { isSupabaseConfigured } from '../../lib/supabase'
import { Logo } from './Logo'

export function Footer() {
  const { navigate } = usePlayroom()

  return (
    <footer className="mt-16 border-t border-[#1E2942] bg-[#0A0E19]/90">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex flex-col items-center md:items-start gap-2">
          <Logo />
          <p className="text-xs text-[#64748B]">
            Next-gen browser arcade, mystery vault & collaborative Jigsaw Studio.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-[#94A3B8]">
          <button onClick={() => navigate({ page: 'games' })} className="hover:text-white cursor-pointer">
            All Games
          </button>
          <button onClick={() => navigate({ page: 'studio', tab: 'gallery' })} className="hover:text-white cursor-pointer">
            Puzzle Studio
          </button>
          <button onClick={() => navigate({ page: 'multiplayer' })} className="hover:text-white cursor-pointer">
            Multiplayer Rooms
          </button>
          <button onClick={() => navigate({ page: 'collection' })} className="hover:text-white cursor-pointer">
            My Collection
          </button>
          <button onClick={() => navigate({ page: 'leaderboard' })} className="hover:text-white cursor-pointer">
            Leaderboard
          </button>
        </div>

        <div
          className={`px-3 py-1.5 rounded-lg text-[11px] font-mono font-bold border ${
            isSupabaseConfigured
              ? 'bg-[#84CC16]/10 border-[#84CC16]/40 text-[#84CC16]'
              : 'bg-[#38BDF8]/10 border-[#38BDF8]/30 text-[#38BDF8]'
          }`}
        >
          {isSupabaseConfigured ? '● REALTIME ONLINE' : '● LOCAL ARCADE MODE'}
        </div>
      </div>
    </footer>
  )
}
