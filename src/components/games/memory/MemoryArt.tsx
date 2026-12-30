export interface MemoryIconDef {
  id: string
  label: string
  bg: string
}

export const MEMORY_ICONS: MemoryIconDef[] = [
  { id: 'berry', label: 'Strawberry', bg: '#FFE8F0' },
  { id: 'moon', label: 'Moon', bg: '#EFE8FF' },
  { id: 'bow', label: 'Ribbon Bow', bg: '#FFE2EC' },
  { id: 'tea', label: 'Teacup', bg: '#E3F6EE' },
  { id: 'tulip', label: 'Tulip', bg: '#F2ECFF' },
  { id: 'cloud', label: 'Cloud', bg: '#E4F3FF' },
  { id: 'butterfly', label: 'Butterfly', bg: '#FFF0FA' },
  { id: 'macaron', label: 'Macaron', bg: '#FFF5DA' },
  { id: 'yarn', label: 'Yarn Ball', bg: '#E6F1FF' },
  { id: 'key', label: 'Brass Key', bg: '#FFF4CE' },
  { id: 'letter', label: 'Love Letter', bg: '#FFEBF0' },
  { id: 'gem', label: 'Crystal', bg: '#E5F8F6' },
]

export function MemoryArtwork({ id }: { id: string }) {
  switch (id) {
    case 'berry':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-13 sm:h-13" fill="none">
          <path d="M32 14C20 14 14 23 16 34C18 46 27 54 32 54C37 54 46 46 48 34C50 23 44 14 32 14Z" fill="#FF85AC" stroke="#9E3B5C" strokeWidth="2.4" />
          <path d="M22 18L27 11L32 17L37 11L42 18Q32 22 22 18Z" fill="#8CD6B4" stroke="#2D785C" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="26" cy="30" r="1.8" fill="#FFF3C4" />
          <circle cx="38" cy="30" r="1.8" fill="#FFF3C4" />
          <circle cx="32" cy="37" r="1.8" fill="#FFF3C4" />
          <circle cx="27" cy="43" r="1.6" fill="#FFF3C4" />
          <circle cx="37" cy="43" r="1.6" fill="#FFF3C4" />
        </svg>
      )
    case 'moon':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-13 sm:h-13" fill="none">
          <path d="M38 12A20 20 0 1 0 52 44A16 16 0 1 1 38 12Z" fill="#FFE699" stroke="#B5851E" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M46 16L48 21L53 23L48 25L46 30L44 25L39 23L44 21L46 16Z" fill="#B69BF2" />
          <circle cx="39" cy="36" r="1.8" fill="#D9A844" />
        </svg>
      )
    case 'bow':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-13 sm:h-13" fill="none">
          <path d="M26 30L14 50L22 46L26 53L30 34" fill="#FFA8C8" stroke="#9E4266" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M38 30L50 50L42 46L38 53L34 34" fill="#FFA8C8" stroke="#9E4266" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M32 28C22 14 8 18 11 29C14 39 26 36 32 28Z" fill="#FF8FB8" stroke="#9E4266" strokeWidth="2.4" />
          <path d="M32 28C42 14 56 18 53 29C50 39 38 36 32 28Z" fill="#FF8FB8" stroke="#9E4266" strokeWidth="2.4" />
          <circle cx="32" cy="28" r="6" fill="#FFE8A3" stroke="#9E4266" strokeWidth="2.2" />
        </svg>
      )
    case 'tea':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-13 sm:h-13" fill="none">
          <ellipse cx="30" cy="49" rx="20" ry="5" fill="#BEEAD7" stroke="#36876B" strokeWidth="2.2" />
          <path d="M44 28C52 28 52 39 44 39" stroke="#36876B" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M16 25H44V35C44 43 38 47 30 47C22 47 16 43 16 35V25Z" fill="#FFFDFB" stroke="#36876B" strokeWidth="2.4" />
          <path d="M24 18C24 14 27 14 27 10M33 19C33 15 36 15 36 11" stroke="#9EDAC1" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M26 35L30 31L34 35L30 39L26 35Z" fill="#FF9FC2" />
        </svg>
      )
    case 'tulip':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-13 sm:h-13" fill="none">
          <path d="M32 34V54" stroke="#479C79" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M32 48C23 48 18 42 19 36C25 36 30 41 32 48Z" fill="#8CD6B4" stroke="#327A5E" strokeWidth="2" />
          <path d="M32 48C41 48 46 42 45 36C39 36 34 41 32 48Z" fill="#8CD6B4" stroke="#327A5E" strokeWidth="2" />
          <path d="M19 22C19 14 25 18 27 22L32 10L37 22C39 18 45 14 45 22C45 31 39 36 32 36C25 36 19 31 19 22Z" fill="#C9B3FA" stroke="#684EA3" strokeWidth="2.4" strokeLinejoin="round" />
        </svg>
      )
    case 'cloud':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-13 sm:h-13" fill="none">
          <path d="M18 44H46C51 44 55 40 55 35C55 30 51 26 46 26C45 18 39 14 32 14C25 14 19 19 19 26C13 26 9 30 9 35C9 40 13 44 18 44Z" fill="#FFFFFF" stroke="#5B95C9" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="26" cy="32" r="2.2" fill="#4A6B8A" />
          <circle cx="38" cy="32" r="2.2" fill="#4A6B8A" />
          <path d="M29 36Q32 39 35 36" stroke="#4A6B8A" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="22" cy="36" rx="3" ry="1.8" fill="#FFABC7" opacity="0.7" />
          <ellipse cx="42" cy="36" rx="3" ry="1.8" fill="#FFABC7" opacity="0.7" />
        </svg>
      )
    case 'butterfly':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-13 sm:h-13" fill="none">
          <ellipse cx="21" cy="24" rx="12" ry="10" transform="rotate(-20 21 24)" fill="#F9B8D0" stroke="#9C456B" strokeWidth="2.2" />
          <ellipse cx="43" cy="24" rx="12" ry="10" transform="rotate(20 43 24)" fill="#F9B8D0" stroke="#9C456B" strokeWidth="2.2" />
          <ellipse cx="22" cy="40" rx="9" ry="8" transform="rotate(20 22 40)" fill="#CFC1FA" stroke="#684EA3" strokeWidth="2.2" />
          <ellipse cx="42" cy="40" rx="9" ry="8" transform="rotate(-20 42 40)" fill="#CFC1FA" stroke="#684EA3" strokeWidth="2.2" />
          <rect x="29" y="18" width="6" height="28" rx="3" fill="#5D4678" />
          <path d="M30 18Q26 11 22 12M34 18Q38 11 42 12" stroke="#5D4678" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )
    case 'macaron':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-13 sm:h-13" fill="none">
          <path d="M12 28C12 18 21 14 32 14C43 14 52 18 52 28H12Z" fill="#FFD6E7" stroke="#A64E74" strokeWidth="2.4" />
          <rect x="10" y="28" width="44" height="9" rx="4.5" fill="#FFF7D6" stroke="#C49A3A" strokeWidth="2" />
          <path d="M12 37H52C52 46 43 50 32 50C21 50 12 46 12 37Z" fill="#C8B6FA" stroke="#664EA3" strokeWidth="2.4" />
          <path d="M21 22Q26 18 33 18" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      )
    case 'yarn':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-13 sm:h-13" fill="none">
          <circle cx="32" cy="32" r="19" fill="#9FD2FF" stroke="#3D76AA" strokeWidth="2.4" />
          <path d="M17 24C27 28 37 22 48 28M14 34C26 38 38 32 50 38M22 46C30 40 38 42 46 22" stroke="#3D76AA" strokeWidth="2" strokeLinecap="round" />
          <path d="M46 45C52 48 54 55 44 55" stroke="#3D76AA" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      )
    case 'key':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-13 sm:h-13" fill="none">
          <g transform="rotate(-35 32 32)">
            <circle cx="21" cy="32" r="10" fill="#FFE699" stroke="#9C711B" strokeWidth="2.6" />
            <circle cx="21" cy="32" r="4" fill="#FFFDFB" stroke="#9C711B" strokeWidth="2" />
            <rect x="30" y="29" width="23" height="6" rx="3" fill="#FFE699" stroke="#9C711B" strokeWidth="2.4" />
            <rect x="42" y="35" width="4" height="8" rx="1.5" fill="#FFE699" stroke="#9C711B" strokeWidth="2" />
            <rect x="49" y="35" width="4" height="6" rx="1.5" fill="#FFE699" stroke="#9C711B" strokeWidth="2" />
          </g>
        </svg>
      )
    case 'letter':
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-13 sm:h-13" fill="none">
          <rect x="10" y="18" width="44" height="30" rx="7" fill="#FFFDFB" stroke="#B5577D" strokeWidth="2.4" />
          <path d="M12 20L32 36L52 20" stroke="#B5577D" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M32 39C26 35 25 29 29 28C31 27.5 32 30 32 30C32 30 33 27.5 35 28C39 29 38 35 32 39Z" fill="#FF85AC" />
        </svg>
      )
    default:
      return (
        <svg viewBox="0 0 64 64" className="w-11 h-11 sm:w-13 sm:h-13" fill="none">
          <polygon points="32,10 52,26 32,54 12,26" fill="#A5E6DD" stroke="#2D8276" strokeWidth="2.4" strokeLinejoin="round" />
          <polyline points="12,26 52,26" stroke="#2D8276" strokeWidth="2" />
          <polyline points="22,26 32,10 42,26 32,54 22,26" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" opacity="0.7" />
        </svg>
      )
  }
}
