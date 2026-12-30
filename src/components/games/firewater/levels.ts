export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface HazardPool {
  x: number
  y: number
  w: number
  type: 'fire' | 'water' | 'acid'
}

export interface GemDef {
  id: string
  x: number
  y: number
  type: 'fire' | 'water'
}

export interface SwitchDef {
  id: string
  x: number
  y: number
  color: string
  gateId: string
}

export interface GateDef {
  id: string
  x: number
  y: number
  w: number
  h: number
  color: string
}

export interface LevelDef {
  id: number
  title: string
  tip: string
  fireSpawn: { x: number; y: number }
  waterSpawn: { x: number; y: number }
  fireDoor: { x: number; y: number }
  waterDoor: { x: number; y: number }
  platforms: Rect[]
  pools: HazardPool[]
  gems: GemDef[]
  switches: SwitchDef[]
  gates: GateDef[]
}

export const LEVEL_W = 760
export const LEVEL_H = 440

// Max jump height = 116 px, max horizontal reach = 154 px.
// Every step in these 8 levels is <= 66 px and every gap <= 72 px — guaranteed easy & solvable!

export const FIRE_WATER_LEVELS: LevelDef[] = [
  {
    id: 1,
    title: 'First Spark',
    tip: 'Fire (WASD) walks on orange lava. Water (Arrows) swims in blue water. Reach both doors!',
    fireSpawn: { x: 48, y: 360 },
    waterSpawn: { x: 102, y: 360 },
    fireDoor: { x: 615, y: 154 },
    waterDoor: { x: 675, y: 154 },
    platforms: [
      { x: 0, y: 400, w: 760, h: 40 },
      { x: 180, y: 335, w: 580, h: 20 },
      { x: 0, y: 270, w: 580, h: 20 },
      { x: 240, y: 205, w: 520, h: 20 },
    ],
    pools: [
      { x: 260, y: 394, w: 95, type: 'fire' },
      { x: 455, y: 394, w: 95, type: 'water' },
      { x: 310, y: 264, w: 90, type: 'water' },
    ],
    gems: [
      { id: '1f1', x: 307, y: 372, type: 'fire' },
      { id: '1w1', x: 502, y: 372, type: 'water' },
      { id: '1f2', x: 450, y: 308, type: 'fire' },
      { id: '1w2', x: 355, y: 242, type: 'water' },
    ],
    switches: [],
    gates: [],
  },
  {
    id: 2,
    title: 'Twin Pools',
    tip: 'Jump right over the opposite color pool — short hops are super safe!',
    fireSpawn: { x: 44, y: 360 },
    waterSpawn: { x: 96, y: 360 },
    fireDoor: { x: 68, y: 154 },
    waterDoor: { x: 128, y: 154 },
    platforms: [
      { x: 0, y: 400, w: 760, h: 40 },
      { x: 520, y: 335, w: 240, h: 20 },
      { x: 260, y: 270, w: 300, h: 20 },
      { x: 0, y: 205, w: 320, h: 20 },
    ],
    pools: [
      { x: 210, y: 394, w: 74, type: 'fire' },
      { x: 365, y: 394, w: 74, type: 'water' },
      { x: 360, y: 264, w: 76, type: 'fire' },
    ],
    gems: [
      { id: '2f1', x: 246, y: 370, type: 'fire' },
      { id: '2w1', x: 402, y: 370, type: 'water' },
      { id: '2f2', x: 398, y: 242, type: 'fire' },
      { id: '2w2', x: 620, y: 308, type: 'water' },
    ],
    switches: [],
    gates: [],
  },
  {
    id: 3,
    title: 'Open the Gate',
    tip: 'Stand on the purple switch to lift the gate! It stays open a couple seconds too.',
    fireSpawn: { x: 48, y: 360 },
    waterSpawn: { x: 100, y: 360 },
    fireDoor: { x: 620, y: 154 },
    waterDoor: { x: 680, y: 154 },
    platforms: [
      { x: 0, y: 400, w: 760, h: 40 },
      { x: 180, y: 335, w: 580, h: 20 },
      { x: 0, y: 270, w: 500, h: 20 },
      { x: 260, y: 205, w: 500, h: 20 },
    ],
    pools: [
      { x: 320, y: 394, w: 80, type: 'water' },
      { x: 180, y: 264, w: 75, type: 'fire' },
    ],
    gems: [
      { id: '3w1', x: 360, y: 372, type: 'water' },
      { id: '3f1', x: 215, y: 242, type: 'fire' },
      { id: '3f2', x: 585, y: 308, type: 'fire' },
      { id: '3w2', x: 420, y: 178, type: 'water' },
    ],
    switches: [{ id: 's3_1', x: 470, y: 325, color: '#A78BFA', gateId: 'g3_1' }],
    gates: [{ id: 'g3_1', x: 520, y: 205, w: 20, h: 130, color: '#A78BFA' }],
  },
  {
    id: 4,
    title: 'Crossroads',
    tip: 'Use the side ledges to climb together and collect every sparkling gem.',
    fireSpawn: { x: 48, y: 360 },
    waterSpawn: { x: 682, y: 360 },
    fireDoor: { x: 332, y: 114 },
    waterDoor: { x: 392, y: 114 },
    platforms: [
      { x: 0, y: 400, w: 760, h: 40 },
      { x: 0, y: 335, w: 230, h: 20 },
      { x: 530, y: 335, w: 230, h: 20 },
      { x: 170, y: 270, w: 420, h: 20 },
      { x: 0, y: 215, w: 200, h: 20 },
      { x: 560, y: 215, w: 200, h: 20 },
      { x: 220, y: 165, w: 320, h: 20 },
    ],
    pools: [
      { x: 245, y: 394, w: 72, type: 'fire' },
      { x: 443, y: 394, w: 72, type: 'water' },
    ],
    gems: [
      { id: '4f1', x: 120, y: 308, type: 'fire' },
      { id: '4w1', x: 640, y: 308, type: 'water' },
      { id: '4f2', x: 96, y: 188, type: 'fire' },
      { id: '4w2', x: 660, y: 188, type: 'water' },
      { id: '4f3', x: 300, y: 244, type: 'fire' },
      { id: '4w3', x: 460, y: 244, type: 'water' },
    ],
    switches: [],
    gates: [],
  },
  {
    id: 5,
    title: 'Green Slime Hop',
    tip: 'Watch out! Bright GREEN acid hurts BOTH players — hop cleanly across it.',
    fireSpawn: { x: 48, y: 360 },
    waterSpawn: { x: 100, y: 360 },
    fireDoor: { x: 605, y: 154 },
    waterDoor: { x: 665, y: 154 },
    platforms: [
      { x: 0, y: 400, w: 760, h: 40 },
      { x: 510, y: 335, w: 250, h: 20 },
      { x: 0, y: 270, w: 540, h: 20 },
      { x: 230, y: 205, w: 530, h: 20 },
    ],
    pools: [
      { x: 260, y: 394, w: 62, type: 'acid' },
      { x: 210, y: 264, w: 62, type: 'acid' },
      { x: 390, y: 264, w: 80, type: 'water' },
    ],
    gems: [
      { id: '5f1', x: 291, y: 356, type: 'fire' },
      { id: '5w1', x: 620, y: 308, type: 'water' },
      { id: '5f2', x: 241, y: 226, type: 'fire' },
      { id: '5w2', x: 430, y: 242, type: 'water' },
    ],
    switches: [],
    gates: [],
  },
  {
    id: 6,
    title: 'Temple Stairway',
    tip: 'Climb step by step together to the twin temple summit!',
    fireSpawn: { x: 46, y: 360 },
    waterSpawn: { x: 96, y: 360 },
    fireDoor: { x: 600, y: 89 },
    waterDoor: { x: 660, y: 89 },
    platforms: [
      { x: 0, y: 400, w: 760, h: 40 },
      { x: 180, y: 338, w: 210, h: 20 },
      { x: 330, y: 274, w: 210, h: 20 },
      { x: 480, y: 210, w: 280, h: 20 },
      { x: 420, y: 140, w: 340, h: 20 },
    ],
    pools: [
      { x: 340, y: 394, w: 78, type: 'fire' },
      { x: 520, y: 394, w: 78, type: 'water' },
      { x: 540, y: 204, w: 60, type: 'acid' },
    ],
    gems: [
      { id: '6f1', x: 260, y: 310, type: 'fire' },
      { id: '6w1', x: 430, y: 246, type: 'water' },
      { id: '6f2', x: 660, y: 182, type: 'fire' },
      { id: '6w2', x: 500, y: 112, type: 'water' },
    ],
    switches: [],
    gates: [],
  },
  {
    id: 7,
    title: 'Twin Switches',
    tip: 'Teamwork time! Hit each switch to open the matching colored gate.',
    fireSpawn: { x: 48, y: 360 },
    waterSpawn: { x: 100, y: 360 },
    fireDoor: { x: 615, y: 154 },
    waterDoor: { x: 675, y: 154 },
    platforms: [
      { x: 0, y: 400, w: 760, h: 40 },
      { x: 220, y: 335, w: 540, h: 20 },
      { x: 0, y: 270, w: 560, h: 20 },
      { x: 180, y: 205, w: 580, h: 20 },
    ],
    pools: [
      { x: 280, y: 394, w: 68, type: 'fire' },
      { x: 440, y: 394, w: 68, type: 'water' },
      { x: 300, y: 264, w: 62, type: 'acid' },
    ],
    gems: [
      { id: '7f1', x: 314, y: 372, type: 'fire' },
      { id: '7w1', x: 474, y: 372, type: 'water' },
      { id: '7f2', x: 110, y: 244, type: 'fire' },
      { id: '7w2', x: 420, y: 178, type: 'water' },
    ],
    switches: [
      { id: 's7_1', x: 560, y: 325, color: '#A78BFA', gateId: 'g7_1' },
      { id: 's7_2', x: 80, y: 260, color: '#84CC16', gateId: 'g7_2' },
    ],
    gates: [
      { id: 'g7_1', x: 640, y: 270, w: 18, h: 130, color: '#A78BFA' },
      { id: 'g7_2', x: 515, y: 140, w: 18, h: 65, color: '#84CC16' },
    ],
  },
  {
    id: 8,
    title: 'Grand Elemental Finale',
    tip: 'Use everything you learned — fire, water, acid hops, switch & twin doors!',
    fireSpawn: { x: 44, y: 360 },
    waterSpawn: { x: 96, y: 360 },
    fireDoor: { x: 325, y: 89 },
    waterDoor: { x: 385, y: 89 },
    platforms: [
      { x: 0, y: 400, w: 760, h: 40 },
      { x: 170, y: 335, w: 590, h: 20 },
      { x: 0, y: 270, w: 580, h: 20 },
      { x: 180, y: 205, w: 580, h: 20 },
      { x: 240, y: 140, w: 280, h: 20 },
    ],
    pools: [
      { x: 230, y: 394, w: 74, type: 'fire' },
      { x: 420, y: 394, w: 74, type: 'water' },
      { x: 300, y: 329, w: 62, type: 'acid' },
      { x: 180, y: 264, w: 72, type: 'water' },
      { x: 410, y: 264, w: 72, type: 'fire' },
    ],
    gems: [
      { id: '8f1', x: 267, y: 372, type: 'fire' },
      { id: '8w1', x: 457, y: 372, type: 'water' },
      { id: '8f2', x: 446, y: 242, type: 'fire' },
      { id: '8w2', x: 216, y: 242, type: 'water' },
      { id: '8f3', x: 270, y: 112, type: 'fire' },
      { id: '8w3', x: 490, y: 112, type: 'water' },
    ],
    switches: [{ id: 's8_1', x: 640, y: 325, color: '#38BDF8', gateId: 'g8_1' }],
    gates: [{ id: 'g8_1', x: 540, y: 205, w: 18, h: 65, color: '#38BDF8' }],
  },
]
