import type { GameId } from '../../types/game'

export function GameThumbnail({ gameId, className = '' }: { gameId: GameId; className?: string }) {
  switch (gameId) {
    case 'jigsaw':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#0D1224" />
          <circle cx="95" cy="60" r="95" fill="#8B5CF6" opacity="0.24" />
          <circle cx="290" cy="180" r="100" fill="#38BDF8" opacity="0.22" />
          {/* Interlocking glowing jigsaw pieces */}
          <g transform="translate(86 38)">
            <path d="M0 0H76V26C88 20 96 28 96 38C96 48 88 56 76 50V76H50C56 88 48 96 38 96C28 96 20 88 26 76H0V0Z" fill="#8B5CF6" stroke="#C4B5FD" strokeWidth="2.5" />
            <path d="M84 0H160V76H134C140 88 132 96 122 96C112 96 104 88 110 76H84V50C96 56 104 48 104 38C104 28 96 20 84 26V0Z" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="2.5" />
            <path d="M0 84H26C20 96 28 104 38 104C48 104 56 96 50 84H76V110C88 104 96 112 96 122C96 132 88 140 76 134V160H0V84Z" fill="#84CC16" stroke="#D9F99D" strokeWidth="2.5" />
            <g transform="translate(106 98) rotate(12)">
              <path d="M0 0H70V70H0V44C12 50 18 42 18 35C18 28 12 20 0 26V0Z" fill="#FB923C" stroke="#FED7AA" strokeWidth="2.5" />
            </g>
          </g>
        </svg>
      )

    case 'sudoku':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#0B1324" />
          <circle cx="290" cy="40" r="95" fill="#38BDF8" opacity="0.2" />
          <g transform="translate(100 32)">
            <rect width="156" height="156" rx="14" fill="#131D36" stroke="#38BDF8" strokeWidth="3" />
            {[52, 104].map((p) => (
              <g key={p}>
                <line x1={p} y1="0" x2={p} y2="156" stroke="#38BDF8" strokeWidth="2" opacity="0.55" />
                <line x1="0" y1={p} x2="156" y2={p} stroke="#38BDF8" strokeWidth="2" opacity="0.55" />
              </g>
            ))}
            {[
              { x: 26, y: 34, n: '9', c: '#F8FAFC' }, { x: 78, y: 34, n: '3', c: '#38BDF8' }, { x: 130, y: 34, n: '7', c: '#84CC16' },
              { x: 26, y: 86, n: '4', c: '#A78BFA' }, { x: 78, y: 86, n: '5', c: '#FB923C' }, { x: 130, y: 86, n: '1', c: '#F8FAFC' },
              { x: 26, y: 138, n: '2', c: '#38BDF8' }, { x: 78, y: 138, n: '8', c: '#F8FAFC' }, { x: 130, y: 138, n: '6', c: '#A78BFA' },
            ].map((cell) => (
              <text key={cell.n} x={cell.x} y={cell.y} textAnchor="middle" fill={cell.c} fontSize="24" fontWeight="800" fontFamily="Space Grotesk, sans-serif">
                {cell.n}
              </text>
            ))}
          </g>
        </svg>
      )

    case 'nonogram':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#0B1519" />
          <circle cx="80" cy="180" r="100" fill="#84CC16" opacity="0.18" />
          <g transform="translate(110 40)">
            {[
              [0, 1, 1, 1, 0],
              [1, 1, 0, 1, 1],
              [1, 1, 1, 1, 1],
              [0, 1, 1, 1, 0],
              [0, 0, 1, 0, 0],
            ].map((row, r) =>
              row.map((on, c) => (
                <rect
                  key={`${r}-${c}`}
                  x={c * 29}
                  y={r * 29}
                  width="25"
                  height="25"
                  rx="5"
                  fill={on ? (r < 2 ? '#84CC16' : '#2DD4BF') : '#16242B'}
                  stroke={on ? '#D9F99D' : '#263C47'}
                  strokeWidth="1.5"
                />
              ))
            )}
          </g>
        </svg>
      )

    case 'g2048':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#170E1A" />
          <circle cx="280" cy="170" r="110" fill="#FB923C" opacity="0.22" />
          <g transform="translate(70 32)">
            {[
              { x: 0, y: 0, v: '2048', bg: '#FB923C', fg: '#090D16' },
              { x: 112, y: 0, v: '512', bg: '#8B5CF6', fg: '#FFF' },
              { x: 0, y: 82, v: '256', bg: '#38BDF8', fg: '#090D16' },
              { x: 112, y: 82, v: '1024', bg: '#84CC16', fg: '#090D16' },
            ].map((t) => (
              <g key={t.v} transform={`translate(${t.x} ${t.y})`}>
                <rect width="102" height="72" rx="14" fill={t.bg} />
                <text x="51" y="45" textAnchor="middle" fill={t.fg} fontSize="26" fontWeight="800" fontFamily="Space Grotesk, sans-serif">
                  {t.v}
                </text>
              </g>
            ))}
          </g>
        </svg>
      )

    case 'cupcake':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#140D24" />
          <circle cx="180" cy="110" r="95" fill="#EC4899" opacity="0.2" />
          <g transform="translate(96 36)">
            {[0, 1, 2, 3].map((r) =>
              [0, 1, 2, 3].map((c) => {
                const hit = (r === 0 && c === 2) || (r === 1 && c === 0) || (r === 2 && c === 3) || (r === 3 && c === 1)
                return (
                  <g key={`${r}-${c}`} transform={`translate(${c * 43} ${r * 38})`}>
                    <rect width="37" height="32" rx="7" fill={hit ? '#2D173A' : '#192138'} stroke={hit ? '#EC4899' : '#2D3A5C'} strokeWidth="1.8" />
                    {hit && <circle cx="18.5" cy="16" r="8" fill="#EC4899" />}
                    {hit && <circle cx="18.5" cy="9" r="3" fill="#84CC16" />}
                  </g>
                )
              })
            )}
          </g>
        </svg>
      )

    case 'word':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#141021" />
          <circle cx="70" cy="60" r="90" fill="#F59E0B" opacity="0.2" />
          <g transform="translate(46 56)">
            {[
              { c: 'C', bg: '#84CC16', fg: '#090D16' },
              { c: 'R', bg: '#1E293B', fg: '#F8FAFC' },
              { c: 'Y', bg: '#FB923C', fg: '#090D16' },
              { c: 'P', bg: '#84CC16', fg: '#090D16' },
              { c: 'T', bg: '#8B5CF6', fg: '#FFF' },
            ].map((l, i) => (
              <g key={i} transform={`translate(${i * 55} ${i % 2 === 0 ? 0 : 8})`}>
                <rect width="48" height="54" rx="10" fill={l.bg} />
                <text x="24" y="36" textAnchor="middle" fill={l.fg} fontSize="24" fontWeight="800" fontFamily="Space Grotesk, sans-serif">
                  {l.c}
                </text>
              </g>
            ))}
          </g>
          <g transform="translate(74 128)">
            {['W', 'O', 'R', 'D'].map((ch, i) => (
              <g key={i} transform={`translate(${i * 55} 0)`}>
                <rect width="48" height="48" rx="10" fill="#182238" stroke="#38BDF8" strokeWidth="2" />
                <text x="24" y="32" textAnchor="middle" fill="#38BDF8" fontSize="22" fontWeight="800" fontFamily="Space Grotesk, sans-serif">
                  {ch}
                </text>
              </g>
            ))}
          </g>
        </svg>
      )

    case 'memory':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#0B1326" />
          <g transform="translate(62 42) rotate(-10)">
            <rect width="84" height="118" rx="12" fill="#1B2542" stroke="#38BDF8" strokeWidth="2.8" />
            <circle cx="42" cy="59" r="18" fill="#38BDF8" />
          </g>
          <g transform="translate(142 36) rotate(4)">
            <rect width="86" height="122" rx="12" fill="#231942" stroke="#8B5CF6" strokeWidth="2.8" />
            <polygon points="43,34 62,64 43,92 24,64" fill="#A78BFA" />
          </g>
          <g transform="translate(226 56) rotate(12)">
            <rect width="82" height="114" rx="12" fill="#1B2542" stroke="#84CC16" strokeWidth="2.8" />
            <path d="M41 38L54 68H28L41 38Z" fill="#84CC16" />
          </g>
        </svg>
      )

    case 'bubble':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#081624" />
          {[
            [68, 46, '#38BDF8'], [116, 46, '#8B5CF6'], [164, 46, '#38BDF8'], [212, 46, '#FB923C'], [260, 46, '#84CC16'], [308, 46, '#EC4899'],
            [92, 86, '#8B5CF6'], [140, 86, '#84CC16'], [188, 86, '#FB923C'], [236, 86, '#38BDF8'], [284, 86, '#8B5CF6'],
          ].map(([x, y, c], i) => (
            <g key={i}>
              <circle cx={x as number} cy={y as number} r="22" fill={c as string} />
              <circle cx={(x as number) - 7} cy={(y as number) - 7} r="5" fill="#fff" opacity="0.55" />
            </g>
          ))}
          <line x1="180" y1="198" x2="236" y2="108" stroke="#38BDF8" strokeWidth="3" strokeDasharray="8 6" />
          <circle cx="180" cy="194" r="18" fill="#84CC16" stroke="#fff" strokeWidth="2.5" />
        </svg>
      )

    case 'brick':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#0C1120" />
          {[0, 1, 2].map((r) =>
            [0, 1, 2, 3, 4].map((c) => (
              <rect
                key={`${r}-${c}`}
                x={32 + c * 60}
                y={28 + r * 24}
                width="52"
                height="16"
                rx="4"
                fill={['#FB923C', '#8B5CF6', '#38BDF8'][r]}
                opacity={r === 2 && c === 2 ? 0.15 : 0.95}
              />
            ))
          )}
          <circle cx="195" cy="138" r="10" fill="#84CC16" />
          <path d="M150 176L195 138" stroke="#84CC16" strokeWidth="2.5" strokeDasharray="5 5" opacity="0.6" />
          <rect x="115" y="182" width="130" height="14" rx="7" fill="url(#pad)" />
          <defs>
            <linearGradient id="pad" x1="115" y1="182" x2="245" y2="182" gradientUnits="userSpaceOnUse">
              <stop stopColor="#38BDF8" />
              <stop offset="1" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
        </svg>
      )

    case 'runner':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#09131C" />
          <circle cx="290" cy="60" r="46" fill="#FB923C" opacity="0.85" />
          <rect y="168" width="360" height="52" fill="#111C2E" />
          <line x1="0" y1="168" x2="360" y2="168" stroke="#84CC16" strokeWidth="3" />
          {/* Runner cyber silhouette */}
          <g transform="translate(88 98)">
            <circle cx="18" cy="10" r="10" fill="#38BDF8" />
            <path d="M16 20L6 44L24 48L14 68M24 48L36 62M14 28L34 34" stroke="#84CC16" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </g>
          {/* Neon barriers */}
          <rect x="220" y="128" width="24" height="40" rx="4" fill="#F43F5E" />
          <rect x="292" y="102" width="36" height="18" rx="6" fill="#8B5CF6" />
          <circle cx="185" cy="105" r="10" fill="#FACC15" />
        </svg>
      )

    case 'match3':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#130D24" />
          <g transform="translate(92 34)">
            {[
              ['#8B5CF6', '#38BDF8', '#FB923C', '#84CC16'],
              ['#EC4899', '#EC4899', '#EC4899', '#38BDF8'],
              ['#84CC16', '#FB923C', '#8B5CF6', '#FB923C'],
            ].map((row, r) =>
              row.map((c, col) => (
                <g key={`${r}-${col}`} transform={`translate(${col * 46} ${r * 48})`}>
                  <rect width="38" height="38" rx="9" fill="#1A223A" stroke={r === 1 && col < 3 ? '#FDE047' : '#2E3B5E'} strokeWidth="2" />
                  <polygon points="19,7 31,19 19,31 7,19" fill={c} />
                </g>
              ))
            )}
          </g>
        </svg>
      )

    case 'snake':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#0B1410" />
          <path d="M56 164H132V96H226V58H264" stroke="#84CC16" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="268" cy="54" r="5" fill="#090D16" />
          <circle cx="296" cy="144" r="14" fill="#FB923C" />
          <circle cx="292" cy="140" r="4" fill="#FEF08A" />
        </svg>
      )

    case 'flappy':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#0A1426" />
          <rect x="210" y="0" width="44" height="78" rx="6" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="2" />
          <rect x="210" y="146" width="44" height="74" rx="6" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="2" />
          <rect x="305" y="0" width="44" height="106" rx="6" fill="#8B5CF6" />
          <rect x="305" y="172" width="44" height="48" rx="6" fill="#8B5CF6" />
          {/* Original cyber-owl glider */}
          <g transform="translate(108 110)">
            <ellipse cx="0" cy="0" rx="26" ry="18" fill="#FB923C" stroke="#FED7AA" strokeWidth="2.5" />
            <path d="M-24 0L-42 -12L-34 8Z" fill="#84CC16" />
            <circle cx="11" cy="-4" r="5.5" fill="#090D16" />
            <circle cx="12.5" cy="-5.5" r="2" fill="#38BDF8" />
            <polygon points="24,-3 36,2 24,7" fill="#FACC15" />
          </g>
        </svg>
      )

    case 'detective':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#120F24" />
          <circle cx="290" cy="56" r="88" fill="#8B5CF6" opacity="0.22" />
          <path d="M36 200V116L94 74L152 116V200Z" fill="#1B1936" stroke="#A78BFA" strokeWidth="2.5" />
          <rect x="76" y="138" width="36" height="62" rx="18" fill="#FB923C" opacity="0.75" />
          <g transform="translate(198 76)">
            <line x1="56" y1="56" x2="96" y2="96" stroke="#FB923C" strokeWidth="12" strokeLinecap="round" />
            <circle cx="34" cy="34" r="34" fill="#38BDF8" fillOpacity="0.2" stroke="#38BDF8" strokeWidth="5" />
            <path d="M18 22C22 14 32 12 40 12" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
          </g>
        </svg>
      )

    case 'hidden':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#171222" />
          <rect x="28" y="28" width="304" height="164" rx="14" fill="#1E1830" stroke="#F59E0B" strokeWidth="2" opacity="0.75" />
          <circle cx="110" cy="96" r="46" fill="#F59E0B" opacity="0.2" />
          <path d="M88 124L112 72L136 124Z" fill="#FB923C" />
          <circle cx="235" cy="90" r="24" fill="none" stroke="#84CC16" strokeWidth="6" />
          <line x1="252" y1="108" x2="278" y2="136" stroke="#84CC16" strokeWidth="7" strokeLinecap="round" />
          <rect x="155" y="128" width="52" height="36" rx="8" fill="#8B5CF6" />
        </svg>
      )

    case 'escape':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#0B111F" />
          <circle cx="180" cy="110" r="95" fill="#F43F5E" opacity="0.16" />
          <rect x="108" y="28" width="144" height="164" rx="16" fill="#18223A" stroke="#38BDF8" strokeWidth="3.5" />
          <circle cx="180" cy="108" r="38" fill="#0B111F" stroke="#FB923C" strokeWidth="5" />
          <circle cx="180" cy="108" r="14" fill="#FB923C" />
          <rect x="166" y="120" width="28" height="28" rx="6" fill="#0B111F" />
          <circle cx="180" cy="130" r="5" fill="#38BDF8" />
        </svg>
      )

    case 'spot':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#0A1820" />
          <rect x="26" y="42" width="144" height="136" rx="12" fill="#142936" stroke="#2DD4BF" strokeWidth="2.5" />
          <rect x="190" y="42" width="144" height="136" rx="12" fill="#142936" stroke="#38BDF8" strokeWidth="2.5" />
          <circle cx="80" cy="96" r="22" fill="#FACC15" />
          <circle cx="244" cy="96" r="22" fill="#8B5CF6" />
          <circle cx="244" cy="96" r="30" fill="none" stroke="#F43F5E" strokeWidth="3" strokeDasharray="6 4" />
        </svg>
      )

    case 'cats':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#140F28" />
          <circle cx="180" cy="118" r="88" fill="#8B5CF6" opacity="0.24" />
          <ellipse cx="180" cy="128" rx="58" ry="38" fill="#FB923C" />
          <polygon points="136,102 146,72 168,94" fill="#FB923C" />
          <polygon points="190,94 212,72 222,102" fill="#FB923C" />
          <path d="M154 122Q162 128 170 122M186 122Q194 128 202 122" stroke="#090D16" strokeWidth="4" strokeLinecap="round" />
          <text x="242" y="64" fill="#38BDF8" fontSize="24" fontWeight="800" fontFamily="Space Grotesk, sans-serif">Zzz</text>
        </svg>
      )

    case 'tictactoe':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#0B1224" />
          <circle cx="95" cy="180" r="90" fill="#38BDF8" opacity="0.16" />
          <circle cx="280" cy="50" r="90" fill="#FB923C" opacity="0.16" />
          <g transform="translate(96 26)">
            <line x1="56" y1="0" x2="56" y2="168" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
            <line x1="112" y1="0" x2="112" y2="168" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
            <line x1="0" y1="56" x2="168" y2="56" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
            <line x1="0" y1="112" x2="168" y2="112" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
            {/* X's */}
            <path d="M14 14L42 42M42 14L14 42" stroke="#38BDF8" strokeWidth="8" strokeLinecap="round" />
            <path d="M70 70L98 98M98 70L70 98" stroke="#38BDF8" strokeWidth="8" strokeLinecap="round" />
            <path d="M126 126L154 154M154 126L126 154" stroke="#38BDF8" strokeWidth="8" strokeLinecap="round" />
            {/* O's */}
            <circle cx="140" cy="28" r="16" stroke="#FB923C" strokeWidth="7" />
            <circle cx="28" cy="140" r="16" stroke="#FB923C" strokeWidth="7" />
            {/* Win beam */}
            <line x1="8" y1="8" x2="160" y2="160" stroke="#84CC16" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
          </g>
        </svg>
      )

    case 'connect4':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#0B1326" />
          <rect x="66" y="28" width="228" height="164" rx="18" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="3" />
          {[0, 1, 2, 3].map((r) =>
            [0, 1, 2, 3, 4].map((c) => {
              const cx = 100 + c * 40
              const cy = 60 + r * 36
              let fill = '#090D16'
              if ((r === 3 && c < 3) || (r === 2 && c === 1)) fill = '#FB923C'
              if ((r === 3 && c === 3) || (r === 2 && c === 2) || (r === 1 && c === 2) || (r === 2 && c === 3)) fill = '#FACC15'
              return <circle key={`${r}-${c}`} cx={cx} cy={cy} r="13" fill={fill} />
            })
          )}
        </svg>
      )

    case 'hangman':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#120E24" />
          <g transform="translate(88 26)">
            <path d="M10 162H80M32 162V14H106V38" stroke="#8B5CF6" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="106" cy="58" r="18" stroke="#38BDF8" strokeWidth="5" />
            <line x1="106" y1="76" x2="106" y2="118" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />
            <path d="M84 96L106 86L128 96M88 144L106 118L124 144" stroke="#84CC16" strokeWidth="5" strokeLinecap="round" />
          </g>
          <g transform="translate(226 112)">
            {['W', '_', 'R', 'D'].map((ch, i) => (
              <g key={i} transform={`translate(${i * 26} 0)`}>
                <text x="10" y="0" textAnchor="middle" fill={ch === '_' ? '#475569' : '#FB923C'} fontSize="24" fontWeight="800" fontFamily="Space Grotesk, sans-serif">{ch}</text>
                <line x1="0" y1="8" x2="20" y2="8" stroke="#8B5CF6" strokeWidth="3" />
              </g>
            ))}
          </g>
        </svg>
      )

    case 'rps':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#140D20" />
          <circle cx="90" cy="110" r="46" fill="#EC4899" opacity="0.22" />
          <circle cx="180" cy="110" r="46" fill="#38BDF8" opacity="0.22" />
          <circle cx="270" cy="110" r="46" fill="#FACC15" opacity="0.22" />
          <circle cx="90" cy="110" r="32" fill="#1E293B" stroke="#EC4899" strokeWidth="4" />
          <text x="90" y="121" textAnchor="middle" fontSize="30">✊</text>
          <circle cx="180" cy="110" r="32" fill="#1E293B" stroke="#38BDF8" strokeWidth="4" />
          <text x="180" y="121" textAnchor="middle" fontSize="30">✋</text>
          <circle cx="270" cy="110" r="32" fill="#1E293B" stroke="#FACC15" strokeWidth="4" />
          <text x="270" y="121" textAnchor="middle" fontSize="30">✌️</text>
        </svg>
      )

    case 'simon':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#0B1020" />
          <g transform="translate(180 110)">
            <path d="M-8 -8L-8 -82A82 82 0 0 0 -82 -8Z" fill="#84CC16" />
            <path d="M8 -8L82 -8A82 82 0 0 0 8 -82Z" fill="#F43F5E" />
            <path d="M-8 8L-82 8A82 82 0 0 0 -8 82Z" fill="#FACC15" />
            <path d="M8 8L8 82A82 82 0 0 0 82 8Z" fill="#38BDF8" />
            <circle r="30" fill="#090D16" stroke="#334155" strokeWidth="5" />
            <text y="5" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="800" fontFamily="Space Grotesk, sans-serif">PLAY</text>
          </g>
        </svg>
      )

    case 'mole':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#16120B" />
          <circle cx="180" cy="110" r="95" fill="#FACC15" opacity="0.16" />
          {[100, 180, 260].map((cx, i) => (
            <g key={cx} transform={`translate(${cx} 152)`}>
              <ellipse rx="30" ry="12" fill="#090D16" stroke="#475569" strokeWidth="3" />
              {i !== 2 && (
                <g transform={i === 1 ? 'translate(0 -16)' : 'translate(0 -8)'}>
                  <path d="M-22 10V-14A22 22 0 0 1 22 -14V10Z" fill={i === 1 ? '#FACC15' : '#FB923C'} stroke="#090D16" strokeWidth="3" />
                  <circle cx="-7" cy="-16" r="3" fill="#090D16" />
                  <circle cx="7" cy="-16" r="3" fill="#090D16" />
                  <ellipse cx="0" cy="-9" rx="5" ry="3.5" fill="#EC4899" />
                </g>
              )}
            </g>
          ))}
          <text x="180" y="64" textAnchor="middle" fill="#FACC15" fontSize="18" fontWeight="800" fontFamily="Space Grotesk, sans-serif">BONK!</text>
        </svg>
      )

    case 'firewater':
      return (
        <svg viewBox="0 0 360 220" className={`w-full h-full object-cover ${className}`} fill="none">
          <rect width="360" height="220" fill="#0D1120" />
          <circle cx="95" cy="110" r="95" fill="#FB923C" opacity="0.24" />
          <circle cx="265" cy="110" r="95" fill="#38BDF8" opacity="0.24" />
          {/* Temple floor & pools */}
          <rect y="168" width="360" height="52" fill="#1E293B" />
          <rect x="44" y="164" width="102" height="10" rx="5" fill="#F97316" />
          <rect x="214" y="164" width="102" height="10" rx="5" fill="#38BDF8" />
          {/* Fire Character */}
          <g transform="translate(96 122)">
            <path d="M0 -34C18 -14 22 4 20 22C20 34 12 42 0 42C-12 42 -20 34 -20 22C-22 4 -14 -12 0 -34Z" fill="#FB923C" stroke="#FEF08A" strokeWidth="2.5" />
            <circle cx="-6" cy="14" r="3.5" fill="#090D16" />
            <circle cx="6" cy="14" r="3.5" fill="#090D16" />
          </g>
          {/* Water Character */}
          <g transform="translate(264 122)">
            <path d="M0 -32C14 -10 22 6 20 22C20 34 12 42 0 42C-12 42 -20 34 -20 22C-22 6 -14 -10 0 -32Z" fill="#38BDF8" stroke="#BAE6FD" strokeWidth="2.5" />
            <circle cx="-6" cy="14" r="3.5" fill="#090D16" />
            <circle cx="6" cy="14" r="3.5" fill="#090D16" />
          </g>
          {/* Floating Gems */}
          <polygon points="154,82 164,96 154,110 144,96" fill="#FB923C" />
          <polygon points="206,82 216,96 206,110 196,96" fill="#38BDF8" />
          <text x="180" y="42" textAnchor="middle" fill="#FFFFFF" fontSize="14" fontWeight="800" fontFamily="Space Grotesk, sans-serif">2P CO-OP</text>
        </svg>
      )
  }
}
