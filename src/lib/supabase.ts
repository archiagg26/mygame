import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
    supabaseAnonKey &&
    supabaseUrl.startsWith('http') &&
    !supabaseUrl.includes('YOUR_PROJECT_ID') &&
    !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY')
)

let client: SupabaseClient | null = null

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured || !supabaseUrl || !supabaseAnonKey) return null
  if (!client) {
    client = createClient(supabaseUrl, supabaseAnonKey, {
      realtime: {
        params: {
          eventsPerSecond: 20,
        },
      },
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  }
  return client
}

export const CURSOR_COLORS = [
  '#8B5CF6', // Purple
  '#38BDF8', // Electric Blue
  '#FB923C', // Orange
  '#84CC16', // Lime
  '#F43F5E', // Crimson
  '#2DD4BF', // Teal
  '#FACC15', // Amber
  '#A78BFA', // Violet
]

export interface GuestIdentity {
  sessionId: string
  displayName: string
  color: string
}

const GUEST_KEY = 'playverse_guest_identity_v1'

const ADJECTIVES = ['Nova', 'Cyber', 'Pixel', 'Neon', 'Turbo', 'Astra', 'Quantum', 'Pulse', 'Echo', 'Hyper']
const NOUNS = ['Fox', 'Falcon', 'Drifter', 'Knight', 'Spark', 'Rover', 'Mage', 'Pilot', 'Comet', 'Lynx']

export function getGuestIdentity(): GuestIdentity {
  try {
    const raw = window.localStorage.getItem(GUEST_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as GuestIdentity
      if (parsed.sessionId && parsed.displayName && parsed.color) return parsed
    }
  } catch {
    // ignore
  }
  const id =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `guest_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)]
  const noun = NOUNS[Math.floor(Math.random() * NOUNS.length)]
  const color = CURSOR_COLORS[Math.floor(Math.random() * CURSOR_COLORS.length)]
  const guest: GuestIdentity = {
    sessionId: id,
    displayName: `${adj}${noun}`,
    color,
  }
  try {
    window.localStorage.setItem(GUEST_KEY, JSON.stringify(guest))
  } catch {
    // ignore
  }
  return guest
}

export function updateGuestName(name: string): GuestIdentity {
  const current = getGuestIdentity()
  const clean = name.trim().slice(0, 22) || current.displayName
  const updated = { ...current, displayName: clean }
  try {
    window.localStorage.setItem(GUEST_KEY, JSON.stringify(updated))
  } catch {
    // ignore
  }
  return updated
}
