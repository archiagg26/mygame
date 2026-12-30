import { useEffect, useRef, useState } from 'react'
import {
  Bookmark,
  Heart,
  ImagePlus,
  Play,
  Puzzle,
  Search,
  ServerCrash,
  Share2,
  Sparkles,
  Upload,
  Users,
} from 'lucide-react'
import { usePlayroom } from '../../context/GameContext'
import { GALLERY_PUZZLES, PUZZLE_CATEGORIES } from '../../data/puzzleGallery'
import { cropImageToDataUrl } from '../../lib/jigsawEngine'
import {
  createCollaborativeRoom,
  joinRoomByCode,
  uploadPuzzleImage,
  type ChatMessage,
  type PieceLock,
  type RemoteRoom,
  type RoomPlayer,
} from '../../lib/multiplayerService'
import { getGuestIdentity, isSupabaseConfigured, updateGuestName } from '../../lib/supabase'
import type { PuzzleCategory, PuzzleDef, PuzzlePieceCount } from '../../types/game'
import type { JigsawPieceState } from '../../lib/jigsawEngine'
import { JigsawBoard } from './JigsawBoard'

const PIECE_OPTIONS: PuzzlePieceCount[] = [9, 16, 25, 50, 100, 200, 500]

export function PuzzleStudioPage({
  initialTab = 'gallery',
  initialPuzzleId,
  initialRoomCode,
}: {
  initialTab?: 'play' | 'create' | 'gallery' | 'room'
  initialPuzzleId?: string
  initialRoomCode?: string
}) {
  const {
    state,
    sfx,
    addCustomPuzzle,
    toggleFavouritePuzzle,
    addPuzzleToCollection,
    addRecentRoom,
  } = usePlayroom()

  const allPuzzles = [...state.customPuzzles, ...GALLERY_PUZZLES]
  const [tab, setTab] = useState<'gallery' | 'create' | 'play' | 'room'>(initialTab)
  const [activePuzzle, setActivePuzzle] = useState<PuzzleDef>(
    () => allPuzzles.find((p) => p.id === initialPuzzleId) ?? GALLERY_PUZZLES[0]
  )
  const [allowRotation, setAllowRotation] = useState(false)

  // Gallery filters
  const [catFilter, setCatFilter] = useState<'All' | PuzzleCategory>('All')
  const [sizeFilter, setSizeFilter] = useState<'All' | PuzzlePieceCount>('All')
  const [diffFilter, setDiffFilter] = useState<'All' | 'Easy' | 'Medium' | 'Hard' | 'Expert'>('All')
  const [query, setQuery] = useState('')

  // Creator state
  const [rawImageUrl, setRawImageUrl] = useState<string | null>(null)
  const [rawFile, setRawFile] = useState<File | null>(null)
  const [cropZoom, setCropZoom] = useState(1)
  const [cropX, setCropX] = useState(0)
  const [cropY, setCropY] = useState(0)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<PuzzleCategory>('Community Creations')
  const [pieceCount, setPieceCount] = useState<PuzzlePieceCount>(16)
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard' | 'Expert'>('Medium')
  const [creatorError, setCreatorError] = useState<string | null>(null)
  const previewImgRef = useRef<HTMLImageElement | null>(null)

  // Collaborative Room state
  const [guest, setGuest] = useState(() => getGuestIdentity())
  const [nameDraft, setNameDraft] = useState(guest.displayName)
  const [roomCodeInput, setRoomCodeInput] = useState(initialRoomCode ?? '')
  const [roomTitle, setRoomTitle] = useState('')
  const [roomPublic, setRoomPublic] = useState(true)
  const [roomLoading, setRoomLoading] = useState(false)
  const [roomError, setRoomError] = useState<string | null>(null)
  const [joinedRoom, setJoinedRoom] = useState<{
    room: RemoteRoom
    pieces: JigsawPieceState[]
    players: RoomPlayer[]
    locks: PieceLock[]
    chat: ChatMessage[]
  } | null>(null)

  // Auto-attempt join if URL came with ?room=CODE
  useEffect(() => {
    if (initialRoomCode && isSupabaseConfigured && !joinedRoom) {
      void handleJoinRoom(initialRoomCode)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialRoomCode])

  const filteredGallery = allPuzzles.filter((p) => {
    const matchCat = catFilter === 'All' || p.category === catFilter
    const matchSize = sizeFilter === 'All' || p.pieceCount === sizeFilter
    const matchDiff = diffFilter === 'All' || p.difficulty === diffFilter
    const q = query.trim().toLowerCase()
    const matchQ = !q || p.title.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    return matchCat && matchSize && matchDiff && matchQ
  })

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCreatorError(null)
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      setCreatorError('Please upload a JPG, PNG, or WEBP image.')
      return
    }
    if (file.size > 10 * 1024 * 1024) {
      setCreatorError('Image must be smaller than 10 MB.')
      return
    }
    setRawFile(file)
    const reader = new FileReader()
    reader.onload = () => setRawImageUrl(reader.result as string)
    reader.readAsDataURL(file)
    if (!title) setTitle(file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '))
  }

  const buildCustomPuzzle = async (): Promise<PuzzleDef | null> => {
    if (!rawImageUrl || !previewImgRef.current) {
      setCreatorError('Upload an image first.')
      return null
    }
    const cropped = cropImageToDataUrl(previewImgRef.current, cropZoom, cropX, cropY)
    let hostedUrl = cropped
    if (isSupabaseConfigured && rawFile) {
      const uploaded = await uploadPuzzleImage(rawFile, guest.sessionId)
      if (uploaded) hostedUrl = uploaded
    }
    const newPuzzle: PuzzleDef = {
      id: `custom_${Date.now()}`,
      title: title.trim() || 'Custom Creation',
      description: `Uploaded ${pieceCount}-piece custom jigsaw puzzle.`,
      category,
      difficulty,
      pieceCount,
      imageUrl: hostedUrl,
      creatorName: guest.displayName,
      plays: 1,
      isCustom: true,
      createdAt: new Date().toISOString().slice(0, 10),
    }
    addCustomPuzzle(newPuzzle)
    sfx('badge')
    return newPuzzle
  }

  const handleCreateAndPlay = async () => {
    const p = await buildCustomPuzzle()
    if (!p) return
    setActivePuzzle(p)
    setTab('play')
  }

  const handleCreateRoom = async (puzzleToUse: PuzzleDef) => {
    setRoomError(null)
    if (!isSupabaseConfigured) {
      setRoomError('Configure VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY in .env to host real-time multiplayer rooms.')
      setTab('room')
      return
    }
    setRoomLoading(true)
    const { room, error } = await createCollaborativeRoom(puzzleToUse, guest, roomTitle, roomPublic)
    setRoomLoading(false)
    if (error || !room) {
      setRoomError(error ?? 'Failed to create room.')
      setTab('room')
      return
    }
    const joined = await joinRoomByCode(room.room_code, guest)
    if (joined.room) {
      setJoinedRoom({
        room: joined.room,
        pieces: joined.pieces,
        players: joined.players,
        locks: joined.locks,
        chat: joined.chat,
      })
      addRecentRoom(joined.room.room_code, joined.room.title)
      setTab('room')
      sfx('win')
    }
  }

  const handleJoinRoom = async (codeOverride?: string) => {
    const code = (codeOverride ?? roomCodeInput).trim().toUpperCase()
    if (!code) return
    setRoomError(null)
    setRoomLoading(true)
    const res = await joinRoomByCode(code, guest)
    setRoomLoading(false)
    if (res.error || !res.room) {
      setRoomError(res.error ?? 'Could not join room.')
      return
    }
    setJoinedRoom({
      room: res.room,
      pieces: res.pieces,
      players: res.players,
      locks: res.locks,
      chat: res.chat,
    })
    addRecentRoom(res.room.room_code, res.room.title)
    sfx('correct')
  }

  const saveGuestName = () => {
    const updated = updateGuestName(nameDraft)
    setGuest(updated)
    sfx('click')
  }

  return (
    <div className="max-w-[1440px] mx-auto px-3 sm:px-6 pt-6 pb-8 space-y-6">
      {/* Studio Banner */}
      <div className="pv-card rounded-2xl p-5 sm:p-7 relative overflow-hidden">
        <div className="pointer-events-none absolute -right-20 -top-20 w-72 h-72 rounded-full bg-[#8B5CF6]/20 blur-3xl" />
        <div className="pointer-events-none absolute left-1/3 -bottom-24 w-72 h-72 rounded-full bg-[#38BDF8]/15 blur-3xl" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#8B5CF6]/20 border border-[#8B5CF6]/50 text-[#C4B5FD] text-[10px] font-bold uppercase tracking-widest mb-2">
              <Sparkles className="w-3 h-3" /> Flagship Studio · Interlocking Bézier Engine
            </div>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-white">
              Jigsaw Puzzle <span className="text-[#38BDF8]">Studio</span>
            </h1>
            <p className="text-sm text-[#94A3B8] mt-1">
              Upload your own photos, craft 9–500 piece interlocking puzzles, or solve live together in real-time rooms.
            </p>
          </div>

          {/* Studio Tab Switcher */}
          <div className="flex flex-wrap gap-1.5 bg-[#0D1324] p-1.5 rounded-xl border border-[#232F4D] shrink-0">
            {(
              [
                { id: 'gallery', label: 'Gallery', icon: Puzzle },
                { id: 'create', label: 'Create Puzzle', icon: ImagePlus },
                { id: 'play', label: 'Play Solo', icon: Play },
                { id: 'room', label: 'Co-op Room', icon: Users },
              ] as const
            ).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => {
                  sfx('click')
                  setTab(id)
                }}
                className={`px-3.5 py-2 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  tab === id
                    ? 'bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] text-white'
                    : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" /> {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* TAB: GALLERY */}
      {tab === 'gallery' && (
        <div className="space-y-5">
          {/* Filters bar */}
          <div className="pv-card rounded-xl p-4 flex flex-col lg:flex-row gap-3 lg:items-center justify-between">
            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search puzzles..."
                className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0D1324] border border-[#26324E] text-sm text-white focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value as 'All' | PuzzleCategory)}
                className="px-3 py-2 rounded-lg bg-[#0D1324] border border-[#26324E] text-xs font-semibold text-white cursor-pointer"
              >
                <option value="All">All Categories</option>
                {PUZZLE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>

              <select
                value={sizeFilter}
                onChange={(e) => setSizeFilter(e.target.value === 'All' ? 'All' : (Number(e.target.value) as PuzzlePieceCount))}
                className="px-3 py-2 rounded-lg bg-[#0D1324] border border-[#26324E] text-xs font-semibold text-white cursor-pointer"
              >
                <option value="All">Any Piece Count</option>
                {PIECE_OPTIONS.map((n) => (
                  <option key={n} value={n}>{n} pieces</option>
                ))}
              </select>

              <select
                value={diffFilter}
                onChange={(e) => setDiffFilter(e.target.value as 'All' | 'Easy' | 'Medium' | 'Hard' | 'Expert')}
                className="px-3 py-2 rounded-lg bg-[#0D1324] border border-[#26324E] text-xs font-semibold text-white cursor-pointer"
              >
                <option value="All">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
                <option value="Expert">Expert</option>
              </select>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredGallery.map((p) => {
              const fav = state.favouritePuzzles.includes(p.id)
              return (
                <article key={p.id} className="pv-card pv-card-hover rounded-xl overflow-hidden flex flex-col">
                  <div className="relative aspect-[4/3] bg-[#0B1020] overflow-hidden">
                    <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover" loading="lazy" />
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-[#090D16]/85 text-[#84CC16] font-mono text-[10px] font-bold border border-white/10">
                      {p.pieceCount} pcs
                    </span>
                    <button
                      onClick={() => { sfx('click'); toggleFavouritePuzzle(p.id) }}
                      className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-lg flex items-center justify-center backdrop-blur-sm border cursor-pointer ${
                        fav ? 'bg-[#F43F5E]/80 border-[#FB7185] text-white' : 'bg-[#090D16]/70 border-white/15 text-[#CBD5E1]'
                      }`}
                      aria-label="Save puzzle"
                    >
                      <Heart className={`w-3.5 h-3.5 ${fav ? 'fill-white' : ''}`} />
                    </button>
                  </div>
                  <div className="p-4 flex-1 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider">
                      <span className="text-[#38BDF8]">{p.category}</span>
                      <span className="text-[#FB923C]">{p.difficulty}</span>
                    </div>
                    <h3 className="font-display font-bold text-base text-white truncate">{p.title}</h3>
                    <p className="text-xs text-[#94A3B8] line-clamp-2 flex-1">{p.description}</p>
                    <div className="pt-2 flex gap-2">
                      <button
                        onClick={() => {
                          setActivePuzzle(p)
                          setTab('play')
                          sfx('pop')
                        }}
                        className="flex-1 py-2 rounded-lg bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] text-white text-xs font-bold cursor-pointer flex items-center justify-center gap-1"
                      >
                        <Play className="w-3.5 h-3.5 fill-white" /> Solve
                      </button>
                      <button
                        onClick={() => void handleCreateRoom(p)}
                        className="px-3 py-2 rounded-lg bg-[#1A2440] hover:bg-[#243257] border border-[#2D3C63] text-[#CBD5E1] text-xs font-bold cursor-pointer"
                        title="Create live co-op room"
                      >
                        <Users className="w-3.5 h-3.5" />
                      </button>
                      {state.collections[0] && (
                        <button
                          onClick={() => { addPuzzleToCollection(state.collections[0].id, p.id); sfx('correct') }}
                          className="px-2.5 py-2 rounded-lg bg-[#1A2440] hover:bg-[#243257] border border-[#2D3C63] text-[#94A3B8] hover:text-[#84CC16] cursor-pointer"
                          title="Add to collection"
                        >
                          <Bookmark className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      )}

      {/* TAB: CREATE PUZZLE */}
      {tab === 'create' && (
        <div className="grid lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 pv-card rounded-2xl p-5 sm:p-6 space-y-4">
            <h2 className="font-display font-bold text-xl text-white">1. Upload & Frame Image</h2>
            {!rawImageUrl ? (
              <label className="flex flex-col items-center justify-center h-80 rounded-xl border-2 border-dashed border-[#334369] hover:border-[#8B5CF6] bg-[#0D1324] cursor-pointer transition-colors p-6 text-center">
                <Upload className="w-10 h-10 text-[#38BDF8] mb-3" />
                <div className="font-display font-bold text-lg text-white">Drop JPG, PNG or WEBP</div>
                <div className="text-xs text-[#94A3B8] mt-1">Up to 10 MB · High contrast images make the best puzzles</div>
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFilePick} className="hidden" />
              </label>
            ) : (
              <div className="space-y-4">
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-[#2D3C63] bg-[#090D16]">
                  <img
                    ref={previewImgRef}
                    src={rawImageUrl}
                    alt="Crop preview"
                    className="w-full h-full object-cover transition-transform"
                    style={{
                      transform: `scale(${cropZoom}) translate(${-cropX * 15}%, ${-cropY * 15}%)`,
                    }}
                  />
                </div>
                <div className="grid sm:grid-cols-3 gap-3 text-xs text-[#CBD5E1]">
                  <label className="space-y-1">
                    <span>Zoom ({cropZoom.toFixed(1)}×)</span>
                    <input type="range" min="1" max="2.5" step="0.05" value={cropZoom} onChange={(e) => setCropZoom(Number(e.target.value))} className="w-full accent-[#8B5CF6]" />
                  </label>
                  <label className="space-y-1">
                    <span>Pan X</span>
                    <input type="range" min="-1" max="1" step="0.05" value={cropX} onChange={(e) => setCropX(Number(e.target.value))} className="w-full accent-[#38BDF8]" />
                  </label>
                  <label className="space-y-1">
                    <span>Pan Y</span>
                    <input type="range" min="-1" max="1" step="0.05" value={cropY} onChange={(e) => setCropY(Number(e.target.value))} className="w-full accent-[#84CC16]" />
                  </label>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#38BDF8] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" /> Replace image
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFilePick} className="hidden" />
                </label>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 pv-card rounded-2xl p-5 sm:p-6 space-y-5">
            <h2 className="font-display font-bold text-xl text-white">2. Configure Jigsaw</h2>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[#94A3B8]">Puzzle Title</label>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Sunset over Tokyo Tower"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#0D1324] border border-[#26324E] text-sm text-white focus:outline-none focus:border-[#8B5CF6]"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-[#94A3B8]">Piece Count (Real Interlocking Grid)</label>
              <div className="grid grid-cols-4 gap-2">
                {PIECE_OPTIONS.map((cnt) => (
                  <button
                    key={cnt}
                    onClick={() => setPieceCount(cnt)}
                    className={`py-2 rounded-lg font-mono text-xs font-bold border cursor-pointer ${
                      pieceCount === cnt
                        ? 'bg-[#8B5CF6] border-[#A78BFA] text-white'
                        : 'bg-[#0D1324] border-[#26324E] text-[#CBD5E1] hover:border-[#8B5CF6]'
                    }`}
                  >
                    {cnt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#94A3B8]">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as PuzzleCategory)}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#0D1324] border border-[#26324E] text-xs font-semibold text-white"
                >
                  {PUZZLE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-[#94A3B8]">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as 'Easy' | 'Medium' | 'Hard' | 'Expert')}
                  className="w-full px-3 py-2.5 rounded-lg bg-[#0D1324] border border-[#26324E] text-xs font-semibold text-white"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>
            </div>

            <label className="flex items-center gap-2.5 text-xs font-semibold text-[#CBD5E1] cursor-pointer">
              <input type="checkbox" checked={allowRotation} onChange={(e) => setAllowRotation(e.target.checked)} className="accent-[#FB923C]" />
              Enable piece rotation (rotate with R key or button)
            </label>

            {creatorError && (
              <div className="text-xs font-semibold text-[#FB7185] bg-[#F43F5E]/15 border border-[#F43F5E]/40 px-3 py-2 rounded-lg">
                {creatorError}
              </div>
            )}

            <div className="flex flex-col gap-2.5 pt-2">
              <button
                onClick={() => void handleCreateAndPlay()}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] text-white font-bold text-sm cursor-pointer flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4 fill-white" /> Save & Play Immediately
              </button>
              <button
                onClick={async () => {
                  const p = await buildCustomPuzzle()
                  if (p) await handleCreateRoom(p)
                }}
                className="w-full py-2.5 rounded-xl bg-[#1A2440] hover:bg-[#233156] border border-[#32436E] text-[#38BDF8] font-bold text-xs cursor-pointer flex items-center justify-center gap-2"
              >
                <Share2 className="w-3.5 h-3.5" /> Save & Host Co-op Room
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB: SOLO PLAY */}
      {tab === 'play' && (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="text-sm font-bold text-white">
              {activePuzzle.title} <span className="text-[#84CC16] font-mono ml-2">{activePuzzle.pieceCount} pcs</span>
            </div>
            <div className="flex items-center gap-3">
              <label className="text-xs font-semibold text-[#CBD5E1] flex items-center gap-1.5 cursor-pointer">
                <input type="checkbox" checked={allowRotation} onChange={(e) => setAllowRotation(e.target.checked)} className="accent-[#FB923C]" />
                Rotation Mode
              </label>
              <button onClick={() => setTab('gallery')} className="text-xs font-bold text-[#38BDF8] hover:underline cursor-pointer">
                Switch Puzzle
              </button>
            </div>
          </div>
          <JigsawBoard puzzle={activePuzzle} allowRotation={allowRotation} />
        </div>
      )}

      {/* TAB: LIVE CO-OP ROOM */}
      {tab === 'room' && (
        <div className="space-y-5">
          {joinedRoom ? (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-bold text-white">
                  Live Room: <span className="text-[#38BDF8]">{joinedRoom.room.title}</span>{' '}
                  <span className="font-mono text-xs text-[#84CC16] ml-2">{joinedRoom.room.room_code}</span>
                </div>
                <button
                  onClick={() => setJoinedRoom(null)}
                  className="px-3 py-1.5 rounded-lg bg-[#1A2440] text-xs font-bold text-[#CBD5E1] cursor-pointer"
                >
                  Leave Room
                </button>
              </div>
              <JigsawBoard
                puzzle={activePuzzle}
                remoteRoom={joinedRoom.room}
                initialPieces={joinedRoom.pieces}
                initialPlayers={joinedRoom.players}
                initialLocks={joinedRoom.locks}
                initialChat={joinedRoom.chat}
                guest={guest}
                onLeaveRoom={() => setJoinedRoom(null)}
              />
            </div>
          ) : (
            <div className="grid lg:grid-cols-2 gap-5">
              {/* Guest & Supabase Status */}
              <div className="pv-card rounded-2xl p-6 space-y-4">
                <h2 className="font-display font-bold text-xl text-white flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#38BDF8]" /> Join or Host a Real-Time Room
                </h2>

                {!isSupabaseConfigured && (
                  <div className="rounded-xl bg-[#FB923C]/10 border border-[#FB923C]/45 p-4 text-xs text-[#FED7AA] space-y-2">
                    <div className="font-bold flex items-center gap-1.5 text-sm">
                      <ServerCrash className="w-4 h-4" /> Supabase Realtime Not Configured
                    </div>
                    <p className="leading-relaxed text-[#E2E8F0]">
                      To keep multiplayer 100% real (never simulated with local timers), live room sync uses Supabase Realtime, Presence, and Postgres row-level piece locking.
                    </p>
                    <ol className="list-decimal list-inside space-y-1 text-[#CBD5E1]">
                      <li>Run <code className="text-[#38BDF8]">supabase/migrations/001_playverse_schema.sql</code> in Supabase SQL Editor.</li>
                      <li>Copy <code className="text-[#38BDF8]">.env.example</code> to <code className="text-[#38BDF8]">.env</code> with your project URL & public anon key.</li>
                      <li>Restart Vite — rooms, live cursors, piece locks, and chat activate automatically!</li>
                    </ol>
                  </div>
                )}

                <div className="flex gap-2">
                  <input
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    placeholder="Your display name"
                    className="flex-1 px-3 py-2 rounded-lg bg-[#0D1324] border border-[#26324E] text-sm text-white"
                  />
                  <button onClick={saveGuestName} className="px-4 py-2 rounded-lg bg-[#1E2942] text-xs font-bold text-white cursor-pointer">
                    Set Name
                  </button>
                </div>

                <div className="flex gap-2">
                  <input
                    value={roomCodeInput}
                    onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                    placeholder="Enter Room Code (e.g. PV-AB12CD)"
                    className="flex-1 px-3 py-2.5 rounded-lg bg-[#0D1324] border border-[#26324E] font-mono text-sm text-white uppercase"
                  />
                  <button
                    disabled={roomLoading || !isSupabaseConfigured}
                    onClick={() => void handleJoinRoom()}
                    className="px-5 py-2.5 rounded-lg bg-[#38BDF8] text-[#090D16] font-bold text-xs cursor-pointer disabled:opacity-40"
                  >
                    Join Room
                  </button>
                </div>

                {roomError && <p className="text-xs font-semibold text-[#FB7185]">{roomError}</p>}
              </div>

              {/* Host new room */}
              <div className="pv-card rounded-2xl p-6 space-y-4">
                <h2 className="font-display font-bold text-xl text-white">Host New Puzzle Room</h2>
                <input
                  value={roomTitle}
                  onChange={(e) => setRoomTitle(e.target.value)}
                  placeholder="Room name (e.g., Friday Night Co-op)"
                  className="w-full px-3 py-2.5 rounded-lg bg-[#0D1324] border border-[#26324E] text-sm text-white"
                />
                <div className="flex items-center gap-3">
                  <img src={activePuzzle.imageUrl} alt={activePuzzle.title} className="w-24 h-18 rounded-lg object-cover border border-[#2D3C63]" />
                  <div>
                    <div className="font-bold text-sm text-white">{activePuzzle.title}</div>
                    <div className="text-xs text-[#84CC16] font-mono">{activePuzzle.pieceCount} interlocking pieces</div>
                  </div>
                </div>
                <label className="flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer">
                  <input type="checkbox" checked={roomPublic} onChange={(e) => setRoomPublic(e.target.checked)} className="accent-[#8B5CF6]" />
                  List in Public Active Rooms
                </label>
                <div className="flex gap-2">
                  <button
                    disabled={roomLoading || !isSupabaseConfigured}
                    onClick={() => void handleCreateRoom(activePuzzle)}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] text-white font-bold text-xs cursor-pointer disabled:opacity-40"
                  >
                    Create Live Room
                  </button>
                  <button
                    onClick={() => setTab('play')}
                    className="px-4 py-2.5 rounded-xl bg-[#1A2440] text-xs font-bold text-[#CBD5E1] cursor-pointer"
                  >
                    Practice Solo
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
