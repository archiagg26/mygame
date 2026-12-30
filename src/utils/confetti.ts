import confetti from 'canvas-confetti'

const NEON_PALETTE = ['#8B5CF6', '#38BDF8', '#FB923C', '#84CC16', '#EC4899', '#FDE047']

export function burstPastelConfetti() {
  confetti({
    particleCount: 70,
    spread: 75,
    origin: { y: 0.6 },
    colors: NEON_PALETTE,
    scalar: 1.05,
    ticks: 220,
  })
}

export function celebrateGrandWin() {
  const end = Date.now() + 900
  const frame = () => {
    confetti({ particleCount: 5, angle: 60, spread: 58, origin: { x: 0.08, y: 0.65 }, colors: NEON_PALETTE })
    confetti({ particleCount: 5, angle: 120, spread: 58, origin: { x: 0.92, y: 0.65 }, colors: NEON_PALETTE })
    if (Date.now() < end) requestAnimationFrame(frame)
  }
  frame()
}
