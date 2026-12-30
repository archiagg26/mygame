export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5 select-none whitespace-nowrap shrink-0">
      <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-[#8B5CF6] via-[#38BDF8] to-[#84CC16] p-[1.5px] shrink-0 shadow-[0_0_20px_-4px_rgba(139,92,246,0.6)]">
        <div className="w-full h-full rounded-[10.5px] bg-[#0B1020] flex items-center justify-center">
          <svg viewBox="0 0 28 28" className="w-5 h-5" fill="none">
            <path d="M8 6L23 14L8 22V6Z" fill="url(#logoTri)" />
            <circle cx="11.5" cy="14" r="2.2" fill="#0B1020" />
            <defs>
              <linearGradient id="logoTri" x1="8" y1="6" x2="23" y2="22" gradientUnits="userSpaceOnUse">
                <stop stopColor="#A78BFA" />
                <stop offset="0.55" stopColor="#38BDF8" />
                <stop offset="1" stopColor="#84CC16" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
      <div className="leading-none whitespace-nowrap">
        <div className="font-display font-bold tracking-tight text-[18px] text-white flex items-center gap-0.5">
          PLAY<span className="text-[#38BDF8]">VERSE</span>
        </div>
        {!compact && (
          <div className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#94A3B8] mt-0.5 hidden xl:block">
            Play · Solve · Create
          </div>
        )}
      </div>
    </div>
  )
}
