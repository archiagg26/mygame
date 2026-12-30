import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Bookmark,
  Gamepad2,
  Home,
  Menu,
  Puzzle,
  Trophy,
  Users,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react'
import { usePlayroom } from '../../context/GameContext'
import { getLevelFromXp } from '../../data/games'
import { Logo } from './Logo'

export function Navbar() {
  const { route, navigate, state, toggleSound, sfx } = usePlayroom()
  const [menuOpen, setMenuOpen] = useState(false)
  const lvl = getLevelFromXp(state.xp)

  const navItems = [
    { key: 'home', label: 'Home', icon: Home, active: route.page === 'home' },
    { key: 'games', label: 'All Games', icon: Gamepad2, active: route.page === 'games' || route.page === 'game' },
    { key: 'studio', label: 'Puzzle Studio', icon: Puzzle, active: route.page === 'studio' },
    { key: 'multiplayer', label: 'Multiplayer', icon: Users, active: route.page === 'multiplayer' },
    { key: 'collection', label: 'My Collection', icon: Bookmark, active: route.page === 'collection' },
    { key: 'leaderboard', label: 'Leaderboard', icon: Trophy, active: route.page === 'leaderboard' },
  ] as const

  const go = (key: typeof navItems[number]['key']) => {
    sfx('click')
    if (key === 'studio') {
      navigate({ page: 'studio', tab: 'gallery' })
    } else {
      navigate({ page: key })
    }
    setMenuOpen(false)
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#1E2942] bg-[#0B0F1C]/88 backdrop-blur-xl">
      <div className="max-w-[1440px] mx-auto px-3 sm:px-6 h-16 flex items-center justify-between gap-3">
        <button onClick={() => go('home')} className="cursor-pointer focus:outline-none shrink-0" aria-label="PLAYVERSE Home">
          <Logo />
        </button>

        {/* Desktop single-line nav */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map(({ key, label, icon: Icon, active }) => (
            <button
              key={key}
              onClick={() => go(key)}
              className={`relative px-3 py-2 rounded-lg text-[13px] font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active ? 'text-white' : 'text-[#94A3B8] hover:text-white hover:bg-[#161E33]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="pv-nav-active"
                  transition={{ type: 'spring', stiffness: 450, damping: 34 }}
                  className="absolute inset-0 rounded-lg bg-[#8B5CF6]/20 border border-[#8B5CF6]/55"
                />
              )}
              <Icon className={`w-3.5 h-3.5 relative z-10 shrink-0 ${active ? 'text-[#A78BFA]' : ''}`} />
              <span className="relative z-10">{label}</span>
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          {/* XP Pill */}
          <button
            onClick={() => go('collection')}
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#141B2D] border border-[#26324E] hover:border-[#8B5CF6]/60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Zap className="w-3.5 h-3.5 text-[#84CC16] fill-[#84CC16]" />
            <span className="text-xs font-bold text-white">LVL {lvl.level}</span>
            <span className="w-12 h-1.5 rounded-full bg-[#24304B] overflow-hidden hidden xl:inline-block">
              <span className="block h-full bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8]" style={{ width: `${lvl.pct}%` }} />
            </span>
          </button>

          <button
            onClick={toggleSound}
            aria-label={state.soundEnabled ? 'Mute sound' : 'Unmute sound'}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              state.soundEnabled
                ? 'bg-[#171F36] border-[#2E3C5E] text-[#38BDF8] hover:border-[#38BDF8]'
                : 'bg-[#121726] border-[#222C45] text-[#64748B]'
            }`}
          >
            {state.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>

          <button
            onClick={() => setMenuOpen((o) => !o)}
            className="lg:hidden w-9 h-9 rounded-lg bg-[#171F36] border border-[#2E3C5E] text-white flex items-center justify-center cursor-pointer"
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile / Tablet Dropdown */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden overflow-hidden border-t border-[#1E2942] bg-[#0C1222]"
          >
            <div className="p-3 grid grid-cols-2 sm:grid-cols-3 gap-2">
              {navItems.map(({ key, label, icon: Icon, active }) => (
                <button
                  key={key}
                  onClick={() => go(key)}
                  className={`px-3 py-2.5 rounded-lg text-xs font-semibold flex items-center gap-2 border cursor-pointer ${
                    active
                      ? 'bg-[#8B5CF6]/20 border-[#8B5CF6] text-white'
                      : 'bg-[#131A2D] border-[#222E4A] text-[#CBD5E1]'
                  }`}
                >
                  <Icon className="w-4 h-4 text-[#38BDF8]" />
                  {label}
                </button>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}
