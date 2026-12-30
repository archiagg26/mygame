export function CupcakeSvg({
  variant = 0,
  className = 'w-8 h-8',
}: {
  variant?: number
  className?: string
}) {
  const flavors = [
    { frosting: '#FF9FC2', frostingEdge: '#B54B78', wrapper: '#E8D6FF', wrapEdge: '#7A5EA8', cherry: '#FF5C8A' },
    { frosting: '#CFC1FA', frostingEdge: '#664A9A', wrapper: '#FFE3EE', wrapEdge: '#B55B82', cherry: '#FFD66B' },
    { frosting: '#FFE8A3', frostingEdge: '#B58420', wrapper: '#DFF1FF', wrapEdge: '#4A82B5', cherry: '#FF7AA2' },
    { frosting: '#B2E5D3', frostingEdge: '#358A6C', wrapper: '#FFF0C9', wrapEdge: '#B58932', cherry: '#FF8FB8' },
  ]
  const f = flavors[Math.abs(variant) % flavors.length]

  return (
    <svg viewBox="0 0 64 64" className={className} fill="none">
      {/* Wrapper */}
      <path
        d="M14 36H50L44.5 55H19.5L14 36Z"
        fill={f.wrapper}
        stroke={f.wrapEdge}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Wrapper pleats */}
      <path d="M24 37L26.5 54M32 37V54M40 37L37.5 54" stroke={f.wrapEdge} strokeWidth="2" strokeLinecap="round" opacity="0.45" />
      {/* Frosting swirl */}
      <path
        d="M10 36C9 26 16 21 21 23C22 14 32 10 38 15C43 16 45 20 45 23C50 22 55 27 54 36H10Z"
        fill={f.frosting}
        stroke={f.frostingEdge}
        strokeWidth="2.6"
        strokeLinejoin="round"
      />
      {/* Frosting shine */}
      <path d="M20 29C22 25 27 24 31 24" stroke="#FFFFFF" strokeWidth="2.6" strokeLinecap="round" opacity="0.8" />
      {/* Sprinkles */}
      <circle cx="25" cy="31" r="1.7" fill="#FFF" />
      <circle cx="39" cy="29" r="1.7" fill="#FFE8A3" />
      <circle cx="32" cy="20" r="1.5" fill="#FFF" />
      {/* Cherry */}
      <circle cx="32" cy="11" r="5" fill={f.cherry} stroke={f.frostingEdge} strokeWidth="2" />
      <circle cx="30.5" cy="9.5" r="1.4" fill="#FFFFFF" opacity="0.8" />
    </svg>
  )
}
