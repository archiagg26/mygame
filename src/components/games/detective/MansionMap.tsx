import { BookOpen, Coffee, Flower2, KeyRound, Lamp, Sparkles } from 'lucide-react'
import { MANSION_ROOMS, ROOM_CLUES, type RoomId } from '../../../data/mysteryData'

const ROOM_ICON: Record<RoomId, typeof BookOpen> = {
  study: Lamp,
  library: BookOpen,
  bedroom: Sparkles,
  kitchen: Coffee,
  garden: Flower2,
}

export function MansionMap({
  selectedRoom,
  foundClueIds,
  onSelectRoom,
}: {
  selectedRoom: RoomId | null
  foundClueIds: string[]
  onSelectRoom: (roomId: RoomId) => void
}) {
  return (
    <div className="relative rounded-[2rem] bg-[#FAF4F0] border-2 border-[#E6D5E3] p-4 sm:p-6 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="font-display font-bold text-lg text-[#352B3B] flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-[#7B63B8]" /> Hartwell Manor Floorplan
          </h3>
          <p className="text-xs text-[#7D6C8A]">
            Tap any room to step inside and inspect glowing evidence hotspots.
          </p>
        </div>
        <span className="px-3 py-1 rounded-full bg-white border border-[#E6D5E3] text-xs font-bold text-[#6A4F9E]">
          {foundClueIds.length} / {ROOM_CLUES.length} Clues Found
        </span>
      </div>

      {/* Responsive Interactive Floorplan Grid (works cleanly on mobile AND desktop!) */}
      <div className="relative rounded-3xl bg-[#FFFDFB] border border-dashed border-[#DFC9DF] p-3 sm:p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
          {MANSION_ROOMS.map((room, idx) => {
            const Icon = ROOM_ICON[room.id]
            const total = ROOM_CLUES.filter((c) => c.roomId === room.id).length
            const found = ROOM_CLUES.filter(
              (c) => c.roomId === room.id && foundClueIds.includes(c.id)
            ).length
            const isSelected = selectedRoom === room.id
            const complete = found === total
            const spanClass =
              idx < 3 ? 'lg:col-span-2' : 'lg:col-span-3'

            return (
              <button
                key={room.id}
                onClick={() => onSelectRoom(room.id)}
                style={{
                  backgroundColor: room.color,
                  borderColor: isSelected ? '#6E54A8' : room.borderColor,
                }}
                className={`${spanClass} group text-left rounded-3xl border-2 p-4 sm:p-5 transition-all hover:-translate-y-1 hover:shadow-cozy cursor-pointer relative overflow-hidden ${
                  isSelected ? 'ring-4 ring-[#CFC1FA]/60' : ''
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-white/85 border border-white flex items-center justify-center shadow-sm text-[#4B3964] group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                      complete
                        ? 'bg-[#DDF5EC] border-[#A7E0C9] text-[#26735A]'
                        : 'bg-white/90 border-white text-[#6D5B80]'
                    }`}
                  >
                    {complete ? 'Cleared ✓' : `${found}/${total} clues`}
                  </span>
                </div>

                <div className="mt-4">
                  <div className="text-[10px] font-extrabold uppercase tracking-widest text-[#7E6A91]">
                    {room.subtitle}
                  </div>
                  <div className="font-display font-bold text-xl text-[#352B3B]">
                    {room.name}
                  </div>
                  <p className="text-xs text-[#695975] mt-1 line-clamp-2">{room.description}</p>
                </div>

                {!complete && (
                  <span className="absolute bottom-3 right-3 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E67AA6] opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-[#D96C98]" />
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}
