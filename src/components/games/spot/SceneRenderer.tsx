import type { SpotScene } from '../../../data/spotScenes'

interface SceneRendererProps {
  scene: SpotScene
  variant: 'original' | 'altered'
  foundIds: string[]
  hintId: string | null
  wrongMarks: { id: number; x: number; y: number }[]
  onSceneClick: (x: number, y: number) => void
}

export function SceneRenderer({
  scene,
  variant,
  foundIds,
  hintId,
  wrongMarks,
  onSceneClick,
}: SceneRendererProps) {
  const isAlt = variant === 'altered'

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const svg = e.currentTarget
    const rect = svg.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 420
    const y = ((e.clientY - rect.top) / rect.height) * 300
    onSceneClick(x, y)
  }

  return (
    <svg
      viewBox="0 0 420 300"
      onClick={handleSvgClick}
      className="w-full h-auto block cursor-crosshair select-none touch-manipulation"
    >
      {scene.id === 'tea_parlor' && (
        <g>
          {/* Wall & wainscoting */}
          <rect width="420" height="300" fill="#FFF2F6" />
          <rect y="190" width="420" height="110" fill="#FCE1EA" />
          <line x1="0" y1="190" x2="420" y2="190" stroke="#EAB8CA" strokeWidth="3" />
          {/* Pastel striped wallpaper */}
          {[40, 120, 200, 280, 360].map((x) => (
            <rect key={x} x={x} y="0" width="22" height="190" fill="#FFE7F0" opacity="0.65" />
          ))}

          {/* Window top-right */}
          <rect x="274" y="34" width="112" height="106" rx="16" fill="#DFF1FF" stroke="#B58FA8" strokeWidth="5" />
          <line x1="330" y1="34" x2="330" y2="140" stroke="#FFFDFB" strokeWidth="4" />
          <line x1="274" y1="88" x2="386" y2="88" stroke="#FFFDFB" strokeWidth="4" />
          {/* Clouds outside */}
          <ellipse cx="304" cy="64" rx="18" ry="8" fill="#FFFFFF" opacity="0.9" />
          {/* Curtains */}
          <path d="M270 30H292Q282 95 270 144Z" fill="#FFE3EE" stroke="#E49CB9" strokeWidth="2" />
          <path d="M390 30H368Q378 95 390 144Z" fill="#FFE3EE" stroke="#E49CB9" strokeWidth="2" />
          {/* DIFF 3: Window Bird (332, 84) */}
          {isAlt && (
            <g transform="translate(332 84)">
              <ellipse cx="0" cy="0" rx="11" ry="8" fill="#FFE184" stroke="#B07D20" strokeWidth="2" />
              <polygon points="10,-2 17,0 10,3" fill="#FF987A" />
              <circle cx="5" cy="-2" r="1.5" fill="#42333E" />
              <path d="M-8,-2Q-15,-9 -12,2" fill="#FFD35C" stroke="#B07D20" strokeWidth="1.5" />
            </g>
          )}

          {/* DIFF 1: Round Wall Clock (88, 76) */}
          <g transform="translate(88 76)">
            <circle r="30" fill="#FFFDFB" stroke="#C9B8F7" strokeWidth="5" />
            <circle r="24" fill="none" stroke="#EDE4FF" strokeWidth="2" />
            {[0, 90, 180, 270].map((deg) => (
              <circle
                key={deg}
                cx={Math.cos((deg * Math.PI) / 180) * 19}
                cy={Math.sin((deg * Math.PI) / 180) * 19}
                r="2"
                fill="#7E61B8"
              />
            ))}
            <line x1="0" y1="0" x2={isAlt ? -12 : 0} y2={isAlt ? -6 : -14} stroke="#5D468C" strokeWidth="3.2" strokeLinecap="round" />
            <line x1="0" y1="0" x2={isAlt ? 11 : 12} y2={isAlt ? -10 : 6} stroke="#E26D9D" strokeWidth="2.8" strokeLinecap="round" />
            <circle r="3" fill="#5D468C" />
          </g>

          {/* Hanging bunting */}
          <path d="M135 28Q205 62 270 30" stroke="#D1A6BF" strokeWidth="2" fill="none" />
          {[
            { x: 158, y: 39, c: '#FFE8A3' },
            { x: 192, y: 46, c: '#C9B8F7' },
            { x: 226, y: 44, c: '#B9EBD6' },
            { x: 254, y: 36, c: '#FFAEC9' },
          ].map((flag, i) => (
            <polygon key={i} points={`${flag.x - 10},${flag.y - 3} ${flag.x + 10},${flag.y - 3} ${flag.x},${flag.y + 16}`} fill={flag.c} />
          ))}

          {/* Wooden table */}
          <rect x="64" y="218" width="292" height="18" rx="9" fill="#EBD0B5" stroke="#B68B6B" strokeWidth="2.5" />
          <rect x="92" y="236" width="16" height="64" fill="#E0BE9C" stroke="#B68B6B" strokeWidth="2" />
          <rect x="312" y="236" width="16" height="64" fill="#E0BE9C" stroke="#B68B6B" strokeWidth="2" />

          {/* Teapot + DIFF 2: Heart emblem (162, 196) */}
          <g transform="translate(162 196)">
            <path d="M24 -4C36 -8 38 14 22 14" stroke="#5EA692" strokeWidth="5" fill="none" strokeLinecap="round" />
            <path d="M-24 6C-32 4 -36 -4 -34 -10" stroke="#5EA692" strokeWidth="6" fill="none" strokeLinecap="round" />
            <ellipse cx="0" cy="4" rx="26" ry="20" fill="#BFEBD9" stroke="#3E8A72" strokeWidth="2.5" />
            <ellipse cx="0" cy="-14" rx="14" ry="5" fill="#9EDAC2" stroke="#3E8A72" strokeWidth="2.2" />
            <circle cx="0" cy="-21" r="4" fill="#FFE8A3" stroke="#B38320" strokeWidth="1.8" />
            {/* Difference: Heart vs Star */}
            {isAlt ? (
              <path d="M0 11C-9 5 -10 -3 -5 -5C-2 -6 0 -3 0 -3C0 -3 2 -6 5 -5C10 -3 9 5 0 11Z" fill="#FF7CA6" />
            ) : (
              <circle cx="0" cy="3" r="5" fill="#FFE8A3" />
            )}
          </g>

          {/* Cake stand + DIFF 4: Missing cherry (266, 184) */}
          <g transform="translate(266 208)">
            <path d="M-12 10H12L6 -6H-6L-12 10Z" fill="#FFFDFB" stroke="#CFA1B8" strokeWidth="2" />
            <rect x="-42" y="-8" width="84" height="6" rx="3" fill="#FFFDFB" stroke="#CFA1B8" strokeWidth="2" />
            {/* Frosted cake */}
            <rect x="-26" y="-28" width="52" height="20" rx="6" fill="#FFE2EC" stroke="#B86284" strokeWidth="2" />
            <path d="M-26 -22Q-18 -14 -10 -22Q-2 -14 6 -22Q14 -14 26 -22V-28H-26Z" fill="#FFFFFF" />
            {!isAlt && (
              <g>
                <circle cx="0" cy="-32" r="6" fill="#FF5C8A" stroke="#9C2E52" strokeWidth="1.8" />
                <circle cx="-2" cy="-34" r="1.6" fill="#FFFFFF" />
              </g>
            )}
          </g>

          {/* Potted plant right corner + DIFF 5: Floating Starlight (368, 238) */}
          <g transform="translate(368 238)">
            <polygon points="-16,22 16,22 11,50 -11,50" fill="#F2BFA6" stroke="#B07157" strokeWidth="2" />
            <path d="M0 22Q-14 4 -10 -8Q0 2 0 22Z" fill="#8CD6B4" stroke="#368064" strokeWidth="1.8" />
            <path d="M0 22Q14 2 12 -12Q2 0 0 22Z" fill="#A6E3C7" stroke="#368064" strokeWidth="1.8" />
            {isAlt && (
              <circle cx="0" cy="-12" r="9" fill="#FF9FC2" stroke="#A6466C" strokeWidth="2" />
            )}
          </g>
        </g>
      )}

      {scene.id === 'bakery_window' && (
        <g>
          <rect width="420" height="300" fill="#FFF7E8" />
          <rect x="28" y="42" width="364" height="226" rx="18" fill="#FFFDFB" stroke="#E0B699" strokeWidth="4" />
          {/* Display shelves */}
          <rect x="86" y="168" width="248" height="10" rx="5" fill="#EAC6A6" />
          <rect x="86" y="232" width="248" height="10" rx="5" fill="#EAC6A6" />
          {/* Pastel glass tint */}
          <rect x="86" y="84" width="248" height="184" rx="10" fill="#E8F6FF" opacity="0.45" />

          {/* Awning + DIFF 1: middle stripe color (210, 48) */}
          {[0, 1, 2, 3, 4, 5, 6].map((i) => {
            const x = 18 + i * 55
            const isMiddle = i === 3
            const fill = isMiddle
              ? isAlt
                ? '#C8B6FA'
                : '#FFD1E2'
              : i % 2 === 0
              ? '#FFAEC9'
              : '#FFFDFB'
            return (
              <g key={i}>
                <rect x={x} y="16" width="55" height="38" fill={fill} stroke="#C987A1" strokeWidth="1.8" />
                <circle cx={x + 27.5} cy="54" r="27.5" fill={fill} stroke="#C987A1" strokeWidth="1.8" />
              </g>
            )
          })}

          {/* Hanging sign left + DIFF 2 (74, 126) */}
          <g transform="translate(74 126)">
            <line x1="0" y1="-34" x2="0" y2="-16" stroke="#A67A62" strokeWidth="2.5" />
            <circle cx="0" cy="0" r="20" fill="#FFF0C4" stroke="#B8872A" strokeWidth="2.5" />
            {isAlt ? (
              <path d="M0 -9L3 -2L10 -1L5 4L6 11L0 7L-6 11L-5 4L-10 -1L-3 -2Z" fill="#FF85AC" />
            ) : (
              <text x="0" y="5" textAnchor="middle" fill="#8C5D1B" fontSize="13" fontWeight="800">
                OPEN
              </text>
            )}
          </g>

          {/* Upper shelf pastries + DIFF 3: Missing Croissant (244, 158) */}
          <g transform="translate(148 156)">
            <rect x="-20" y="-12" width="40" height="24" rx="8" fill="#FFD39B" stroke="#A66D36" strokeWidth="2" />
            <line x1="-10" y1="-12" x2="-10" y2="12" stroke="#D99B5E" strokeWidth="2" />
            <line x1="10" y1="-12" x2="10" y2="12" stroke="#D99B5E" strokeWidth="2" />
          </g>
          {!isAlt && (
            <g transform="translate(244 158)">
              <path d="M-20 8C-16 -14 16 -14 20 8C8 0 -8 0 -20 8Z" fill="#F2B87A" stroke="#9C6028" strokeWidth="2" />
              <path d="M-8 -4L-5 4M8 -4L5 4" stroke="#9C6028" strokeWidth="1.8" />
            </g>
          )}

          {/* Lower shelf macaron stack + DIFF 4 (162, 222) */}
          <g transform="translate(162 222)">
            <rect x="-22" y="-2" width="44" height="10" rx="5" fill="#BFEBD9" stroke="#3E8A72" strokeWidth="1.8" />
            <rect x="-20" y="-14" width="40" height="10" rx="5" fill={isAlt ? '#FFF09E' : '#FFAEC9'} stroke="#A65578" strokeWidth="1.8" />
          </g>

          {/* Cake dome lower right */}
          <g transform="translate(268 214)">
            <rect x="-22" y="0" width="44" height="16" rx="4" fill="#E8D8FF" stroke="#7A5BA8" strokeWidth="2" />
            <path d="M-28 16A28 28 0 0 1 28 16Z" fill="#FFFFFF" fillOpacity="0.45" stroke="#8FBAD9" strokeWidth="2" />
          </g>

          {/* Right corner flower pot + DIFF 5 (356, 236) */}
          <g transform="translate(356 236)">
            <polygon points="-18,12 18,12 13,44 -13,44" fill="#E8B4B8" stroke="#9C5D68" strokeWidth="2" />
            <circle cx="-8" cy="2" r="9" fill="#FF9FC2" stroke="#A64B72" strokeWidth="1.8" />
            <circle cx="8" cy="2" r="9" fill={isAlt ? '#A8D8FF' : '#FFE8A3'} stroke="#667A9C" strokeWidth="1.8" />
          </g>
        </g>
      )}

      {scene.id === 'midnight_garden' && (
        <g>
          <rect width="420" height="300" fill="#2A2F5C" />
          <rect y="190" width="420" height="110" fill="#3B5B6E" />
          {/* Stars */}
          {[[40, 40], [160, 32], [270, 48], [375, 42], [340, 78], [130, 88]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r={i % 2 === 0 ? 2.5 : 1.8} fill="#FFF5C4" />
          ))}

          {/* Glass conservatory dome */}
          <path d="M90 190A120 120 0 0 1 330 190Z" fill="#B5E3F5" fillOpacity="0.22" stroke="#D5E8FA" strokeWidth="3" />
          <line x1="210" y1="70" x2="210" y2="190" stroke="#D5E8FA" strokeWidth="2" />
          <path d="M150 86Q160 140 150 190M270 86Q260 140 270 190" stroke="#D5E8FA" strokeWidth="2" fill="none" />

          {/* DIFF 1: Moon Crescent vs Full Moon (92, 58) */}
          <g transform="translate(92 58)">
            {isAlt ? (
              <circle r="20" fill="#FFE89E" />
            ) : (
              <path d="M6 -18A20 20 0 1 0 18 14A15 15 0 1 1 6 -18Z" fill="#FFE89E" />
            )}
          </g>

          {/* DIFF 3: Hanging lantern color (210, 96) */}
          <g transform="translate(210 96)">
            <line x1="0" y1="-26" x2="0" y2="-10" stroke="#E8E1FA" strokeWidth="2" />
            <rect x="-12" y="-10" width="24" height="28" rx="8" fill={isAlt ? '#FF9FC2' : '#FFE884'} stroke="#FFFFFF" strokeWidth="2" />
          </g>

          {/* Lavender bushes right + DIFF 2: Butterfly (318, 112) */}
          {[298, 320, 342].map((x, i) => (
            <g key={i}>
              <line x1={x} y1="190" x2={x} y2="132" stroke="#76C49E" strokeWidth="3" />
              <ellipse cx={x} cy="134" rx="7" ry="18" fill="#C9B3FA" />
            </g>
          ))}
          {isAlt && (
            <g transform="translate(318 112)">
              <ellipse cx="-7" cy="0" rx="7" ry="5" fill="#FF9FC2" />
              <ellipse cx="7" cy="0" rx="7" ry="5" fill="#FF9FC2" />
              <rect x="-2" y="-6" width="4" height="12" rx="2" fill="#433059" />
            </g>
          )}

          {/* Pond + DIFF 4: Lily Flower (146, 246) */}
          <ellipse cx="164" cy="248" rx="92" ry="30" fill="#7AC7E8" stroke="#CBEBF9" strokeWidth="3" />
          <ellipse cx="146" cy="246" rx="18" ry="8" fill="#76C99E" />
          {!isAlt && (
            <circle cx="146" cy="244" r="7" fill="#FF9FC2" stroke="#FFFDFB" strokeWidth="1.5" />
          )}

          {/* Tulips right + DIFF 5 (344, 224) */}
          {[320, 344, 368].map((x, i) => {
            if (isAlt && i === 1) return null
            return (
              <g key={i} transform={`translate(${x} 230)`}>
                <line x1="0" y1="0" x2="0" y2="34" stroke="#7AD1A6" strokeWidth="3" />
                <circle cx="0" cy="-4" r="10" fill={i % 2 === 0 ? '#FFAEC9' : '#FFE8A3'} />
              </g>
            )
          })}
        </g>
      )}

      {scene.id === 'cat_cafe' && (
        <g>
          <rect width="420" height="300" fill="#FDF1F9" />
          <rect y="206" width="420" height="94" fill="#F2DCE9" />
          {/* Rug */}
          <ellipse cx="220" cy="252" rx="124" ry="28" fill="#E6F3FF" stroke="#B6D6F5" strokeWidth="3" />

          {/* Wall pennant string + DIFF 1 (144, 48) */}
          <path d="M40 34Q144 68 240 34" stroke="#C9A8C7" strokeWidth="2.5" fill="none" />
          {[80, 112, 144, 176, 208].map((x, i) => (
            <polygon
              key={x}
              points={`${x - 10},44 ${x + 10},44 ${x},66`}
              fill={i === 2 && isAlt ? '#FFE87A' : i % 2 === 0 ? '#C8B6FA' : '#FFAEC9'}
            />
          ))}

          {/* Chalkboard menu right + DIFF 3 (292, 94) */}
          <rect x="242" y="54" width="104" height="78" rx="12" fill="#465461" stroke="#E0BE9C" strokeWidth="5" />
          <line x1="258" y1="74" x2="316" y2="74" stroke="#FFFDFB" strokeWidth="3" strokeLinecap="round" />
          <line x1="258" y1="90" x2="306" y2="90" stroke="#FFE8A3" strokeWidth="3" strokeLinecap="round" />
          <line x1="258" y1="106" x2="294" y2="106" stroke="#BFEBD9" strokeWidth="3" strokeLinecap="round" />
          {isAlt && (
            <path d="M322 106C312 99 312 90 318 88C321 87 322 90 322 90C322 90 323 87 326 88C332 90 332 99 322 106Z" fill="#FF9FC2" />
          )}

          {/* Cozy Sofa left */}
          <rect x="52" y="156" width="136" height="62" rx="18" fill="#D5C4FA" stroke="#856BC4" strokeWidth="2.5" />
          {/* Sleepy ginger cat + DIFF 2: bow (118, 184) */}
          <g transform="translate(118 184)">
            <ellipse rx="28" ry="18" fill="#FFD199" stroke="#99642D" strokeWidth="2.2" />
            <polygon points="-20,-10 -16,-26 -6,-14" fill="#FFD199" stroke="#99642D" strokeWidth="2" />
            <polygon points="8,-14 18,-26 22,-10" fill="#FFD199" stroke="#99642D" strokeWidth="2" />
            <path d="M-10 -2Q-6 2 -2 -2M6 -2Q10 2 14 -2" stroke="#6E441E" strokeWidth="2" strokeLinecap="round" />
            {isAlt && (
              <circle cx="0" cy="-16" r="6" fill="#FF7CA6" stroke="#9E3B5C" strokeWidth="1.8" />
            )}
          </g>

          {/* Yarn ball on rug + DIFF 4 (238, 248) */}
          <g transform="translate(238 248)">
            <circle r="17" fill={isAlt ? '#BFEBD9' : '#FFAEC9'} stroke="#665870" strokeWidth="2" />
            <path d="M-10 -6Q0 4 10 -4M-12 6Q0 0 12 8" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" fill="none" />
          </g>

          {/* Counter & Mug + DIFF 5: Steam curl (342, 188) */}
          <rect x="292" y="196" width="100" height="58" rx="10" fill="#EAD0B5" stroke="#B68B6B" strokeWidth="2.5" />
          <g transform="translate(342 184)">
            <rect x="-14" y="-8" width="28" height="24" rx="5" fill="#FFFDFB" stroke="#7A5B99" strokeWidth="2.2" />
            {!isAlt && (
              <path d="M-4 -14C-8 -22 4 -26 -2 -34M6 -14C2 -22 14 -26 8 -34" stroke="#B8A8D9" strokeWidth="2.5" strokeLinecap="round" fill="none" />
            )}
          </g>
        </g>
      )}

      {scene.id === 'rainy_bookshop' && (
        <g>
          <rect width="420" height="300" fill="#EBF6FF" />
          <rect y="208" width="420" height="92" fill="#E7D8CC" />

          {/* Arched window */}
          <path d="M138 176V96A72 72 0 0 1 282 96V176Z" fill="#CFE7FA" stroke="#A6826A" strokeWidth="5" />
          <line x1="210" y1="24" x2="210" y2="176" stroke="#FFFFFF" strokeWidth="3.5" />
          {/* DIFF 1: Rain cloud (210, 76) */}
          <g transform="translate(210 76)">
            <ellipse cx="0" cy="0" rx="34" ry="15" fill={isAlt ? '#B5B8D9' : '#FFFFFF'} />
            <circle cx="-14" cy="-8" r="14" fill={isAlt ? '#B5B8D9' : '#FFFFFF'} />
            <circle cx="10" cy="-10" r="16" fill={isAlt ? '#B5B8D9' : '#FFFFFF'} />
          </g>
          {/* Raindrops */}
          {[164, 192, 232, 258].map((x) => (
            <line key={x} x1={x} y1="114" x2={x - 6} y2="132" stroke="#76A9D4" strokeWidth="2" strokeLinecap="round" />
          ))}

          {/* Left Bookshelf + DIFF 4 (74, 132) */}
          <rect x="28" y="42" width="90" height="170" rx="10" fill="#E8CEB6" stroke="#B0896C" strokeWidth="2.5" />
          {[88, 136, 182].map((y) => (
            <line key={y} x1="28" y1={y} x2="118" y2={y} stroke="#B0896C" strokeWidth="4" />
          ))}
          <rect x="42" y="102" width="16" height="32" rx="3" fill="#FFAEC9" />
          <rect x="62" y="96" width="22" height="38" rx="3" fill="#C9B8F7" />
          <rect x="88" y="104" width="16" height="30" rx="3" fill="#BFEBD9" />
          {isAlt && <circle cx="73" cy="116" r="5" fill="#FFE87A" />}

          {/* Wooden desk + Open Book + DIFF 2: Ribbon Bookmark (194, 224) */}
          <rect x="116" y="216" width="214" height="16" rx="6" fill="#D9B391" stroke="#9C7152" strokeWidth="2.5" />
          <g transform="translate(194 214)">
            <path d="M-38 2Q-18 -10 0 2Q18 -10 38 2L34 16Q18 6 0 16Q-18 6 -34 16Z" fill="#FFFDFB" stroke="#7A6A85" strokeWidth="2" />
            {isAlt && <path d="M0 2V28L6 22L12 28V2Z" fill="#FF7CA6" />}
          </g>

          {/* Desk Lamp + DIFF 3: Shade Color (324, 154) */}
          <g transform="translate(324 176)">
            <rect x="-12" y="34" width="24" height="8" rx="4" fill="#B5904E" />
            <line x1="0" y1="34" x2="0" y2="-8" stroke="#B5904E" strokeWidth="4" />
            <polygon points="-24,-8 24,-8 14,-36 -14,-36" fill={isAlt ? '#FFAEC9' : '#FFE8A3'} stroke="#9C7633" strokeWidth="2.2" />
          </g>

          {/* Umbrella + DIFF 5: Dots (368, 240) */}
          <g transform="translate(368 240)">
            <path d="M-20 4A20 20 0 0 1 20 4Z" fill="#B9D9FA" stroke="#4A7EB5" strokeWidth="2.2" />
            <line x1="0" y1="4" x2="0" y2="38" stroke="#4A7EB5" strokeWidth="3" strokeLinecap="round" />
            {isAlt && (
              <>
                <circle cx="-8" cy="-4" r="3" fill="#FFFDFB" />
                <circle cx="6" cy="-6" r="3" fill="#FFFDFB" />
              </>
            )}
          </g>
        </g>
      )}

      {/* Found Difference Rings */}
      {scene.differences
        .filter((d) => foundIds.includes(d.id))
        .map((d) => (
          <g key={d.id}>
            <circle
              cx={d.cx}
              cy={d.cy}
              r={d.r}
              fill="rgba(167, 237, 208, 0.22)"
              stroke="#2D9B74"
              strokeWidth="4"
            />
          </g>
        ))}

      {/* Active Hint Pulsing Ring */}
      {hintId && (() => {
        const target = scene.differences.find((d) => d.id === hintId)
        if (!target) return null
        return (
          <g>
            <circle
              cx={target.cx}
              cy={target.cy}
              r={target.r + 6}
              fill="none"
              stroke="#F29F3D"
              strokeWidth="4"
              strokeDasharray="8 6"
            >
              <animate attributeName="r" values={`${target.r};${target.r + 12};${target.r}`} dur="1.1s" repeatCount="indefinite" />
            </circle>
          </g>
        )
      })()}

      {/* Temporary Wrong Click Ripples */}
      {wrongMarks.map((w) => (
        <g key={w.id} transform={`translate(${w.x} ${w.y})`}>
          <line x1="-8" y1="-8" x2="8" y2="8" stroke="#D95B87" strokeWidth="4" strokeLinecap="round" />
          <line x1="8" y1="-8" x2="-8" y2="8" stroke="#D95B87" strokeWidth="4" strokeLinecap="round" />
        </g>
      ))}
    </svg>
  )
}
