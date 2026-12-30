import type { SuspectId } from '../../../data/mysteryData'

export function SuspectPortrait({
  id,
  size = 84,
}: {
  id: SuspectId | 'evelyn'
  size?: number
}) {
  if (id === 'evelyn') {
    return (
      <svg width={size} height={size} viewBox="0 0 100 100" className="rounded-2xl shrink-0" fill="none">
        <rect width="100" height="100" rx="22" fill="#EDE4FA" />
        <circle cx="50" cy="40" r="24" fill="#6B5387" />
        <path d="M22 92C24 72 34 62 50 62C66 62 76 72 78 92H22Z" fill="#7D5FA3" stroke="#4D376B" strokeWidth="2.5" />
        <ellipse cx="50" cy="46" rx="17" ry="19" fill="#FDE5D6" stroke="#785348" strokeWidth="2" />
        {/* Vintage wavy bun */}
        <path d="M31 44C32 25 68 25 69 44C62 34 38 34 31 44Z" fill="#A090B5" />
        <circle cx="50" cy="20" r="9" fill="#A090B5" />
        {/* Pearl necklace */}
        <path d="M38 66Q50 74 62 66" stroke="#FFFDFB" strokeWidth="4" strokeDasharray="0.1 6" strokeLinecap="round" />
        <circle cx="44" cy="46" r="2" fill="#4B3B59" />
        <circle cx="56" cy="46" r="2" fill="#4B3B59" />
        <path d="M45 55Q50 58 55 55" stroke="#B5657E" strokeWidth="2" strokeLinecap="round" />
      </svg>
    )
  }

  switch (id) {
    case 'julian':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className="rounded-2xl shrink-0" fill="none">
          <rect width="100" height="100" rx="22" fill="#EFE9FF" />
          {/* Charcoal suit */}
          <path d="M18 96C20 72 32 62 50 62C68 62 80 72 82 96H18Z" fill="#464159" stroke="#2D283B" strokeWidth="2.2" />
          <path d="M42 62L50 82L58 62" fill="#FFFDFB" />
          <path d="M48 64L50 79L52 64" fill="#9A72D1" />
          {/* Brass cuff sparkle badge */}
          <circle cx="31" cy="83" r="4" fill="#F2C86B" />
          {/* Face */}
          <rect x="44" y="55" width="12" height="12" rx="4" fill="#F5D2BF" />
          <ellipse cx="50" cy="43" rx="17" ry="19" fill="#F9DAC8" stroke="#7A5645" strokeWidth="2" />
          {/* Slicked dark hair */}
          <path d="M32 42C30 22 70 18 69 42C64 31 44 28 32 42Z" fill="#3B2F4A" />
          <path d="M40 39L47 41M53 41L60 39" stroke="#3B2F4A" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="44" cy="45" r="2.2" fill="#362C42" />
          <circle cx="56" cy="45" r="2.2" fill="#362C42" />
          {/* Smirk */}
          <path d="M44 54Q51 57 57 52" stroke="#9C6052" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )

    case 'clara':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className="rounded-2xl shrink-0" fill="none">
          <rect width="100" height="100" rx="22" fill="#FFE5EF" />
          {/* Soft pink artist sweater */}
          <path d="M20 96C22 73 34 63 50 63C66 63 78 73 80 96H20Z" fill="#F08CB2" stroke="#9C4166" strokeWidth="2.2" />
          <path d="M41 64Q50 72 59 64" fill="#FFFDFB" />
          {/* Auburn bob hair back */}
          <path d="M27 54C26 24 74 24 73 54C73 61 68 64 64 62H36C32 64 27 61 27 54Z" fill="#A65A42" />
          {/* Face */}
          <ellipse cx="50" cy="45" rx="16.5" ry="18" fill="#FDE5D7" stroke="#855C4C" strokeWidth="2" />
          {/* Bangs */}
          <path d="M33 41C35 28 65 26 67 41C60 34 48 33 33 41Z" fill="#B5654B" />
          {/* Beret */}
          <ellipse cx="45" cy="24" rx="18" ry="7" transform="rotate(-12 45 24)" fill="#8B63BA" stroke="#533778" strokeWidth="1.8" />
          <circle cx="43" cy="46" r="2.2" fill="#4B3442" />
          <circle cx="57" cy="46" r="2.2" fill="#4B3442" />
          <ellipse cx="39" cy="51" rx="3.5" ry="2" fill="#F79CB7" opacity="0.7" />
          <ellipse cx="61" cy="51" rx="3.5" ry="2" fill="#F79CB7" opacity="0.7" />
          <path d="M46 54Q50 56 54 54" stroke="#B55B73" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )

    case 'arthur':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className="rounded-2xl shrink-0" fill="none">
          <rect width="100" height="100" rx="22" fill="#E1F2FF" />
          {/* Tweed coat */}
          <path d="M18 96C20 72 32 62 50 62C68 62 80 72 82 96H18Z" fill="#5A82A8" stroke="#365573" strokeWidth="2.2" />
          <path d="M41 62L50 84L59 62" fill="#FFFDFB" />
          <path d="M44 65L50 70L56 65L50 76L44 65Z" fill="#C9738F" />
          {/* Neck + Face */}
          <rect x="44" y="56" width="12" height="10" rx="4" fill="#F2CEB8" />
          <ellipse cx="50" cy="44" rx="17" ry="18.5" fill="#F6D5C0" stroke="#7A5B4B" strokeWidth="2" />
          {/* Silver hair */}
          <path d="M32 42C30 22 70 22 68 42C62 32 38 32 32 42Z" fill="#B5BDC7" />
          {/* Round glasses */}
          <circle cx="42" cy="45" r="5.5" stroke="#485B6E" strokeWidth="2" fill="#FFFFFF" fillOpacity="0.4" />
          <circle cx="58" cy="45" r="5.5" stroke="#485B6E" strokeWidth="2" fill="#FFFFFF" fillOpacity="0.4" />
          <line x1="47.5" y1="45" x2="52.5" y2="45" stroke="#485B6E" strokeWidth="2" />
          <circle cx="42" cy="45" r="1.8" fill="#324152" />
          <circle cx="58" cy="45" r="1.8" fill="#324152" />
          {/* Neat mustache */}
          <path d="M42 54Q46 51 50 53Q54 51 58 54" stroke="#8C96A1" strokeWidth="3" strokeLinecap="round" />
        </svg>
      )

    case 'margot':
      return (
        <svg width={size} height={size} viewBox="0 0 100 100" className="rounded-2xl shrink-0" fill="none">
          <rect width="100" height="100" rx="22" fill="#DDF6EC" />
          {/* Emerald scarf & jacket */}
          <path d="M19 96C21 72 34 62 50 62C66 62 79 72 81 96H19Z" fill="#46967B" stroke="#28634F" strokeWidth="2.2" />
          <path d="M36 62Q50 76 64 62L60 72Q50 82 40 72Z" fill="#FFE6A8" stroke="#B58B2E" strokeWidth="1.6" />
          {/* Wavy dark hair */}
          <path d="M26 56C25 22 75 22 74 56C74 68 64 66 62 60H38C36 66 26 68 26 56Z" fill="#322C3B" />
          <ellipse cx="50" cy="44" rx="16" ry="18" fill="#FBE0CE" stroke="#7A5648" strokeWidth="2" />
          {/* Side part */}
          <path d="M33 41C38 25 63 26 67 42C59 31 44 30 33 41Z" fill="#322C3B" />
          {/* Poised eyes */}
          <path d="M39 43L46 44M54 44L61 43" stroke="#322C3B" strokeWidth="1.9" strokeLinecap="round" />
          <circle cx="43" cy="46.5" r="2" fill="#2A2433" />
          <circle cx="57" cy="46.5" r="2" fill="#2A2433" />
          <path d="M46 54Q50 56 54 53" stroke="#B84B6E" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="33" cy="52" r="2.2" fill="#FFD66B" />
          <circle cx="67" cy="52" r="2.2" fill="#FFD66B" />
        </svg>
      )
  }
}
