import type { PuzzleCategory, PuzzleDef } from '../types/game'

export const PUZZLE_CATEGORIES: PuzzleCategory[] = [
  'Nature',
  'Animals',
  'Architecture',
  'Art',
  'Food',
  'Travel',
  'Space',
  'Abstract',
  'Community Creations',
]

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`
}

// High-resolution original procedural vector artworks (800x600) — instant load, zero external hotlink risk!
const ARTWORKS = {
  aurora: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0B132B"/>
          <stop offset="55%" stop-color="#1C2541"/>
          <stop offset="100%" stop-color="#2D1E5F"/>
        </linearGradient>
        <linearGradient id="aur1" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stop-color="#84CC16" stop-opacity="0"/>
          <stop offset="35%" stop-color="#22D3EE" stop-opacity="0.85"/>
          <stop offset="65%" stop-color="#8B5CF6" stop-opacity="0.8"/>
          <stop offset="100%" stop-color="#EC4899" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="lake" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#1E3A5F"/>
          <stop offset="100%" stop-color="#090D16"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#sky)"/>
      <circle cx="120" cy="80" r="2" fill="#fff"/><circle cx="240" cy="50" r="1.5" fill="#fff"/>
      <circle cx="380" cy="110" r="2.2" fill="#e0f2fe"/><circle cx="540" cy="65" r="2" fill="#fff"/>
      <circle cx="680" cy="95" r="1.8" fill="#fef08a"/><circle cx="740" cy="150" r="2" fill="#fff"/>
      <circle cx="60" cy="180" r="1.5" fill="#fff"/><circle cx="470" cy="40" r="1.6" fill="#fff"/>
      <circle cx="640" cy="145" r="46" fill="#FEF3C7" opacity="0.92"/>
      <path d="M-20 260 Q180 110 380 220 T820 140 L820 290 Q580 190 360 310 T-20 340 Z" fill="url(#aur1)"/>
      <path d="M-20 190 Q240 60 460 180 T820 90 L820 180 Q580 230 360 220 T-20 270 Z" fill="url(#aur1)" opacity="0.55"/>
      <polygon points="0,420 130,270 260,390 410,235 550,380 690,260 800,370 800,440 0,440" fill="#131B33"/>
      <polygon points="130,270 165,310 132,300 105,318" fill="#38BDF8" opacity="0.35"/>
      <polygon points="410,235 452,290 412,276 376,294" fill="#A78BFA" opacity="0.4"/>
      <polygon points="690,260 725,305 692,292 658,312" fill="#38BDF8" opacity="0.32"/>
      <rect y="430" width="800" height="170" fill="url(#lake)"/>
      <path d="M120 460 Q320 440 520 475 T760 460" stroke="#22D3EE" stroke-width="18" opacity="0.22" fill="none"/>
      <path d="M60 515 Q280 490 480 530 T780 510" stroke="#8B5CF6" stroke-width="22" opacity="0.25" fill="none"/>
      <polygon points="45,455 62,380 79,455" fill="#090D16"/><polygon points="75,455 96,355 117,455" fill="#090D16"/>
      <polygon points="700,460 724,365 748,460" fill="#090D16"/><polygon points="742,460 760,395 778,460" fill="#090D16"/>
    </svg>
  `),
  fox: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#1E1B4B"/>
          <stop offset="50%" stop-color="#312E81"/>
          <stop offset="100%" stop-color="#0F172A"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#bg)"/>
      <circle cx="400" cy="300" r="210" fill="#FB923C" opacity="0.16"/>
      <circle cx="400" cy="300" r="155" fill="#F59E0B" opacity="0.14"/>
      <polygon points="100,600 220,380 340,600" fill="#1E293B"/>
      <polygon points="480,600 610,360 740,600" fill="#1E293B"/>
      <!-- Geometric Neon Fox -->
      <polygon points="400,250 265,120 245,305" fill="#EA580C"/>
      <polygon points="400,250 535,120 555,305" fill="#F97316"/>
      <polygon points="282,165 268,262 340,248" fill="#FFF7ED" opacity="0.88"/>
      <polygon points="518,165 532,262 460,248" fill="#FFF7ED" opacity="0.88"/>
      <polygon points="245,305 400,250 400,455" fill="#FB923C"/>
      <polygon points="555,305 400,250 400,455" fill="#EA580C"/>
      <polygon points="245,305 335,380 400,455" fill="#FFEDD5"/>
      <polygon points="555,305 465,380 400,455" fill="#FED7AA"/>
      <polygon points="365,425 435,425 400,468" fill="#0F172A"/>
      <polygon points="325,310 368,332 332,342" fill="#0F172A"/>
      <polygon points="475,310 432,332 468,342" fill="#0F172A"/>
      <circle cx="348" cy="328" r="5" fill="#38BDF8"/>
      <circle cx="452" cy="328" r="5" fill="#38BDF8"/>
      <circle cx="140" cy="140" r="6" fill="#84CC16"/><circle cx="660" cy="170" r="8" fill="#38BDF8"/>
      <circle cx="180" cy="480" r="5" fill="#A78BFA"/><circle cx="650" cy="490" r="7" fill="#FB923C"/>
    </svg>
  `),
  cyberCity: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="csky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#090D16"/>
          <stop offset="60%" stop-color="#2E1065"/>
          <stop offset="100%" stop-color="#F97316"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#csky)"/>
      <circle cx="400" cy="320" r="130" fill="#FB923C"/>
      <rect x="0" y="340" width="800" height="8" fill="#2E1065"/>
      <rect x="0" y="362" width="800" height="10" fill="#2E1065"/>
      <rect x="0" y="388" width="800" height="12" fill="#2E1065"/>
      <rect x="40" y="210" width="95" height="390" fill="#0F172A" stroke="#38BDF8" stroke-width="2"/>
      <rect x="150" y="130" width="110" height="470" fill="#111827" stroke="#8B5CF6" stroke-width="2"/>
      <rect x="275" y="250" width="85" height="350" fill="#0B1120" stroke="#FB923C" stroke-width="2"/>
      <rect x="450" y="170" width="115" height="430" fill="#0F172A" stroke="#84CC16" stroke-width="2"/>
      <rect x="580" y="95" width="105" height="505" fill="#111827" stroke="#38BDF8" stroke-width="2"/>
      <rect x="700" y="230" width="85" height="370" fill="#0B1120" stroke="#EC4899" stroke-width="2"/>
      <!-- Glowing windows -->
      <rect x="172" y="160" width="22" height="14" fill="#38BDF8"/><rect x="210" y="160" width="22" height="14" fill="#FB923C"/>
      <rect x="172" y="195" width="22" height="14" fill="#8B5CF6"/><rect x="210" y="230" width="22" height="14" fill="#84CC16"/>
      <rect x="602" y="130" width="24" height="14" fill="#FDE047"/><rect x="640" y="165" width="24" height="14" fill="#38BDF8"/>
      <rect x="475" y="210" width="22" height="14" fill="#84CC16"/><rect x="515" y="245" width="22" height="14" fill="#38BDF8"/>
      <rect x="60" y="245" width="18" height="12" fill="#38BDF8"/><rect x="92" y="280" width="18" height="12" fill="#EC4899"/>
      <polygon points="0,500 800,500 800,600 0,600" fill="#090D16" opacity="0.88"/>
      <line x1="0" y1="535" x2="800" y2="535" stroke="#8B5CF6" stroke-width="2"/>
      <line x1="0" y1="570" x2="800" y2="570" stroke="#38BDF8" stroke-width="2"/>
    </svg>
  `),
  abstractPrism: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#0F172A"/>
      <polygon points="0,0 420,0 240,340 0,250" fill="#8B5CF6"/>
      <polygon points="420,0 800,0 800,260 510,280" fill="#38BDF8"/>
      <polygon points="240,340 510,280 800,600 320,600" fill="#FB923C"/>
      <polygon points="0,250 240,340 320,600 0,600" fill="#1E293B"/>
      <polygon points="510,280 800,260 800,600" fill="#84CC16"/>
      <circle cx="400" cy="300" r="145" fill="#090D16" stroke="#F8FAFC" stroke-width="10"/>
      <circle cx="400" cy="300" r="95" fill="none" stroke="#38BDF8" stroke-width="18"/>
      <circle cx="400" cy="300" r="46" fill="#FACC15"/>
      <polygon points="290,115 360,210 210,210" fill="#EC4899" opacity="0.88"/>
      <circle cx="660" cy="140" r="58" fill="#FEF08A" opacity="0.9"/>
      <circle cx="140" cy="460" r="64" fill="#22D3EE" opacity="0.8"/>
    </svg>
  `),
  cosmicNebula: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <defs>
        <radialGradient id="neb1" cx="35%" cy="40%" r="55%">
          <stop offset="0%" stop-color="#8B5CF6" stop-opacity="0.95"/>
          <stop offset="50%" stop-color="#1E1B4B" stop-opacity="0.6"/>
          <stop offset="100%" stop-color="#050814"/>
        </radialGradient>
        <radialGradient id="neb2" cx="72%" cy="62%" r="48%">
          <stop offset="0%" stop-color="#38BDF8" stop-opacity="0.8"/>
          <stop offset="50%" stop-color="#0EA5E9" stop-opacity="0.25"/>
          <stop offset="100%" stop-color="#050814" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill="#050814"/>
      <rect width="800" height="600" fill="url(#neb1)"/>
      <rect width="800" height="600" fill="url(#neb2)"/>
      <!-- Ringed Planet -->
      <ellipse cx="420" cy="300" rx="235" ry="52" transform="rotate(-18 420 300)" fill="none" stroke="#FB923C" stroke-width="24" opacity="0.8"/>
      <circle cx="420" cy="300" r="118" fill="#4C1D95"/>
      <path d="M312 270 Q420 315 528 265" stroke="#38BDF8" stroke-width="18" fill="none" opacity="0.7"/>
      <path d="M308 320 Q420 365 530 310" stroke="#EC4899" stroke-width="14" fill="none" opacity="0.65"/>
      <path d="M198 370 Q420 330 642 230" stroke="#FDE047" stroke-width="12" fill="none"/>
      <circle cx="150" cy="120" r="34" fill="#84CC16"/>
      <circle cx="670" cy="130" r="18" fill="#F43F5E"/>
      <circle cx="95" cy="460" r="3" fill="#fff"/><circle cx="240" cy="95" r="2.5" fill="#fff"/>
      <circle cx="620" cy="480" r="3" fill="#fff"/><circle cx="725" cy="390" r="2.5" fill="#fff"/>
      <circle cx="510" cy="85" r="2.8" fill="#fde047"/><circle cx="205" cy="520" r="2.2" fill="#38bdf8"/>
    </svg>
  `),
  ramenNight: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#171326"/>
      <circle cx="400" cy="310" r="245" fill="#FB923C" opacity="0.16"/>
      <!-- Counter Mat -->
      <rect x="60" y="420" width="680" height="140" rx="28" fill="#2A1F3D" stroke="#F59E0B" stroke-width="4"/>
      <!-- Bowl -->
      <path d="M180 280 H620 C605 425 515 480 400 480 C285 480 195 425 180 280Z" fill="#E11D48" stroke="#FFF1F2" stroke-width="8"/>
      <ellipse cx="400" cy="280" rx="220" ry="68" fill="#92400E" stroke="#FDE68A" stroke-width="8"/>
      <!-- Broth & Noodles -->
      <ellipse cx="400" cy="282" rx="196" ry="52" fill="#D97706"/>
      <path d="M250 280 Q320 245 390 280 T540 280" stroke="#FEF08A" stroke-width="12" fill="none" stroke-linecap="round"/>
      <path d="M265 302 Q335 270 405 302 T530 296" stroke="#FDE047" stroke-width="11" fill="none" stroke-linecap="round"/>
      <!-- Egg -->
      <ellipse cx="305" cy="260" rx="44" ry="30" fill="#FFFBEB"/>
      <circle cx="305" cy="262" r="18" fill="#FB923C"/>
      <!-- Narutomaki -->
      <circle cx="490" cy="256" r="30" fill="#FFFFFF" stroke="#EC4899" stroke-width="5"/>
      <circle cx="490" cy="256" r="14" fill="none" stroke="#EC4899" stroke-width="5"/>
      <!-- Scallions -->
      <circle cx="410" cy="242" r="10" fill="#84CC16"/><circle cx="436" cy="252" r="9" fill="#65A30D"/>
      <circle cx="382" cy="262" r="10" fill="#84CC16"/>
      <!-- Chopsticks -->
      <line x1="200" y1="165" x2="650" y2="210" stroke="#FDE68A" stroke-width="12" stroke-linecap="round"/>
      <line x1="210" y1="140" x2="660" y2="195" stroke="#F59E0B" stroke-width="11" stroke-linecap="round"/>
      <!-- Lanterns -->
      <circle cx="110" cy="110" r="46" fill="#FB923C"/><circle cx="690" cy="115" r="42" fill="#EF4444"/>
      <path d="M360 175 Q340 130 370 95" stroke="#E2E8F0" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.5"/>
      <path d="M430 165 Q450 115 420 80" stroke="#E2E8F0" stroke-width="8" fill="none" stroke-linecap="round" opacity="0.45"/>
    </svg>
  `),
  coastalTrain: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="ts" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#0EA5E9"/>
          <stop offset="55%" stop-color="#38BDF8"/>
          <stop offset="100%" stop-color="#FDE68A"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#ts)"/>
      <circle cx="620" cy="150" r="78" fill="#FEF08A"/>
      <ellipse cx="180" cy="130" rx="85" ry="28" fill="#fff" opacity="0.9"/>
      <ellipse cx="440" cy="110" rx="68" ry="24" fill="#fff" opacity="0.85"/>
      <!-- Sea -->
      <rect y="330" width="800" height="270" fill="#0369A1"/>
      <path d="M0 370 Q200 350 400 375 T800 365" stroke="#7DD3FC" stroke-width="10" fill="none" opacity="0.6"/>
      <!-- Island -->
      <path d="M0 330 Q180 215 350 330Z" fill="#0F766E"/>
      <!-- Viaduct -->
      <rect y="395" width="800" height="36" fill="#334155"/>
      <path d="M60 600 V431 A55 55 0 0 1 170 431 V600" fill="#0369A1"/>
      <path d="M260 600 V431 A55 55 0 0 1 370 431 V600" fill="#0369A1"/>
      <path d="M460 600 V431 A55 55 0 0 1 570 431 V600" fill="#0369A1"/>
      <path d="M660 600 V431 A55 55 0 0 1 770 431 V600" fill="#0369A1"/>
      <!-- Vibrant Express Train -->
      <rect x="80" y="332" width="230" height="62" rx="14" fill="#F97316"/>
      <rect x="322" y="332" width="230" height="62" rx="14" fill="#8B5CF6"/>
      <rect x="564" y="332" width="160" height="62" rx="18" fill="#84CC16"/>
      <rect x="108" y="346" width="38" height="24" rx="5" fill="#E0F2FE"/>
      <rect x="158" y="346" width="38" height="24" rx="5" fill="#E0F2FE"/>
      <rect x="208" y="346" width="38" height="24" rx="5" fill="#E0F2FE"/>
      <rect x="350" y="346" width="38" height="24" rx="5" fill="#E0F2FE"/>
      <rect x="400" y="346" width="38" height="24" rx="5" fill="#E0F2FE"/>
      <rect x="450" y="346" width="38" height="24" rx="5" fill="#E0F2FE"/>
      <rect x="595" y="346" width="46" height="24" rx="5" fill="#E0F2FE"/>
      <rect x="655" y="346" width="46" height="24" rx="5" fill="#FEF08A"/>
    </svg>
  `),
  popArt: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#18181B"/>
      <rect width="400" height="300" fill="#8B5CF6"/>
      <rect x="400" width="400" height="300" fill="#FB923C"/>
      <rect y="300" width="400" height="300" fill="#38BDF8"/>
      <rect x="400" y="300" width="400" height="300" fill="#84CC16"/>
      <circle cx="200" cy="150" r="105" fill="#FDE047"/>
      <polygon points="600,45 710,245 490,245" fill="#111827"/>
      <rect x="105" y="355" width="190" height="190" rx="28" transform="rotate(14 200 450)" fill="#EC4899"/>
      <circle cx="600" cy="450" r="105" fill="#0F172A"/>
      <circle cx="600" cy="450" r="56" fill="#F8FAFC"/>
      <circle cx="200" cy="150" r="44" fill="#0F172A"/>
    </svg>
  `),
  portalTower: svgToDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <rect width="800" height="600" fill="#0F172A"/>
      <circle cx="400" cy="290" r="240" fill="#38BDF8" opacity="0.16"/>
      <circle cx="400" cy="290" r="180" fill="#8B5CF6" opacity="0.26"/>
      <circle cx="400" cy="290" r="122" fill="#090D16" stroke="#38BDF8" stroke-width="10"/>
      <circle cx="400" cy="290" r="88" fill="none" stroke="#84CC16" stroke-width="6" stroke-dasharray="20 12"/>
      <path d="M220 600 L330 330 L400 280 L470 330 L580 600Z" fill="#1E293B" stroke="#8B5CF6" stroke-width="4"/>
      <path d="M360 600 V430 A40 40 0 0 1 440 430 V600" fill="#FB923C"/>
      <polygon points="80,600 180,260 280,600" fill="#111827"/>
      <polygon points="520,600 620,250 720,600" fill="#111827"/>
      <circle cx="400" cy="290" r="28" fill="#FEF08A"/>
    </svg>
  `),
}

export const GALLERY_PUZZLES: PuzzleDef[] = [
  {
    id: 'gal_aurora',
    title: 'Aurora Over Obsidian Peaks',
    description: 'Glowing cyan and violet northern lights mirrored across an alpine lake.',
    category: 'Nature',
    difficulty: 'Medium',
    pieceCount: 25,
    imageUrl: ARTWORKS.aurora,
    creatorName: 'Playverse Studio',
    plays: 18420,
    createdAt: '2026-12-01',
  },
  {
    id: 'gal_fox',
    title: 'Geometric Ember Fox',
    description: 'A crisp angular woodland fox glowing against midnight indigo peaks.',
    category: 'Animals',
    difficulty: 'Easy',
    pieceCount: 16,
    imageUrl: ARTWORKS.fox,
    creatorName: 'Playverse Studio',
    plays: 15290,
    createdAt: '2026-12-04',
  },
  {
    id: 'gal_cybercity',
    title: 'Synthwave Skyline',
    description: 'Neon-lit towers framed by a blazing amber sunset and grid horizon.',
    category: 'Architecture',
    difficulty: 'Medium',
    pieceCount: 50,
    imageUrl: ARTWORKS.cyberCity,
    creatorName: 'Playverse Studio',
    plays: 22100,
    createdAt: '2026-12-07',
  },
  {
    id: 'gal_popart',
    title: 'Chromatic Quartet',
    description: 'Bold Bauhaus-inspired geometric shapes in electric purple, blue, orange, and lime.',
    category: 'Art',
    difficulty: 'Easy',
    pieceCount: 9,
    imageUrl: ARTWORKS.popArt,
    creatorName: 'Playverse Studio',
    plays: 9840,
    createdAt: '2026-12-10',
  },
  {
    id: 'gal_ramen',
    title: 'Midnight Ramen Counter',
    description: 'Steaming broth, golden egg, narutomaki, and glowing alleyway lanterns.',
    category: 'Food',
    difficulty: 'Medium',
    pieceCount: 25,
    imageUrl: ARTWORKS.ramenNight,
    creatorName: 'Playverse Studio',
    plays: 13670,
    createdAt: '2026-12-12',
  },
  {
    id: 'gal_train',
    title: 'Coastal Express Viaduct',
    description: 'A vibrant express train sweeping over sunlit ocean arches.',
    category: 'Travel',
    difficulty: 'Hard',
    pieceCount: 50,
    imageUrl: ARTWORKS.coastalTrain,
    creatorName: 'Playverse Studio',
    plays: 16890,
    createdAt: '2026-12-14',
  },
  {
    id: 'gal_cosmos',
    title: 'Ringed Violet Nebula',
    description: 'A Saturn-like neon world suspended inside an electric starfield.',
    category: 'Space',
    difficulty: 'Hard',
    pieceCount: 100,
    imageUrl: ARTWORKS.cosmicNebula,
    creatorName: 'Playverse Studio',
    plays: 24500,
    createdAt: '2026-12-18',
  },
  {
    id: 'gal_prism',
    title: 'Prism Resonance',
    description: 'Intersecting razor-sharp triangles wrapped around a glowing solar ring.',
    category: 'Abstract',
    difficulty: 'Easy',
    pieceCount: 16,
    imageUrl: ARTWORKS.abstractPrism,
    creatorName: 'Playverse Studio',
    plays: 11200,
    createdAt: '2026-12-20',
  },
  {
    id: 'gal_portal',
    title: 'Portal Spire (Community Pick)',
    description: 'A luminous gateway built over obsidian ridges — fan-favorite co-op room map.',
    category: 'Community Creations',
    difficulty: 'Expert',
    pieceCount: 100,
    imageUrl: ARTWORKS.portalTower,
    creatorName: 'NovaPilot',
    plays: 19300,
    createdAt: '2026-12-24',
  },
]

export function getPuzzleOfTheDay(dateKey: string): PuzzleDef {
  let hash = 0
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) | 0
  }
  return GALLERY_PUZZLES[Math.abs(hash) % GALLERY_PUZZLES.length]
}
