import type { RealtimeChannel } from '@supabase/supabase-js'
import type { PuzzleDef, PuzzlePieceCount } from '../types/game'
import { buildInitialPieces, type JigsawPieceState } from './jigsawEngine'
import { getSupabaseClient, isSupabaseConfigured, type GuestIdentity } from './supabase'

export interface RemoteRoom {
  id: string
  room_code: string
  title: string
  puzzle_title: string
  image_url: string
  piece_count: PuzzlePieceCount
  rows: number
  cols: number
  seed: number
  host_session_id: string
  host_name: string
  is_public: boolean
  status: 'active' | 'completed' | 'archived'
  progress_pct: number
  updated_at: string
}

export interface RoomPlayer {
  session_id: string
  display_name: string
  cursor_color: string
  pieces_placed: number
  is_host: boolean
  is_online: boolean
}

export interface PieceLock {
  piece_index: number
  locked_by_session: string
  locked_by_name: string
  locked_color: string
  expires_at: string
}

export interface ChatMessage {
  id: string
  session_id: string
  sender_name: string
  sender_color: string
  message: string
  created_at: string
}

export interface RemoteCursor {
  sessionId: string
  name: string
  color: string
  x: number
  y: number
}

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = 'PV-'
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)]
  return code
}

export async function listPublicRooms(): Promise<RemoteRoom[]> {
  const sb = getSupabaseClient()
  if (!sb) return []
  const { data, error } = await sb
    .from('puzzle_rooms')
    .select('*')
    .eq('is_public', true)
    .eq('status', 'active')
    .order('updated_at', { ascending: false })
    .limit(20)
  if (error || !data) return []
  return data as RemoteRoom[]
}

export async function createCollaborativeRoom(
  puzzle: PuzzleDef,
  guest: GuestIdentity,
  roomTitle: string,
  isPublic: boolean,
  boardWidth = 640,
  boardHeight = 480
): Promise<{ room: RemoteRoom | null; error: string | null }> {
  const sb = getSupabaseClient()
  if (!sb || !isSupabaseConfigured) {
    return { room: null, error: 'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env.' }
  }
  const seed = Math.floor(Math.random() * 2_000_000_000)
  const { pieces, rows, cols } = buildInitialPieces(puzzle.pieceCount, boardWidth, boardHeight, seed)
  const roomCode = generateRoomCode()

  const { data: room, error: roomErr } = await sb
    .from('puzzle_rooms')
    .insert({
      room_code: roomCode,
      title: roomTitle.trim() || `${puzzle.title} Room`,
      puzzle_title: puzzle.title,
      image_url: puzzle.imageUrl,
      piece_count: puzzle.pieceCount,
      rows,
      cols,
      seed,
      host_session_id: guest.sessionId,
      host_name: guest.displayName,
      is_public: isPublic,
      status: 'active',
      progress_pct: 0,
    })
    .select()
    .single()

  if (roomErr || !room) {
    return { room: null, error: roomErr?.message ?? 'Could not create room.' }
  }

  // Insert authoritative initial piece rows
  const rowsToInsert = pieces.map((p) => ({
    room_id: room.id,
    piece_index: p.index,
    row_idx: p.row,
    col_idx: p.col,
    x: p.x,
    y: p.y,
    rotation: p.rotation,
    is_placed: false,
    group_id: p.groupId,
  }))
  const { error: pieceErr } = await sb.from('puzzle_pieces').insert(rowsToInsert)
  if (pieceErr) {
    return { room: null, error: pieceErr.message }
  }

  await sb.from('room_players').upsert({
    room_id: room.id,
    session_id: guest.sessionId,
    display_name: guest.displayName,
    cursor_color: guest.color,
    is_host: true,
    is_online: true,
    last_seen_at: new Date().toISOString(),
  })

  return { room: room as RemoteRoom, error: null }
}

export async function joinRoomByCode(
  code: string,
  guest: GuestIdentity
): Promise<{
  room: RemoteRoom | null
  pieces: JigsawPieceState[]
  players: RoomPlayer[]
  locks: PieceLock[]
  chat: ChatMessage[]
  error: string | null
}> {
  const sb = getSupabaseClient()
  if (!sb || !isSupabaseConfigured) {
    return { room: null, pieces: [], players: [], locks: [], chat: [], error: 'Supabase credentials are missing.' }
  }
  const cleanCode = code.trim().toUpperCase()
  const { data: room, error: roomErr } = await sb
    .from('puzzle_rooms')
    .select('*')
    .eq('room_code', cleanCode)
    .single()

  if (roomErr || !room) {
    return { room: null, pieces: [], players: [], locks: [], chat: [], error: `Room "${cleanCode}" was not found.` }
  }

  // Upsert player presence
  await sb.from('room_players').upsert({
    room_id: room.id,
    session_id: guest.sessionId,
    display_name: guest.displayName,
    cursor_color: guest.color,
    is_host: room.host_session_id === guest.sessionId,
    is_online: true,
    last_seen_at: new Date().toISOString(),
  })

  const [pieceRes, playerRes, lockRes, chatRes] = await Promise.all([
    sb.from('puzzle_pieces').select('*').eq('room_id', room.id).order('piece_index', { ascending: true }),
    sb.from('room_players').select('*').eq('room_id', room.id),
    sb.from('piece_locks').select('*').eq('room_id', room.id).gt('expires_at', new Date().toISOString()),
    sb.from('puzzle_chat').select('*').eq('room_id', room.id).order('created_at', { ascending: true }).limit(80),
  ])

  // Reconstruct deterministic edge curves from room.seed
  const base = buildInitialPieces(room.piece_count as PuzzlePieceCount, 640, 480, room.seed)
  const dbMap = new Map<number, Record<string, unknown>>()
  for (const row of pieceRes.data ?? []) dbMap.set(row.piece_index as number, row)

  const pieces: JigsawPieceState[] = base.pieces.map((p) => {
    const dbRow = dbMap.get(p.index)
    if (!dbRow) return p
    return {
      ...p,
      x: Number(dbRow.x),
      y: Number(dbRow.y),
      rotation: Number(dbRow.rotation ?? 0),
      isPlaced: Boolean(dbRow.is_placed),
      groupId: Number(dbRow.group_id ?? p.index),
      placedBy: dbRow.placed_by as string | undefined,
    }
  })

  return {
    room: room as RemoteRoom,
    pieces,
    players: (playerRes.data ?? []) as RoomPlayer[],
    locks: (lockRes.data ?? []) as PieceLock[],
    chat: (chatRes.data ?? []) as ChatMessage[],
    error: null,
  }
}

export async function claimPieceLock(
  roomId: string,
  pieceIndex: number,
  guest: GuestIdentity
): Promise<boolean> {
  const sb = getSupabaseClient()
  if (!sb) return false
  const { data, error } = await sb.rpc('claim_piece_lock', {
    p_room_id: roomId,
    p_piece_index: pieceIndex,
    p_session_id: guest.sessionId,
    p_name: guest.displayName,
    p_color: guest.color,
    p_ttl_seconds: 12,
  })
  if (error) return false
  return Boolean((data as { acquired?: boolean } | null)?.acquired)
}

export async function releasePieceLock(roomId: string, pieceIndex: number, sessionId: string): Promise<void> {
  const sb = getSupabaseClient()
  if (!sb) return
  await sb.rpc('release_piece_lock', {
    p_room_id: roomId,
    p_piece_index: pieceIndex,
    p_session_id: sessionId,
  })
}

export async function commitPieceMove(
  roomId: string,
  piece: JigsawPieceState,
  sessionId: string
): Promise<{ ok: boolean; progressPct?: number }> {
  const sb = getSupabaseClient()
  if (!sb) return { ok: false }
  const { data, error } = await sb.rpc('commit_piece_move', {
    p_room_id: roomId,
    p_piece_index: piece.index,
    p_session_id: sessionId,
    p_x: piece.x,
    p_y: piece.y,
    p_rotation: piece.rotation,
    p_is_placed: piece.isPlaced,
    p_group_id: piece.groupId,
  })
  if (error) return { ok: false }
  const res = data as { ok?: boolean; progress_pct?: number } | null
  return { ok: Boolean(res?.ok), progressPct: res?.progress_pct }
}

export async function sendChatMessage(roomId: string, guest: GuestIdentity, message: string): Promise<void> {
  const sb = getSupabaseClient()
  if (!sb || !message.trim()) return
  await sb.from('puzzle_chat').insert({
    room_id: roomId,
    session_id: guest.sessionId,
    sender_name: guest.displayName,
    sender_color: guest.color,
    message: message.trim().slice(0, 500),
  })
}

export async function uploadPuzzleImage(file: File, guestId: string): Promise<string | null> {
  const sb = getSupabaseClient()
  if (!sb) return null
  const ext = file.name.split('.').pop() || 'png'
  const path = `${guestId}/${Date.now()}.${ext}`
  const { error } = await sb.storage.from('puzzle-uploads').upload(path, file, { upsert: true })
  if (error) return null
  const { data } = sb.storage.from('puzzle-uploads').getPublicUrl(path)
  return data.publicUrl
}

export function subscribeToRoom(
  roomId: string,
  guest: GuestIdentity,
  handlers: {
    onPresenceChange: (onlineIds: string[]) => void
    onCursor: (cursor: RemoteCursor) => void
    onDragPreview: (payload: { pieceIndex: number; x: number; y: number; sessionId: string }) => void
    onPieceUpdate: (row: Record<string, unknown>) => void
    onLockChange: () => void
    onChat: (msg: ChatMessage) => void
    onRoomUpdate: (room: Partial<RemoteRoom>) => void
    onPlayersChange: () => void
  }
): RealtimeChannel | null {
  const sb = getSupabaseClient()
  if (!sb) return null

  const channel = sb.channel(`playverse-room:${roomId}`, {
    config: {
      presence: { key: guest.sessionId },
      broadcast: { self: false },
    },
  })

  channel
    .on('presence', { event: 'sync' }, () => {
      const state = channel.presenceState()
      handlers.onPresenceChange(Object.keys(state))
    })
    .on('broadcast', { event: 'cursor' }, ({ payload }) => {
      handlers.onCursor(payload as RemoteCursor)
    })
    .on('broadcast', { event: 'drag' }, ({ payload }) => {
      handlers.onDragPreview(payload as { pieceIndex: number; x: number; y: number; sessionId: string })
    })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'puzzle_pieces', filter: `room_id=eq.${roomId}` }, (p) => {
      handlers.onPieceUpdate(p.new as Record<string, unknown>)
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'piece_locks', filter: `room_id=eq.${roomId}` }, () => {
      handlers.onLockChange()
    })
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'puzzle_chat', filter: `room_id=eq.${roomId}` }, (p) => {
      handlers.onChat(p.new as ChatMessage)
    })
    .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'puzzle_rooms', filter: `id=eq.${roomId}` }, (p) => {
      handlers.onRoomUpdate(p.new as Partial<RemoteRoom>)
    })
    .on('postgres_changes', { event: '*', schema: 'public', table: 'room_players', filter: `room_id=eq.${roomId}` }, () => {
      handlers.onPlayersChange()
    })
    .subscribe(async (status) => {
      if (status === 'SUBSCRIBED') {
        await channel.track({
          name: guest.displayName,
          color: guest.color,
          joinedAt: Date.now(),
        })
      }
    })

  return channel
}
