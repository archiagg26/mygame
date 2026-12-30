import { useEffect, useState } from 'react'
import { ArrowRight, Globe, Lock, Plus, RefreshCw, ServerCrash, Users } from 'lucide-react'
import { usePlayroom } from '../../context/GameContext'
import { listPublicRooms, type RemoteRoom } from '../../lib/multiplayerService'
import { isSupabaseConfigured } from '../../lib/supabase'
import { GAME_MAP } from '../../data/games'
import { GameCard } from '../common/GameCard'

export function MultiplayerPage() {
  const { state, openStudio } = usePlayroom()
  const [rooms, setRooms] = useState<RemoteRoom[]>([])
  const [loading, setLoading] = useState(false)
  const [joinCode, setJoinCode] = useState('')

  const refreshRooms = async () => {
    if (!isSupabaseConfigured) return
    setLoading(true)
    const data = await listPublicRooms()
    setRooms(data)
    setLoading(false)
  }

  useEffect(() => {
    void refreshRooms()
  }, [])

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-6 pb-8 space-y-8">
      <div className="pv-card rounded-2xl p-6 sm:p-8 border border-[#38BDF8]/40 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#38BDF8]/15 border border-[#38BDF8]/45 text-[#38BDF8] text-[10px] font-bold uppercase tracking-widest">
            <Users className="w-3.5 h-3.5" /> Real-Time Collaborative Hub
          </span>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-white">Multiplayer Rooms</h1>
          <p className="text-sm text-[#94A3B8]">
            Create public or private Jigsaw rooms, join by 6-character code, and collaborate live with synced cursors, piece locking, and room chat.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 shrink-0">
          <input
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
            placeholder="Room code (PV-...)"
            className="px-4 py-2.5 rounded-xl bg-[#0D1324] border border-[#2B3A5E] font-mono text-sm text-white uppercase w-full sm:w-48"
          />
          <button
            onClick={() => openStudio({ tab: 'room', roomCode: joinCode.trim() || undefined })}
            className="px-5 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-[#0EA5E9] text-[#090D16] font-extrabold text-xs cursor-pointer flex items-center justify-center gap-1.5"
          >
            Join <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => openStudio({ tab: 'room' })}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] text-white font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Host Room
          </button>
        </div>
      </div>

      {/* Live Public Rooms */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-2xl text-white flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#84CC16]" /> Active Public Rooms
          </h2>
          {isSupabaseConfigured && (
            <button onClick={() => void refreshRooms()} className="px-3 py-1.5 rounded-lg bg-[#172038] border border-[#2B3A5E] text-xs font-bold text-[#CBD5E1] flex items-center gap-1.5 cursor-pointer">
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
          )}
        </div>

        {!isSupabaseConfigured ? (
          <div className="pv-card rounded-2xl p-8 border border-[#FB923C]/40 flex flex-col sm:flex-row items-start gap-4">
            <div className="w-12 h-12 rounded-xl bg-[#FB923C]/15 border border-[#FB923C]/40 text-[#FB923C] flex items-center justify-center shrink-0">
              <ServerCrash className="w-6 h-6" />
            </div>
            <div className="space-y-2">
              <h3 className="font-display font-bold text-lg text-white">Connect Supabase to Enable Live Public Rooms</h3>
              <p className="text-sm text-[#94A3B8] max-w-2xl">
                Playverse never fakes multiplayer lobbies with bots or local timeouts. Add <code className="text-[#38BDF8]">VITE_SUPABASE_URL</code> and <code className="text-[#38BDF8]">VITE_SUPABASE_ANON_KEY</code> to <code className="text-[#38BDF8]">.env</code> after applying <code className="text-[#38BDF8]">supabase/migrations/001_playverse_schema.sql</code> to go live.
              </p>
              <button onClick={() => openStudio({ tab: 'play' })} className="px-4 py-2 rounded-lg bg-[#8B5CF6] text-white text-xs font-bold cursor-pointer">
                Play Jigsaw Solo Meanwhile →
              </button>
            </div>
          </div>
        ) : rooms.length === 0 ? (
          <div className="pv-card rounded-2xl p-10 text-center">
            <p className="font-display font-bold text-lg text-white">No active public rooms right now</p>
            <p className="text-xs text-[#94A3B8] mt-1 mb-4">Be the first host — create a room and share the link!</p>
            <button onClick={() => openStudio({ tab: 'room' })} className="px-5 py-2.5 rounded-xl bg-[#38BDF8] text-[#090D16] font-bold text-xs cursor-pointer">
              Host a Puzzle Room
            </button>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rooms.map((r) => (
              <div key={r.id} className="pv-card rounded-xl overflow-hidden flex flex-col">
                <div className="h-36 bg-[#0B1020] relative overflow-hidden">
                  <img src={r.image_url} alt={r.puzzle_title} className="w-full h-full object-cover" />
                  <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#090D16]/85 font-mono text-[10px] font-bold text-[#84CC16]">
                    {r.room_code}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col gap-2">
                  <div className="font-display font-bold text-base text-white truncate">{r.title}</div>
                  <div className="text-xs text-[#94A3B8]">
                    Hosted by <strong className="text-white">{r.host_name}</strong> · {r.piece_count} pcs · {Math.round(Number(r.progress_pct))}% done
                  </div>
                  <button
                    onClick={() => openStudio({ tab: 'room', roomCode: r.room_code })}
                    className="mt-2 py-2 rounded-lg bg-[#38BDF8] text-[#090D16] text-xs font-extrabold cursor-pointer"
                  >
                    Join Room
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recently Joined Rooms */}
      {state.recentRooms.length > 0 && (
        <section className="space-y-3">
          <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
            <Lock className="w-4 h-4 text-[#A78BFA]" /> Recently Joined Rooms
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {state.recentRooms.map((rm) => (
              <button
                key={rm.roomCode}
                onClick={() => openStudio({ tab: 'room', roomCode: rm.roomCode })}
                className="pv-card rounded-xl p-4 text-left hover:border-[#8B5CF6] transition-colors cursor-pointer"
              >
                <div className="font-mono text-xs font-bold text-[#38BDF8]">{rm.roomCode}</div>
                <div className="font-bold text-sm text-white truncate mt-1">{rm.title}</div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Flagship Multiplayer & Co-op Compatible */}
      <section className="space-y-4">
        <h2 className="font-display font-bold text-2xl text-white">Featured Co-op & Local 2-Player Games</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <GameCard game={GAME_MAP.firewater} />
          <GameCard game={GAME_MAP.jigsaw} />
          <GameCard game={GAME_MAP.tictactoe} />
          <GameCard game={GAME_MAP.connect4} />
        </div>
      </section>
    </div>
  )
}
