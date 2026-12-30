// Cozy pastel Web Audio API synthesizer — zero external audio files required

let audioCtx: AudioContext | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return null
    audioCtx = new AudioContextClass()
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {})
  }
  return audioCtx
}

function playTone(
  freq: number,
  duration = 0.14,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0,
  slideTo?: number
) {
  const ctx = getCtx()
  if (!ctx) return
  const now = ctx.currentTime + delay
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()

  osc.type = type
  osc.frequency.setValueAtTime(freq, now)
  if (slideTo !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration)
  }

  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.linearRampToValueAtTime(volume, now + 0.015)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)

  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + duration + 0.02)
}

export type SoundEffect =
  | 'click'
  | 'pop'
  | 'flip'
  | 'match'
  | 'mismatch'
  | 'correct'
  | 'wrong'
  | 'hint'
  | 'clue'
  | 'flag'
  | 'meow'
  | 'purr'
  | 'win'
  | 'lose'
  | 'badge'

export function playSound(effect: SoundEffect, enabled: boolean) {
  if (!enabled) return
  try {
    switch (effect) {
      case 'click':
        playTone(540, 0.06, 'sine', 0.05, 0, 620)
        break
      case 'pop':
        playTone(420, 0.09, 'triangle', 0.08, 0, 680)
        break
      case 'flip':
        playTone(320, 0.07, 'sine', 0.05, 0, 480)
        break
      case 'match':
        playTone(523.25, 0.14, 'triangle', 0.08, 0)
        playTone(659.25, 0.18, 'triangle', 0.08, 0.08)
        break
      case 'mismatch':
        playTone(290, 0.12, 'sine', 0.05, 0, 230)
        break
      case 'correct':
        playTone(587.33, 0.12, 'triangle', 0.07, 0)
        playTone(880, 0.2, 'sine', 0.07, 0.06)
        break
      case 'wrong':
        playTone(220, 0.16, 'sawtooth', 0.035, 0, 175)
        playTone(175, 0.18, 'sine', 0.05, 0.08, 140)
        break
      case 'hint':
        playTone(660, 0.15, 'sine', 0.06, 0)
        playTone(990, 0.22, 'sine', 0.05, 0.07)
        break
      case 'clue':
        playTone(392, 0.2, 'triangle', 0.07, 0)
        playTone(523.25, 0.25, 'sine', 0.06, 0.09)
        playTone(659.25, 0.35, 'sine', 0.05, 0.18)
        break
      case 'flag':
        playTone(620, 0.08, 'triangle', 0.06, 0, 760)
        break
      case 'meow':
        playTone(560, 0.16, 'triangle', 0.07, 0, 760)
        playTone(760, 0.24, 'triangle', 0.06, 0.14, 420)
        break
      case 'purr':
        playTone(110, 0.2, 'sine', 0.05, 0, 130)
        playTone(440, 0.15, 'sine', 0.05, 0.1, 554)
        playTone(659, 0.25, 'sine', 0.05, 0.2)
        break
      case 'win':
        playTone(523.25, 0.16, 'triangle', 0.08, 0)
        playTone(659.25, 0.16, 'triangle', 0.08, 0.09)
        playTone(783.99, 0.18, 'triangle', 0.08, 0.18)
        playTone(1046.5, 0.42, 'sine', 0.09, 0.27)
        break
      case 'lose':
        playTone(392, 0.18, 'sine', 0.06, 0, 349)
        playTone(329, 0.22, 'sine', 0.06, 0.15, 293)
        playTone(261, 0.35, 'sine', 0.05, 0.3, 220)
        break
      case 'badge':
        playTone(587.33, 0.12, 'triangle', 0.07, 0)
        playTone(739.99, 0.12, 'triangle', 0.07, 0.08)
        playTone(880, 0.15, 'triangle', 0.07, 0.16)
        playTone(1174.66, 0.38, 'sine', 0.08, 0.24)
        break
    }
  } catch {
    // Ignore audio errors on restricted devices
  }
}
