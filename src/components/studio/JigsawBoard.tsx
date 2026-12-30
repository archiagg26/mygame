import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { RealtimeChannel } from '@supabase/supabase-js'
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Filter,
  Maximize2,
  MessageSquare,
  Redo2,
  RotateCw,
  Send,
  Trophy,
  Undo2,
  Users,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { usePlayroom } from '../../context/GameContext'
import {
  buildInitialPieces,
  buildPiecePath2D,
  isEdgePiece,
  type JigsawPieceState,
} from '../../lib/jigsawEngine'
import {
  claimPieceLock,
  commitPieceMove,
  releasePieceLock,
  sendChatMessage,
  subscribeToRoom,
  type ChatMessage,
  type PieceLock,
  type RemoteCursor,
  type RemoteRoom,
  type RoomPlayer,
} from '../../lib/multiplayerService'
import { getSupabaseClient, type GuestIdentity } from '../../lib/supabase'
import type { PuzzleDef } from '../../types/game'
import { celebrateGrandWin } from '../../utils/confetti'
import { formatTime } from '../../utils/storage'

const BOARD_W = 640
const BOARD_H = 480

interface JigsawBoardProps {
  puzzle: PuzzleDef
  allowRotation?: boolean
  // Optional real Supabase collaborative session props:
  remoteRoom?: RemoteRoom
  initialPieces?: JigsawPieceState[]
  initialPlayers?: RoomPlayer[]
  initialLocks?: PieceLock[]
  initialChat?: ChatMessage[]
  guest?: GuestIdentity
  onLeaveRoom?: () => void
}

export function JigsawBoard({
  puzzle,
  allowRotation = false,
  remoteRoom,
  initialPieces,
  initialPlayers = [],
  initialLocks = [],
  initialChat = [],
  guest,
  onLeaveRoom,
}: JigsawBoardProps) {
  const { sfx, recordResult } = usePlayroom()
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const channelRef = useRef<RealtimeChannel | null>(null)
  const imgRef = useRef<HTMLImageElement | null>(null)

  const localSeed = useMemo(
    () => puzzle.id.split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7),
    [puzzle.id]
  )
  const seed = remoteRoom?.seed ?? localSeed
  const pieceCount = remoteRoom?.piece_count ?? puzzle.pieceCount

  const initLayout = useMemo(
    () => buildInitialPieces(pieceCount, BOARD_W, BOARD_H, seed, allowRotation),
    [pieceCount, seed, allowRotation]
  )

  const [pieces, setPieces] = useState<JigsawPieceState[]>(() => initialPieces ?? initLayout.pieces)
  const [imgLoaded, setImgLoaded] = useState(false)
  const [imgError, setImgError] = useState(false)

  // Viewport zoom & pan
  const [zoom, setZoom] = useState(0.72)
  const [pan, setPan] = useState({ x: 0, y: 0 })

  // Tools
  const [showRef, setShowRef] = useState(true)
  const [showPreviewOverlay, setShowPreviewOverlay] = useState(false)
  const [edgesOnly, setEdgesOnly] = useState(false)
  const [history, setHistory] = useState<JigsawPieceState[][]>([])
  const [future, setFuture] = useState<JigsawPieceState[][]>([])
  const [selectedPiece, setSelectedPiece] = useState<number | null>(null)

  // Dragging refs (smooth 60fps without full React rerenders per frame!)
  const draggingRef = useRef<{
    pieceIndex: number
    groupId: number
    startX: number
    startY: number
    origPositions: Map<number, { x: number; y: number }>
  } | null>(null)
  const panningRef = useRef<{ startX: number; startY: number; origPanX: number; origPanY: number } | null>(null)
  const piecePathsRef = useRef<Map<number, Path2D>>(new Map())

  // Game state
  const [elapsed, setElapsed] = useState(0)
  const [won, setWon] = useState(remoteRoom?.status === 'completed')
  const [copied, setCopied] = useState(false)

  // Multiplayer realtime state
  const [players, setPlayers] = useState<RoomPlayer[]>(initialPlayers)
  const [onlineIds, setOnlineIds] = useState<string[]>([])
  const [locks, setLocks] = useState<PieceLock[]>(initialLocks)
  const [cursors, setCursors] = useState<Record<string, RemoteCursor>>({})
  const [chat, setChat] = useState<ChatMessage[]>(initialChat)
  const [chatText, setChatText] = useState('')
  const [lockNotice, setLockNotice] = useState<string | null>(null)
  const lastCursorSentRef = useRef(0)
  const lastDragSentRef = useRef(0)

  // Reset when puzzle changes
  useEffect(() => {
    const nextPieces = initialPieces ?? initLayout.pieces
    setPieces(nextPieces)
    setHistory([])
    setFuture([])
    setWon(remoteRoom?.status === 'completed')
    setElapsed(0)
    // Precompute Path2D shapes for razor-sharp fast rendering
    const map = new Map<number, Path2D>()
    for (const p of initLayout.pieces) {
      map.set(p.index, buildPiecePath2D(initLayout.pieceW, initLayout.pieceH, p.edges))
    }
    piecePathsRef.current = map
  }, [initLayout, initialPieces, remoteRoom?.status])

  // Load puzzle image
  useEffect(() => {
    setImgLoaded(false)
    setImgError(false)
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      imgRef.current = img
      setImgLoaded(true)
    }
    img.onerror = () => setImgError(true)
    img.src = remoteRoom?.image_url ?? puzzle.imageUrl
  }, [puzzle.imageUrl, remoteRoom?.image_url])

  // Timer
  useEffect(() => {
    if (won) return
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(id)
  }, [won])

  // Subscribe to Supabase Realtime when inside a live collaborative room
  useEffect(() => {
    if (!remoteRoom || !guest) return
    const sb = getSupabaseClient()
    if (!sb) return

    const refreshLocks = async () => {
      const { data } = await sb
        .from('piece_locks')
        .select('*')
        .eq('room_id', remoteRoom.id)
        .gt('expires_at', new Date().toISOString())
      if (data) setLocks(data as PieceLock[])
    }
    const refreshPlayers = async () => {
      const { data } = await sb.from('room_players').select('*').eq('room_id', remoteRoom.id)
      if (data) setPlayers(data as RoomPlayer[])
    }

    const ch = subscribeToRoom(remoteRoom.id, guest, {
      onPresenceChange: setOnlineIds,
      onCursor: (c) => {
        setCursors((prev) => ({ ...prev, [c.sessionId]: c }))
      },
      onDragPreview: ({ pieceIndex, x, y, sessionId }) => {
        if (sessionId === guest.sessionId) return
        setPieces((prev) => prev.map((p) => (p.index === pieceIndex ? { ...p, x, y } : p)))
      },
      onPieceUpdate: (row) => {
        const idx = Number(row.piece_index)
        setPieces((prev) =>
          prev.map((p) =>
            p.index === idx
              ? {
                  ...p,
                  x: Number(row.x),
                  y: Number(row.y),
                  rotation: Number(row.rotation ?? 0),
                  isPlaced: Boolean(row.is_placed),
                  groupId: Number(row.group_id ?? p.groupId),
                }
              : p
          )
        )
      },
      onLockChange: () => {
        void refreshLocks()
      },
      onChat: (msg) => {
        setChat((prev) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]))
      },
      onRoomUpdate: (r) => {
        if (r.status === 'completed') {
          setWon(true)
          celebrateGrandWin()
          sfx('win')
        }
      },
      onPlayersChange: () => {
        void refreshPlayers()
      },
    })

    channelRef.current = ch
    return () => {
      if (ch) sb.removeChannel(ch)
      channelRef.current = null
    }
  }, [remoteRoom, guest, sfx])

  // Keyboard shortcuts (R to rotate selected piece, Ctrl+Z undo)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if ((e.key === 'r' || e.key === 'R') && allowRotation && selectedPiece !== null) {
        rotatePiece(selectedPiece)
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault()
        handleUndo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  // Render canvas
  const drawBoard = useCallback(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const width = container.clientWidth
    const height = container.clientHeight
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
    }

    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    // Deep slate workspace background
    ctx.fillStyle = '#0B1020'
    ctx.fillRect(0, 0, width, height)

    // Subtle blueprint dots
    ctx.fillStyle = 'rgba(148,163,184,0.12)'
    const step = 28
    for (let gx = (pan.x % step); gx < width; gx += step) {
      for (let gy = (pan.y % step); gy < height; gy += step) {
        ctx.fillRect(gx, gy, 1.5, 1.5)
      }
    }

    ctx.save()
    ctx.translate(width / 2 + pan.x, height / 2 + pan.y)
    ctx.scale(zoom, zoom)
    ctx.translate(-BOARD_W / 2, -BOARD_H / 2)

    // Main puzzle frame
    ctx.fillStyle = 'rgba(17, 24, 42, 0.92)'
    ctx.strokeStyle = 'rgba(139, 92, 246, 0.55)'
    ctx.lineWidth = 2.5 / zoom
    ctx.beginPath()
    ctx.roundRect(0, 0, BOARD_W, BOARD_H, 8)
    ctx.fill()
    ctx.stroke()

    // Faint grid outline guide
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)'
    ctx.lineWidth = 1 / zoom
    for (let c = 1; c < initLayout.cols; c++) {
      ctx.beginPath()
      ctx.moveTo(c * initLayout.pieceW, 0)
      ctx.lineTo(c * initLayout.pieceW, BOARD_H)
      ctx.stroke()
    }
    for (let r = 1; r < initLayout.rows; r++) {
      ctx.beginPath()
      ctx.moveTo(0, r * initLayout.pieceH)
      ctx.lineTo(BOARD_W, r * initLayout.pieceH)
      ctx.stroke()
    }

    // Reference preview ghost inside board
    if (showPreviewOverlay && imgRef.current) {
      ctx.save()
      ctx.globalAlpha = 0.34
      ctx.drawImage(imgRef.current, 0, 0, BOARD_W, BOARD_H)
      ctx.restore()
    }

    const img = imgRef.current
    const lockMap = new Map<number, PieceLock>()
    for (const l of locks) lockMap.set(l.piece_index, l)

    // Draw placed pieces first (underneath), then loose pieces on top
    const ordered = [...pieces].sort((a, b) => Number(a.isPlaced) === Number(b.isPlaced) ? 0 : a.isPlaced ? -1 : 1)

    for (const p of ordered) {
      if (edgesOnly && !p.isPlaced && !isEdgePiece(p)) continue
      const path = piecePathsRef.current.get(p.index)
      if (!path) continue
      const lock = lockMap.get(p.index)
      const isSelected = selectedPiece === p.index

      ctx.save()
      ctx.translate(p.x + initLayout.pieceW / 2, p.y + initLayout.pieceH / 2)
      if (p.rotation) ctx.rotate((p.rotation * Math.PI) / 180)
      ctx.translate(-initLayout.pieceW / 2, -initLayout.pieceH / 2)

      // Drop shadow for loose pieces
      if (!p.isPlaced) {
        ctx.shadowColor = lock ? lock.locked_color : 'rgba(0,0,0,0.65)'
        ctx.shadowBlur = lock ? 16 : 12
        ctx.shadowOffsetY = lock ? 0 : 4
      }

      ctx.save()
      ctx.clip(path)
      if (img && imgLoaded) {
        const scaleX = img.naturalWidth / BOARD_W
        const scaleY = img.naturalHeight / BOARD_H
        const pad = Math.max(initLayout.pieceW, initLayout.pieceH) * 0.32
        ctx.drawImage(
          img,
          Math.max(0, (p.targetX - pad) * scaleX),
          Math.max(0, (p.targetY - pad) * scaleY),
          (initLayout.pieceW + pad * 2) * scaleX,
          (initLayout.pieceH + pad * 2) * scaleY,
          -pad,
          -pad,
          initLayout.pieceW + pad * 2,
          initLayout.pieceH + pad * 2
        )
        // Edge clamp fill if image pad crossed boundary (draw exact full image offset cleanly)
        ctx.drawImage(img, -p.targetX, -p.targetY, BOARD_W, BOARD_H)
      } else {
        ctx.fillStyle = '#1E293B'
        ctx.fillRect(-20, -20, initLayout.pieceW + 40, initLayout.pieceH + 40)
      }
      ctx.restore()

      // Piece outline
      ctx.shadowBlur = 0
      ctx.shadowOffsetY = 0
      ctx.strokeStyle = lock
        ? lock.locked_color
        : isSelected
        ? '#84CC16'
        : p.isPlaced
        ? 'rgba(255,255,255,0.22)'
        : 'rgba(255,255,255,0.65)'
      ctx.lineWidth = (lock || isSelected ? 3 : p.isPlaced ? 0.9 : 1.6) / zoom
      ctx.stroke(path)

      // Lock badge tag
      if (lock && guest && lock.locked_by_session !== guest.sessionId) {
        ctx.fillStyle = lock.locked_color
        ctx.fillRect(0, -18, 86, 16)
        ctx.fillStyle = '#090D16'
        ctx.font = 'bold 10px Inter, sans-serif'
        ctx.fillText(lock.locked_by_name.slice(0, 11), 4, -6)
      }

      ctx.restore()
    }

    // Remote cursors
    if (remoteRoom) {
      for (const c of Object.values(cursors)) {
        if (guest && c.sessionId === guest.sessionId) continue
        ctx.save()
        ctx.translate(c.x, c.y)
        ctx.fillStyle = c.color
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.lineTo(0, 16)
        ctx.lineTo(6, 12)
        ctx.lineTo(13, 12)
        ctx.closePath()
        ctx.fill()
        ctx.fillRect(10, 14, Math.max(52, c.name.length * 6.8 + 12), 18)
        ctx.fillStyle = '#090D16'
        ctx.font = 'bold 10px Inter, sans-serif'
        ctx.fillText(c.name.slice(0, 14), 15, 26)
        ctx.restore()
      }
    }

    ctx.restore()
  }, [pieces, zoom, pan, showPreviewOverlay, edgesOnly, selectedPiece, initLayout, imgLoaded, locks, cursors, remoteRoom, guest])

  useEffect(() => {
    drawBoard()
  }, [drawBoard])

  useEffect(() => {
    const onResize = () => drawBoard()
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [drawBoard])

  // Convert client screen coordinates to board world coordinates
  const toWorld = (clientX: number, clientY: number) => {
    const rect = canvasRef.current!.getBoundingClientRect()
    const sx = clientX - rect.left
    const sy = clientY - rect.top
    return {
      x: (sx - (rect.width / 2 + pan.x)) / zoom + BOARD_W / 2,
      y: (sy - (rect.height / 2 + pan.y)) / zoom + BOARD_H / 2,
    }
  }

  const handlePointerDown = async (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (won) return
    const pt = toWorld(e.clientX, e.clientY)
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.setPointerCapture(e.pointerId)

    // Hit test loose pieces from top (reverse order)
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i]
      if (p.isPlaced) continue
      if (edgesOnly && !isEdgePiece(p)) continue
      const inBox =
        pt.x >= p.x - 10 &&
        pt.x <= p.x + initLayout.pieceW + 10 &&
        pt.y >= p.y - 10 &&
        pt.y <= p.y + initLayout.pieceH + 10
      if (!inBox) continue

      // Multiplayer lock check
      if (remoteRoom && guest) {
        const existingLock = locks.find((l) => l.piece_index === p.index && l.locked_by_session !== guest.sessionId)
        if (existingLock) {
          setLockNotice(`${existingLock.locked_by_name} is currently moving this piece.`)
          setTimeout(() => setLockNotice(null), 2000)
          sfx('mismatch')
          return
        }
        const acquired = await claimPieceLock(remoteRoom.id, p.index, guest)
        if (!acquired) {
          setLockNotice('Piece locked by another player.')
          setTimeout(() => setLockNotice(null), 2000)
          return
        }
      }

      setSelectedPiece(p.index)
      const groupMembers = pieces.filter((m) => m.groupId === p.groupId)
      const origPositions = new Map<number, { x: number; y: number }>()
      for (const m of groupMembers) origPositions.set(m.index, { x: m.x, y: m.y })

      // Save undo snapshot
      setHistory((h) => [...h.slice(-19), pieces.map((x) => ({ ...x }))])
      setFuture([])

      draggingRef.current = {
        pieceIndex: p.index,
        groupId: p.groupId,
        startX: pt.x,
        startY: pt.y,
        origPositions,
      }
      sfx('click')
      return
    }

    // Otherwise pan the workspace!
    setSelectedPiece(null)
    panningRef.current = { startX: e.clientX, startY: e.clientY, origPanX: pan.x, origPanY: pan.y }
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const pt = toWorld(e.clientX, e.clientY)

    // Broadcast live cursor in multiplayer room (~20Hz throttled)
    if (remoteRoom && guest && channelRef.current) {
      const now = Date.now()
      if (now - lastCursorSentRef.current > 55) {
        lastCursorSentRef.current = now
        void channelRef.current.send({
          type: 'broadcast',
          event: 'cursor',
          payload: { sessionId: guest.sessionId, name: guest.displayName, color: guest.color, x: pt.x, y: pt.y },
        })
      }
    }

    if (panningRef.current) {
      const { startX, startY, origPanX, origPanY } = panningRef.current
      setPan({ x: origPanX + (e.clientX - startX), y: origPanY + (e.clientY - startY) })
      return
    }

    const drag = draggingRef.current
    if (!drag) return
    const dx = pt.x - drag.startX
    const dy = pt.y - drag.startY

    setPieces((prev) =>
      prev.map((p) => {
        const orig = drag.origPositions.get(p.index)
        if (!orig) return p
        return { ...p, x: orig.x + dx, y: orig.y + dy }
      })
    )

    if (remoteRoom && guest && channelRef.current) {
      const now = Date.now()
      if (now - lastDragSentRef.current > 70) {
        lastDragSentRef.current = now
        const orig = drag.origPositions.get(drag.pieceIndex)
        if (orig) {
          void channelRef.current.send({
            type: 'broadcast',
            event: 'drag',
            payload: { pieceIndex: drag.pieceIndex, x: orig.x + dx, y: orig.y + dy, sessionId: guest.sessionId },
          })
        }
      }
    }
  }

  const handlePointerUp = async () => {
    panningRef.current = null
    const drag = draggingRef.current
    if (!drag) return
    draggingRef.current = null

    const snapTolerance = Math.max(18, Math.min(initLayout.pieceW, initLayout.pieceH) * 0.28)
    let updatedPieces = pieces.map((p) => ({ ...p }))
    const lead = updatedPieces.find((p) => p.index === drag.pieceIndex)
    if (!lead) return

    let snappedToBoard = false
    let snappedToGroup = false

    // 1. Check snap to true board target (when rotation is 0)
    if (lead.rotation === 0 && Math.hypot(lead.x - lead.targetX, lead.y - lead.targetY) <= snapTolerance) {
      const shiftX = lead.targetX - lead.x
      const shiftY = lead.targetY - lead.y
      updatedPieces = updatedPieces.map((p) =>
        p.groupId === lead.groupId ? { ...p, x: p.targetX, y: p.targetY, isPlaced: true, placedBy: guest?.displayName } : p
      )
      void shiftX; void shiftY
      snappedToBoard = true
    } else if (lead.rotation === 0) {
      // 2. Check snapping to an adjacent loose piece (group merging!)
      for (const other of updatedPieces) {
        if (other.groupId === lead.groupId || other.isPlaced || other.rotation !== 0) continue
        const isNeighbor =
          Math.abs(other.row - lead.row) + Math.abs(other.col - lead.col) === 1
        if (!isNeighbor) continue
        const expectedDx = (lead.col - other.col) * initLayout.pieceW
        const expectedDy = (lead.row - other.row) * initLayout.pieceH
        if (Math.hypot(lead.x - other.x - expectedDx, lead.y - other.y - expectedDy) <= snapTolerance) {
          const shiftX = other.x + expectedDx - lead.x
          const shiftY = other.y + expectedDy - lead.y
          const newGroup = Math.min(lead.groupId, other.groupId)
          const oldGroupA = lead.groupId
          const oldGroupB = other.groupId
          updatedPieces = updatedPieces.map((p) => {
            if (p.groupId === oldGroupA) return { ...p, x: p.x + shiftX, y: p.y + shiftY, groupId: newGroup }
            if (p.groupId === oldGroupB) return { ...p, groupId: newGroup }
            return p
          })
          snappedToGroup = true
          break
        }
      }
    }

    setPieces(updatedPieces)
    if (snappedToBoard) sfx('match')
    else if (snappedToGroup) sfx('pop')

    // Persist authoritative positions & release lock in Supabase
    if (remoteRoom && guest) {
      const moved = updatedPieces.filter((p) => drag.origPositions.has(p.index))
      await Promise.all(moved.map((m) => commitPieceMove(remoteRoom.id, m, guest.sessionId)))
      await releasePieceLock(remoteRoom.id, drag.pieceIndex, guest.sessionId)
    }

    // Check completion
    if (updatedPieces.every((p) => p.isPlaced)) {
      setWon(true)
      celebrateGrandWin()
      sfx('win')
      recordResult({
        gameId: 'jigsaw',
        won: true,
        score: pieceCount * 40 + Math.max(0, 300 - elapsed),
        timeSeconds: elapsed,
        meta: { puzzlePieces: pieceCount },
      })
    }
  }

  const rotatePiece = (pieceIdx: number) => {
    setPieces((prev) =>
      prev.map((p) => (p.index === pieceIdx && !p.isPlaced ? { ...p, rotation: (p.rotation + 90) % 360 } : p))
    )
    sfx('flip')
  }

  const handleUndo = () => {
    if (history.length === 0) return
    const last = history[history.length - 1]
    setFuture((f) => [pieces, ...f.slice(0, 19)])
    setHistory((h) => h.slice(0, -1))
    setPieces(last)
    sfx('click')
  }

  const handleRedo = () => {
    if (future.length === 0) return
    const next = future[0]
    setHistory((h) => [...h, pieces])
    setFuture((f) => f.slice(1))
    setPieces(next)
    sfx('click')
  }

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    setZoom((z) => Math.min(2.2, Math.max(0.35, z - e.deltaY * 0.0008)))
  }

  const placedCount = pieces.filter((p) => p.isPlaced).length
  const pct = Math.round((placedCount / pieces.length) * 100)

  const handleCopyInvite = () => {
    if (!remoteRoom) return
    const url = `${window.location.origin}${window.location.pathname}?room=${remoteRoom.room_code}`
    navigator.clipboard?.writeText(url).catch(() => {})
    setCopied(true)
    sfx('correct')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!remoteRoom || !guest || !chatText.trim()) return
    const txt = chatText
    setChatText('')
    await sendChatMessage(remoteRoom.id, guest, txt)
  }

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="pv-card rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="px-3 py-1.5 rounded-lg bg-[#0D1324] border border-[#232F4D] text-xs font-mono font-bold text-[#38BDF8]">
            {placedCount}/{pieces.length} ({pct}%)
          </div>
          <div className="px-3 py-1.5 rounded-lg bg-[#0D1324] border border-[#232F4D] text-xs font-mono text-white">
            {formatTime(elapsed)}
          </div>
          <div className="w-28 sm:w-36 h-2 rounded-full bg-[#1C253D] overflow-hidden hidden sm:block">
            <div
              className="h-full bg-gradient-to-r from-[#8B5CF6] via-[#38BDF8] to-[#84CC16] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setShowPreviewOverlay((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 cursor-pointer ${
              showPreviewOverlay ? 'bg-[#8B5CF6]/25 border-[#8B5CF6] text-white' : 'bg-[#151D33] border-[#26324E] text-[#CBD5E1]'
            }`}
            title="Toggle ghost image overlay"
          >
            {showPreviewOverlay ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            Ghost
          </button>

          <button
            onClick={() => setEdgesOnly((v) => !v)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1 cursor-pointer ${
              edgesOnly ? 'bg-[#84CC16]/20 border-[#84CC16] text-[#D9F99D]' : 'bg-[#151D33] border-[#26324E] text-[#CBD5E1]'
            }`}
          >
            <Filter className="w-3.5 h-3.5" /> Edges
          </button>

          {allowRotation && selectedPiece !== null && (
            <button
              onClick={() => rotatePiece(selectedPiece)}
              className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border bg-[#FB923C]/20 border-[#FB923C] text-[#FED7AA] flex items-center gap-1 cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" /> Rotate (R)
            </button>
          )}

          <button onClick={handleUndo} disabled={history.length === 0} className="p-1.5 rounded-lg bg-[#151D33] border border-[#26324E] text-[#CBD5E1] disabled:opacity-40 cursor-pointer" title="Undo">
            <Undo2 className="w-4 h-4" />
          </button>
          <button onClick={handleRedo} disabled={future.length === 0} className="p-1.5 rounded-lg bg-[#151D33] border border-[#26324E] text-[#CBD5E1] disabled:opacity-40 cursor-pointer" title="Redo">
            <Redo2 className="w-4 h-4" />
          </button>
          <button onClick={() => setZoom((z) => Math.max(0.35, z - 0.12))} className="p-1.5 rounded-lg bg-[#151D33] border border-[#26324E] text-[#CBD5E1] cursor-pointer" title="Zoom out">
            <ZoomOut className="w-4 h-4" />
          </button>
          <button onClick={() => setZoom((z) => Math.min(2.2, z + 0.12))} className="p-1.5 rounded-lg bg-[#151D33] border border-[#26324E] text-[#CBD5E1] cursor-pointer" title="Zoom in">
            <ZoomIn className="w-4 h-4" />
          </button>
          <button onClick={() => { setZoom(0.72); setPan({ x: 0, y: 0 }) }} className="p-1.5 rounded-lg bg-[#151D33] border border-[#26324E] text-[#CBD5E1] cursor-pointer" title="Reset view">
            <Maximize2 className="w-4 h-4" />
          </button>

          {remoteRoom && (
            <button
              onClick={handleCopyInvite}
              className="px-3 py-1.5 rounded-lg bg-[#38BDF8]/20 border border-[#38BDF8]/60 text-[#38BDF8] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Link Copied' : remoteRoom.room_code}
            </button>
          )}
        </div>
      </div>

      {lockNotice && (
        <div className="rounded-lg bg-[#FB923C]/15 border border-[#FB923C]/50 px-3 py-2 text-xs text-[#FED7AA] font-semibold">
          {lockNotice}
        </div>
      )}

      {/* Workspace Grid */}
      <div className={`grid gap-4 ${remoteRoom ? 'lg:grid-cols-12' : 'lg:grid-cols-12'}`}>
        {/* Central Canvas */}
        <div
          ref={containerRef}
          className={`${remoteRoom ? 'lg:col-span-9' : showRef ? 'lg:col-span-9' : 'lg:col-span-12'} relative rounded-2xl overflow-hidden border border-[#26324E] bg-[#0B1020] h-[460px] sm:h-[580px] select-none touch-none`}
        >
          {imgError && (
            <div className="absolute inset-0 flex items-center justify-center text-sm text-[#FB7185] p-6 text-center">
              Failed to load puzzle image. Try another image from the Gallery or re-upload.
            </div>
          )}
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onWheel={handleWheel}
            className="w-full h-full block cursor-grab active:cursor-grabbing"
          />

          {/* Bottom hint overlay */}
          <div className="pointer-events-none absolute bottom-3 left-3 px-3 py-1 rounded-md bg-[#090D16]/75 backdrop-blur-sm border border-white/10 text-[10px] font-medium text-[#94A3B8]">
            Drag pieces to snap · Drag empty canvas to pan · Scroll to zoom
          </div>

          {/* Win Banner */}
          {won && (
            <div className="absolute inset-0 bg-[#070B14]/75 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="pv-card rounded-2xl p-8 text-center max-w-sm border border-[#84CC16]/60 space-y-3">
                <div className="w-14 h-14 mx-auto rounded-xl bg-[#84CC16]/20 border border-[#84CC16] text-[#84CC16] flex items-center justify-center">
                  <Trophy className="w-7 h-7" />
                </div>
                <h3 className="font-display font-bold text-2xl text-white">Puzzle Complete!</h3>
                <p className="text-sm text-[#94A3B8]">
                  Assembled all <strong>{pieces.length}</strong> interlocking pieces in <strong>{formatTime(elapsed)}</strong>.
                </p>
                {onLeaveRoom && (
                  <button onClick={onLeaveRoom} className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] text-white font-bold text-xs cursor-pointer">
                    Back to Studio
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar (Reference + Optional Multiplayer Participants & Chat) */}
        {(showRef || remoteRoom) && (
          <aside className="lg:col-span-3 flex flex-col gap-3">
            {/* Reference Card */}
            <div className="pv-card rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-[#CBD5E1]">
                <span>Reference Image</span>
                <button onClick={() => setShowRef((v) => !v)} className="text-[10px] text-[#38BDF8] cursor-pointer">
                  {showRef ? 'Hide' : 'Show'}
                </button>
              </div>
              {showRef && (
                <img
                  src={remoteRoom?.image_url ?? puzzle.imageUrl}
                  alt={puzzle.title}
                  className="w-full aspect-[4/3] object-cover rounded-lg border border-[#25304D]"
                />
              )}
              <div className="text-[11px] text-[#94A3B8] truncate font-medium">
                {remoteRoom?.puzzle_title ?? puzzle.title}
              </div>
            </div>

            {remoteRoom && (
              <>
                {/* Connected Participants */}
                <div className="pv-card rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold text-white">
                    <span className="flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-[#38BDF8]" /> Players ({players.length})
                    </span>
                    <span className="text-[10px] font-mono text-[#84CC16]">{onlineIds.length || 1} online</span>
                  </div>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto">
                    {players.map((pl) => {
                      const online = onlineIds.includes(pl.session_id) || pl.session_id === guest?.sessionId
                      return (
                        <div key={pl.session_id} className="flex items-center justify-between gap-2 text-xs bg-[#0E1426] px-2.5 py-1.5 rounded-lg border border-[#1E2942]">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: pl.cursor_color, opacity: online ? 1 : 0.35 }} />
                            <span className="text-[#E2E8F0] truncate font-medium">{pl.display_name}</span>
                          </div>
                          <span className="font-mono text-[10px] text-[#84CC16] shrink-0">{pl.pieces_placed}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Live Chat */}
                <div className="pv-card rounded-xl p-3 flex flex-col flex-1 min-h-[200px]">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5 mb-2">
                    <MessageSquare className="w-3.5 h-3.5 text-[#A78BFA]" /> Room Chat
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-1.5 mb-2 max-h-40 pr-1">
                    {chat.length === 0 ? (
                      <p className="text-[11px] text-[#64748B]">Say hi to your puzzle teammates!</p>
                    ) : (
                      chat.map((m) => (
                        <div key={m.id} className="text-[11px] bg-[#0D1324] rounded-lg px-2.5 py-1.5">
                          <span className="font-bold mr-1.5" style={{ color: m.sender_color }}>
                            {m.sender_name}:
                          </span>
                          <span className="text-[#E2E8F0]">{m.message}</span>
                        </div>
                      ))
                    )}
                  </div>
                  <form onSubmit={handleSendChat} className="flex gap-1.5">
                    <input
                      value={chatText}
                      onChange={(e) => setChatText(e.target.value)}
                      placeholder="Message room..."
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-[#0D1324] border border-[#26324E] text-xs text-white focus:outline-none focus:border-[#8B5CF6]"
                    />
                    <button type="submit" className="p-2 rounded-lg bg-[#8B5CF6] text-white cursor-pointer" aria-label="Send message">
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </form>
                </div>
              </>
            )}
          </aside>
        )}
      </div>
    </div>
  )
}
