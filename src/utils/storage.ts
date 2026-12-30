import { getPuzzleOfTheDay } from '../data/puzzleGallery'
import type { GameId, GameStats, PlayroomState, RecordResultPayload } from '../types/game'

const STORAGE_KEY = 'playverse_state_v2'

export const ALL_GAME_IDS: GameId[] = [
  'jigsaw', 'sudoku', 'nonogram', 'g2048', 'cupcake', 'word', 'memory',
  'bubble', 'brick', 'runner', 'match3', 'snake', 'flappy',
  'detective', 'hidden', 'escape',
  'spot', 'cats',
  'tictactoe', 'connect4', 'hangman', 'rps', 'simon', 'mole', 'firewater',
]

export function getTodayKey(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`
}

export function getDailyBonusGameId(dateKey: string): GameId {
  const pool: GameId[] = ['sudoku', 'nonogram', 'g2048', 'runner', 'match3', 'bubble', 'escape']
  let hash = 0
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) | 0
  }
  return pool[Math.abs(hash) % pool.length]
}

function emptyStats(): GameStats {
  return {
    played: 0,
    wins: 0,
    bestScore: 0,
    bestTime: null,
    totalTimeSeconds: 0,
    lastPlayedAt: null,
  }
}

export function createInitialState(): PlayroomState {
  const today = getTodayKey()
  const games = {} as Record<GameId, GameStats>
  for (const id of ALL_GAME_IDS) games[id] = emptyStats()

  return {
    soundEnabled: true,
    playerName: 'PlayerOne',
    xp: 0,
    totalPlayed: 0,
    totalWins: 0,
    totalPlaytimeSeconds: 0,
    currentStreak: 0,
    bestStreak: 0,
    games,
    recentlyPlayed: [],
    unlockedCupcakeSizes: [4],
    achievements: [],
    favouriteGames: [],
    favouritePuzzles: [],
    customPuzzles: [],
    collections: [{ id: 'col_favs', name: 'Weekend Co-op Picks', puzzleIds: ['gal_aurora', 'gal_cybercity'], createdAt: today }],
    recentRooms: [],
    dailyStreak: 0,
    lastDailyDate: null,
    daily: {
      dateKey: today,
      wordSolved: false,
      wordScore: 0,
      wordAttempts: 0,
      bonusGameId: getDailyBonusGameId(today),
      bonusCompleted: false,
      puzzleOfDayId: getPuzzleOfTheDay(today).id,
    },
    detectiveBestEnding: null,
    detectiveSolved: false,
  }
}

export function loadState(): PlayroomState {
  const today = getTodayKey()
  const fallback = createInitialState()
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem('the_playroom_state_v1')
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<PlayroomState>
    const mergedGames = { ...fallback.games }
    if (parsed.games) {
      for (const id of ALL_GAME_IDS) {
        if (parsed.games[id]) {
          mergedGames[id] = { ...emptyStats(), ...parsed.games[id] }
        }
      }
    }
    const daily =
      parsed.daily && parsed.daily.dateKey === today
        ? { ...fallback.daily, ...parsed.daily }
        : {
            dateKey: today,
            wordSolved: false,
            wordScore: 0,
            wordAttempts: 0,
            bonusGameId: getDailyBonusGameId(today),
            bonusCompleted: false,
            puzzleOfDayId: getPuzzleOfTheDay(today).id,
          }

    return {
      ...fallback,
      ...parsed,
      games: mergedGames,
      unlockedCupcakeSizes: Array.isArray(parsed.unlockedCupcakeSizes)
        ? Array.from(new Set([4, ...parsed.unlockedCupcakeSizes])).sort((a, b) => a - b)
        : [4],
      achievements: Array.isArray(parsed.achievements) ? parsed.achievements : [],
      recentlyPlayed: Array.isArray(parsed.recentlyPlayed) ? parsed.recentlyPlayed.slice(0, 12) : [],
      favouriteGames: Array.isArray(parsed.favouriteGames) ? parsed.favouriteGames : [],
      favouritePuzzles: Array.isArray(parsed.favouritePuzzles) ? parsed.favouritePuzzles : [],
      customPuzzles: Array.isArray(parsed.customPuzzles) ? parsed.customPuzzles : [],
      collections: Array.isArray(parsed.collections) && parsed.collections.length > 0 ? parsed.collections : fallback.collections,
      recentRooms: Array.isArray(parsed.recentRooms) ? parsed.recentRooms.slice(0, 8) : [],
      daily,
    }
  } catch {
    return fallback
  }
}

export function saveState(state: PlayroomState): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch {
    // ignore quota errors
  }
}

function isYesterday(prevKey: string, todayKey: string): boolean {
  const [py, pm, pd] = prevKey.split('-').map(Number)
  const [ty, tm, td] = todayKey.split('-').map(Number)
  const diffDays = Math.round((new Date(ty, tm - 1, td).getTime() - new Date(py, pm - 1, pd).getTime()) / 86400000)
  return diffDays === 1
}

export function applyGameResult(
  prev: PlayroomState,
  payload: RecordResultPayload
): { next: PlayroomState; newAchievements: string[] } {
  const today = getTodayKey()
  const nowIso = new Date().toISOString()
  const { gameId, won, score, timeSeconds = 0, isDaily, meta, xpBonus = 0 } = payload

  const prevGame = prev.games[gameId] ?? emptyStats()
  const nextGame: GameStats = {
    played: prevGame.played + 1,
    wins: prevGame.wins + (won ? 1 : 0),
    bestScore: Math.max(prevGame.bestScore, score),
    bestTime: won && timeSeconds > 0 ? (prevGame.bestTime === null ? timeSeconds : Math.min(prevGame.bestTime, timeSeconds)) : prevGame.bestTime,
    totalTimeSeconds: prevGame.totalTimeSeconds + Math.max(0, Math.round(timeSeconds)),
    lastPlayedAt: nowIso,
  }

  const nextStreak = won ? prev.currentStreak + 1 : 0
  const nextBestStreak = Math.max(prev.bestStreak, nextStreak)
  const recentlyPlayed = [
    { gameId, playedAt: nowIso, score, won },
    ...prev.recentlyPlayed.filter((r) => r.gameId !== gameId),
  ].slice(0, 10)

  const unlockedCupcakeSizes = new Set(prev.unlockedCupcakeSizes)
  if (gameId === 'cupcake' && won && meta?.cupcakeSize) {
    if (meta.cupcakeSize === 4) unlockedCupcakeSizes.add(5)
    if (meta.cupcakeSize === 5) unlockedCupcakeSizes.add(6)
    if (meta.cupcakeSize === 6) unlockedCupcakeSizes.add(8)
  }

  let daily = prev.daily.dateKey === today ? { ...prev.daily } : createInitialState().daily
  let dailyStreak = prev.dailyStreak
  let lastDailyDate = prev.lastDailyDate

  if (gameId === 'word' && isDaily && won && !daily.wordSolved) {
    daily = { ...daily, wordSolved: true, wordScore: score, wordAttempts: meta?.wordAttempts ?? 0 }
    if (lastDailyDate !== today) {
      dailyStreak = lastDailyDate && isYesterday(lastDailyDate, today) ? dailyStreak + 1 : 1
      lastDailyDate = today
    }
  }
  if (won && daily.bonusGameId === gameId && !daily.bonusCompleted) {
    daily = { ...daily, bonusCompleted: true }
  }

  const detectiveSolved = prev.detectiveSolved || (gameId === 'detective' && won && meta?.detectiveEnding === 'master')
  const detectiveBestEnding = gameId === 'detective' && meta?.detectiveEnding ? meta.detectiveEnding : prev.detectiveBestEnding

  const gainedXp = (won ? 80 : 25) + Math.min(120, Math.round(score / 25)) + xpBonus

  const next: PlayroomState = {
    ...prev,
    xp: prev.xp + gainedXp,
    totalPlayed: prev.totalPlayed + 1,
    totalWins: prev.totalWins + (won ? 1 : 0),
    totalPlaytimeSeconds: prev.totalPlaytimeSeconds + Math.max(0, Math.round(timeSeconds)),
    currentStreak: nextStreak,
    bestStreak: nextBestStreak,
    games: { ...prev.games, [gameId]: nextGame },
    recentlyPlayed,
    unlockedCupcakeSizes: Array.from(unlockedCupcakeSizes).sort((a, b) => a - b),
    daily,
    dailyStreak,
    lastDailyDate,
    detectiveSolved,
    detectiveBestEnding,
  }

  const earned = new Set(prev.achievements)
  const newAchievements: string[] = []
  const unlock = (id: string) => {
    if (!earned.has(id)) {
      earned.add(id)
      newAchievements.push(id)
    }
  }

  if (next.totalPlayed >= 1) unlock('first_play')
  if (next.totalWins >= 1) unlock('first_win')
  if (next.bestStreak >= 3) unlock('streak_3')
  if (next.bestStreak >= 7) unlock('streak_7')
  if (ALL_GAME_IDS.filter((id) => next.games[id].played > 0).length >= 6) unlock('explorer')
  if (gameId === 'jigsaw' && won) unlock('jigsaw_master')
  if (next.detectiveSolved) unlock('case_closed')
  if (gameId === 'escape' && won) unlock('vault_breaker')
  if (['runner', 'brick', 'bubble', 'match3'].includes(gameId) && score >= 1000) unlock('arcade_ace')
  if (daily.wordSolved) unlock('daily_hero')
  if (next.unlockedCupcakeSizes.includes(5)) unlock('bakery_chef')

  next.achievements = Array.from(earned)
  return { next, newAchievements }
}

export function formatTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

export function formatCompactNumber(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`
  return String(n)
}
