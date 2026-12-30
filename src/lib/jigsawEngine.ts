import type { PuzzlePieceCount } from '../types/game'

export interface EdgePattern {
  top: number // 0 = flat, 1 = tab out, -1 = blank in
  right: number
  bottom: number
  left: number
}

export interface JigsawPieceState {
  index: number
  row: number
  col: number
  edges: EdgePattern
  x: number // board coords (top-left of inner cell rectangle)
  y: number
  targetX: number
  targetY: number
  rotation: number // 0, 90, 180, 270
  isPlaced: boolean
  groupId: number
  placedBy?: string
}

export function getGridDimensions(pieceCount: PuzzlePieceCount): { rows: number; cols: number } {
  switch (pieceCount) {
    case 9: return { rows: 3, cols: 3 }
    case 16: return { rows: 4, cols: 4 }
    case 25: return { rows: 5, cols: 5 }
    case 50: return { rows: 5, cols: 10 }
    case 100: return { rows: 10, cols: 10 }
    case 200: return { rows: 10, cols: 20 }
    case 500: return { rows: 20, cols: 25 }
  }
}

// Deterministic seeded PRNG so all multiplayer clients generate IDENTICAL piece tabs!
function mulberry32(seed: number) {
  let a = seed >>> 0
  return function () {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function buildInitialPieces(
  pieceCount: PuzzlePieceCount,
  boardWidth: number,
  boardHeight: number,
  seed: number,
  allowRotation = false
): { pieces: JigsawPieceState[]; rows: number; cols: number; pieceW: number; pieceH: number } {
  const { rows, cols } = getGridDimensions(pieceCount)
  const pieceW = boardWidth / cols
  const pieceH = boardHeight / rows
  const rng = mulberry32(seed)

  // Generate shared internal horizontal & vertical edges
  const hEdges: number[][] = Array.from({ length: rows + 1 }, () => Array(cols).fill(0))
  const vEdges: number[][] = Array.from({ length: rows }, () => Array(cols + 1).fill(0))

  for (let r = 1; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      hEdges[r][c] = rng() > 0.5 ? 1 : -1
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 1; c < cols; c++) {
      vEdges[r][c] = rng() > 0.5 ? 1 : -1
    }
  }

  const pieces: JigsawPieceState[] = []
  let idx = 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const targetX = c * pieceW
      const targetY = r * pieceH
      // Scatter neatly around the tray perimeter outside the main frame
      const side = idx % 4
      let sx = 0
      let sy = 0
      if (side === 0) {
        sx = -pieceW * 1.4 - rng() * 140
        sy = rng() * Math.max(40, boardHeight - pieceH)
      } else if (side === 1) {
        sx = boardWidth + 32 + rng() * 140
        sy = rng() * Math.max(40, boardHeight - pieceH)
      } else if (side === 2) {
        sx = rng() * Math.max(40, boardWidth - pieceW)
        sy = boardHeight + 28 + rng() * 120
      } else {
        sx = rng() * Math.max(40, boardWidth - pieceW)
        sy = -pieceH * 1.25 - rng() * 90
      }

      pieces.push({
        index: idx,
        row: r,
        col: c,
        edges: {
          top: -hEdges[r][c],
          right: vEdges[r][c + 1],
          bottom: hEdges[r + 1][c],
          left: -vEdges[r][c],
        },
        x: Math.round(sx),
        y: Math.round(sy),
        targetX,
        targetY,
        rotation: allowRotation ? [0, 90, 180, 270][Math.floor(rng() * 4)] : 0,
        isPlaced: false,
        groupId: idx,
      })
      idx++
    }
  }

  return { pieces, rows, cols, pieceW, pieceH }
}

export function isEdgePiece(piece: JigsawPieceState): boolean {
  return piece.edges.top === 0 || piece.edges.right === 0 || piece.edges.bottom === 0 || piece.edges.left === 0
}

/**
 * Traces a classic interlocking cubic Bézier jigsaw tab along a directed segment (x1,y1)->(x2,y2).
 * dir = 0 flat, 1 tab outward, -1 blank inward.
 */
function traceEdge(
  ctx: CanvasRenderingContext2D | Path2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  dir: number
) {
  if (dir === 0) {
    ctx.lineTo(x2, y2)
    return
  }
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  const ux = dx / len
  const uy = dy / len
  // Normal pointing "outward" to the left of directed edge (x1->x2) in clockwise board space
  const nx = uy * dir
  const ny = -ux * dir
  const tabSize = Math.min(len * 0.22, len * 0.24)

  const pt = (t: number, n: number): [number, number] => [
    x1 + dx * t + nx * n * tabSize,
    y1 + dy * t + ny * n * tabSize,
  ]

  // Classic jigsaw neck + bulbous rounded head
  const [p1x, p1y] = pt(0.35, 0)
  const [c1x, c1y] = pt(0.41, 0)
  const [c2x, c2y] = pt(0.38, 0.34)
  const [p2x, p2y] = pt(0.37, 0.56)

  const [c3x, c3y] = pt(0.35, 1.05)
  const [c4x, c4y] = pt(0.65, 1.05)
  const [p3x, p3y] = pt(0.63, 0.56)

  const [c5x, c5y] = pt(0.62, 0.34)
  const [c6x, c6y] = pt(0.59, 0)
  const [p4x, p4y] = pt(0.65, 0)

  ctx.lineTo(p1x, p1y)
  ctx.bezierCurveTo(c1x, c1y, c2x, c2y, p2x, p2y)
  ctx.bezierCurveTo(c3x, c3y, c4x, c4y, p3x, p3y)
  ctx.bezierCurveTo(c5x, c5y, c6x, c6y, p4x, p4y)
  ctx.lineTo(x2, y2)
}

export function buildPiecePath2D(w: number, h: number, edges: EdgePattern): Path2D {
  const path = new Path2D()
  path.moveTo(0, 0)
  traceEdge(path, 0, 0, w, 0, edges.top)
  traceEdge(path, w, 0, w, h, edges.right)
  traceEdge(path, w, h, 0, h, edges.bottom)
  traceEdge(path, 0, h, 0, 0, edges.left)
  path.closePath()
  return path
}

export function cropImageToDataUrl(
  img: HTMLImageElement,
  zoom: number,
  offsetX: number, // -1..1
  offsetY: number, // -1..1
  outWidth = 960,
  outHeight = 720
): string {
  const canvas = document.createElement('canvas')
  canvas.width = outWidth
  canvas.height = outHeight
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#0F172A'
  ctx.fillRect(0, 0, outWidth, outHeight)

  const imgRatio = img.naturalWidth / img.naturalHeight
  const outRatio = outWidth / outHeight
  let drawW = outWidth
  let drawH = outHeight
  if (imgRatio > outRatio) {
    drawH = outHeight * zoom
    drawW = drawH * imgRatio
  } else {
    drawW = outWidth * zoom
    drawH = drawW / imgRatio
  }
  const maxPanX = Math.max(0, (drawW - outWidth) / 2)
  const maxPanY = Math.max(0, (drawH - outHeight) / 2)
  const dx = (outWidth - drawW) / 2 - offsetX * maxPanX
  const dy = (outHeight - drawH) / 2 - offsetY * maxPanY

  ctx.drawImage(img, dx, dy, drawW, drawH)
  return canvas.toDataURL('image/jpeg', 0.88)
}
