import { useEffect, useState } from 'react'
import { BookOpen, Clock, Eye, KeyRound, Lock, ShieldCheck, Sparkles, Unlock } from 'lucide-react'
import { usePlayroom } from '../../../context/GameContext'
import { celebrateGrandWin } from '../../../utils/confetti'
import { formatTime } from '../../../utils/storage'
import { GameShell } from '../../common/GameShell'

type Hotspot = 'desk' | 'painting' | 'clock' | 'bookshelf' | 'vault'

export function EscapeRoomGame() {
  const { sfx, recordResult } = usePlayroom()
  const [inventory, setInventory] = useState<string[]>([])
  const [selectedTool, setSelectedTool] = useState<string | null>(null)
  const [active, setActive] = useState<Hotspot>('desk')
  const [uvRevealed, setUvRevealed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [code, setCode] = useState('')
  const [log, setLog] = useState('You wake inside the Obsidian Vault. Find the 4-digit keypad code to escape.')
  const [elapsed, setElapsed] = useState(0)
  const [paused, setPaused] = useState(false)
  const [escaped, setEscaped] = useState(false)

  useEffect(() => {
    if (escaped || paused) return
    const id = window.setInterval(() => setElapsed((e) => e + 1), 1000)
    return () => clearInterval(id)
  }, [escaped, paused])

  const restart = () => {
    setInventory([])
    setSelectedTool(null)
    setActive('desk')
    setUvRevealed(false)
    setDrawerOpen(false)
    setCode('')
    setLog('You wake inside the Obsidian Vault. Find the 4-digit keypad code to escape.')
    setElapsed(0)
    setPaused(false)
    setEscaped(false)
  }

  const addItem = (item: string, msg: string) => {
    if (!inventory.includes(item)) {
      setInventory((prev) => [...prev, item])
      sfx('clue')
    }
    setLog(msg)
  }

  const pressDigit = (d: string) => {
    if (code.length >= 4) return
    sfx('click')
    setCode((c) => c + d)
  }

  const tryUnlockVault = () => {
    if (code === '7394') {
      setEscaped(true)
      celebrateGrandWin()
      sfx('win')
      setLog('Click! The heavy vault bolts retract — you escaped!')
      recordResult({ gameId: 'escape', won: true, score: Math.max(400, 1200 - elapsed * 2), timeSeconds: elapsed })
    } else {
      sfx('wrong')
      setLog('Access denied! Check the UV painting (3 digits) and the bookshelf red volumes (1 digit).')
      setCode('')
    }
  }

  return (
    <GameShell
      gameId="escape"
      subtitle="The Obsidian Vault — Gather tools, decode clues & crack the 4-digit exit"
      score={escaped ? Math.max(400, 1200 - elapsed * 2) : inventory.length * 150 + (uvRevealed ? 200 : 0) + (drawerOpen ? 200 : 0)}
      elapsedSeconds={elapsed}
      paused={paused}
      disablePause={escaped}
      onTogglePause={() => setPaused((p) => !p)}
      onRestart={restart}
    >
      <div className="pv-card rounded-2xl p-5 sm:p-7 space-y-5">
        {/* Status bar */}
        <div className="rounded-xl bg-[#0D1324] border border-[#38BDF8]/35 px-4 py-3 text-sm text-[#E2E8F0] flex items-center gap-2.5">
          <Sparkles className="w-4 h-4 text-[#38BDF8] shrink-0" />
          <span>{log}</span>
        </div>

        {/* Room hotspot navigation */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
          {(
            [
              { id: 'desk', label: 'Desk', icon: KeyRound },
              { id: 'painting', label: 'Painting', icon: Eye },
              { id: 'clock', label: 'Wall Clock', icon: Clock },
              { id: 'bookshelf', label: 'Bookshelf', icon: BookOpen },
              { id: 'vault', label: 'Vault Door', icon: escaped ? Unlock : Lock },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => { setActive(id); sfx('click') }}
              className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 cursor-pointer transition-colors ${
                active === id
                  ? 'bg-[#8B5CF6]/25 border-[#8B5CF6] text-white'
                  : 'bg-[#12192B] border-[#25304D] text-[#94A3B8] hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              {label}
            </button>
          ))}
        </div>

        {/* Active interactive panel */}
        <div className="rounded-2xl bg-[#0B1020] border border-[#26324E] p-6 min-h-[240px] flex flex-col items-center justify-center text-center gap-4">
          {active === 'desk' && (
            <>
              <h3 className="font-display font-bold text-xl text-white">Collector’s Mahogany Desk</h3>
              <p className="text-sm text-[#94A3B8] max-w-md">
                A sleek aluminum UV flashlight rests beside a brass-locked drawer.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  onClick={() => addItem('UV Torch', 'Picked up the UV Torch! Select it from your inventory and inspect the Painting.')}
                  className="px-4 py-2.5 rounded-xl bg-[#8B5CF6] text-white text-xs font-bold cursor-pointer"
                >
                  {inventory.includes('UV Torch') ? 'UV Torch Collected ✓' : 'Take UV Torch'}
                </button>
                <button
                  onClick={() => {
                    if (selectedTool === 'Brass Key' || inventory.includes('Brass Key')) {
                      setDrawerOpen(true)
                      sfx('correct')
                      setLog('Drawer unlocked! Inside lies a note: "Enter the 3 UV digits FIRST, then count the CRIMSON books on the shelf."')
                    } else {
                      sfx('mismatch')
                      setLog('The drawer is locked tight. Maybe a small brass key is hidden inside the Clock?')
                    }
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#FB923C]/20 border border-[#FB923C] text-[#FED7AA] text-xs font-bold cursor-pointer"
                >
                  {drawerOpen ? 'Read Clue Note ✓' : 'Unlock Desk Drawer'}
                </button>
              </div>
              {drawerOpen && (
                <div className="rounded-lg bg-[#1C2540] border border-[#84CC16]/50 px-4 py-2 text-xs text-[#D9F99D] font-mono">
                  NOTE: ORDER = [UV PAINTING] + [CRIMSON BOOKS COUNT]
                </div>
              )}
            </>
          )}

          {active === 'painting' && (
            <>
              <h3 className="font-display font-bold text-xl text-white">Geometric Eclipse Canvas</h3>
              <div
                className={`w-64 h-36 rounded-xl border-2 flex items-center justify-center transition-all ${
                  uvRevealed
                    ? 'bg-[#211042] border-[#38BDF8] shadow-[0_0_28px_rgba(139,92,246,0.75)]'
                    : 'bg-[#171E33] border-[#334155]'
                }`}
              >
                {uvRevealed ? (
                  <span className="font-mono text-4xl font-extrabold tracking-[0.25em] text-[#38BDF8]">7 3 9</span>
                ) : (
                  <span className="text-xs text-[#64748B]">Pitch black ink under normal light...</span>
                )}
              </div>
              <button
                onClick={() => {
                  if (inventory.includes('UV Torch')) {
                    setUvRevealed(true)
                    sfx('clue')
                    setLog('The UV beam glows bright violet! Three digits appear: 7 - 3 - 9.')
                  } else {
                    sfx('mismatch')
                    setLog('Looks ordinary. You need ultraviolet light from the Desk.')
                  }
                }}
                className="px-5 py-2.5 rounded-xl bg-[#38BDF8] text-[#090D16] font-bold text-xs cursor-pointer"
              >
                {uvRevealed ? 'UV Code Visible: 739' : 'Shine UV Torch'}
              </button>
            </>
          )}

          {active === 'clock' && (
            <>
              <h3 className="font-display font-bold text-xl text-white">Stopped Wall Clock</h3>
              <p className="text-sm text-[#94A3B8] max-w-md">
                Frozen at 3:15. Behind the cracked glass panel glints something metallic!
              </p>
              <button
                onClick={() => addItem('Brass Key', 'You pried open the clock face and found a Brass Key! Try unlocking the Desk Drawer.')}
                className="px-5 py-2.5 rounded-xl bg-[#FB923C] text-[#090D16] font-bold text-xs cursor-pointer"
              >
                {inventory.includes('Brass Key') ? 'Brass Key Taken ✓' : 'Open Clock Panel & Grab Key'}
              </button>
            </>
          )}

          {active === 'bookshelf' && (
            <>
              <h3 className="font-display font-bold text-xl text-white">Collector’s Bookshelf</h3>
              <p className="text-xs text-[#94A3B8]">Notice how many glowing <strong className="text-[#F43F5E]">CRIMSON</strong> volumes stand out:</p>
              <div className="flex items-end gap-2 h-28 px-4 py-2 bg-[#141B2D] rounded-xl border border-[#26324E]">
                {['#334155', '#F43F5E', '#1E3A5F', '#F43F5E', '#475569', '#F43F5E', '#334155', '#F43F5E', '#475569'].map((col, i) => (
                  <div key={i} className="w-6 rounded-t-md" style={{ height: `${62 + (i % 3) * 18}px`, backgroundColor: col }} />
                ))}
              </div>
              <p className="text-xs text-[#CBD5E1] font-mono">Count the crimson books carefully for the 4th digit.</p>
            </>
          )}

          {active === 'vault' && !escaped && (
            <>
              <h3 className="font-display font-bold text-xl text-white">Vault Keypad</h3>
              <div className="px-6 py-2.5 rounded-xl bg-[#111827] border border-[#38BDF8] font-mono text-2xl tracking-[0.4em] text-[#84CC16] min-w-[160px]">
                {code.padEnd(4, '•')}
              </div>
              <div className="grid grid-cols-3 gap-2 w-52">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', 'OK'].map((k) => (
                  <button
                    key={k}
                    onClick={() => {
                      if (k === 'C') setCode('')
                      else if (k === 'OK') tryUnlockVault()
                      else pressDigit(k)
                    }}
                    className={`py-2.5 rounded-lg font-mono font-bold text-sm cursor-pointer ${
                      k === 'OK' ? 'bg-[#84CC16] text-[#090D16]' : k === 'C' ? 'bg-[#F43F5E]/25 text-[#FB7185]' : 'bg-[#1A2440] text-white hover:bg-[#27365E]'
                    }`}
                  >
                    {k}
                  </button>
                ))}
              </div>
            </>
          )}

          {escaped && (
            <div className="space-y-3">
              <ShieldCheck className="w-12 h-12 mx-auto text-[#84CC16]" />
              <h3 className="font-display font-bold text-2xl text-white">You Escaped the Obsidian Vault!</h3>
              <p className="text-sm text-[#94A3B8]">Time: <strong>{formatTime(elapsed)}</strong> · Code: <span className="font-mono text-[#38BDF8]">7394</span></p>
              <button onClick={restart} className="px-6 py-2.5 rounded-xl bg-[#84CC16] text-[#090D16] font-bold text-xs cursor-pointer">
                Play Again
              </button>
            </div>
          )}
        </div>

        {/* Inventory Tray */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#1F2A44]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B] mr-1">Inventory:</span>
          {inventory.length === 0 ? (
            <span className="text-xs text-[#64748B]">Empty — search the Desk & Wall Clock.</span>
          ) : (
            inventory.map((it) => (
              <button
                key={it}
                onClick={() => { setSelectedTool(it); sfx('click') }}
                className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  selectedTool === it ? 'bg-[#38BDF8] border-[#38BDF8] text-[#090D16]' : 'bg-[#172038] border-[#2D3C63] text-[#CBD5E1]'
                }`}
              >
                {it}
              </button>
            ))
          )}
        </div>
      </div>
    </GameShell>
  )
}
