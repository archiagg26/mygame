export type GameId =
  // Puzzle (7)
  | 'jigsaw'
  | 'sudoku'
  | 'nonogram'
  | 'g2048'
  | 'cupcake'
  | 'word'
  | 'memory'
  // Arcade (6)
  | 'bubble'
  | 'brick'
  | 'runner'
  | 'match3'
  | 'snake'
  | 'flappy'
  // Mystery (3)
  | 'detective'
  | 'hidden'
  | 'escape'
  // Bonus Preserved
  | 'spot'
  | 'cats'
  // Iconic Classics (6)
  | 'tictactoe'
  | 'connect4'
  | 'hangman'
  | 'rps'
  | 'simon'
  | 'mole'
  | 'firewater'

export type GameCategory = 'Puzzle' | 'Arcade' | 'Mystery'

export type DifficultyLabel = 'Easy' | 'Medium' | 'Hard' | 'All Levels' | 'Story'

export type PlayerMode = 'Single Player' | 'Single & Co-op'

export type PageRoute =
  | { page: 'home' }
  | { page: 'games' }
  | { page: 'studio'; puzzleId?: string; tab?: 'play' | 'create' | 'gallery' | 'room'; roomCode?: string }
  | { page: 'multiplayer' }
  | { page: 'collection' }
  | { page: 'leaderboard' }
  | { page: 'game'; gameId: GameId; mode?: 'daily' | 'normal' }

export interface GameMeta {
  id: GameId
  title: string
  tagline: string
  description: string
  category: GameCategory
  difficulty: DifficultyLabel
  playerMode: PlayerMode
  estimatedTime: string
  accentFrom: string
  accentTo: string
  accentColor: string
  plays: number
  rating: number
  featured?: boolean
  trending?: boolean
  isNew?: boolean
  isMultiplayer?: boolean
  highlights: string[]
}

export interface AchievementDef {
  id: string
  title: string
  description: string
  xpReward: number
  icon: string
  accent: string
}

export interface GameStats {
  played: number
  wins: number
  bestScore: number
  bestTime: number | null
  totalTimeSeconds: number
  lastPlayedAt: string | null
}

export interface RecentlyPlayedEntry {
  gameId: GameId
  playedAt: string
  score: number
  won: boolean
}

export type PuzzleCategory =
  | 'Nature'
  | 'Animals'
  | 'Architecture'
  | 'Art'
  | 'Food'
  | 'Travel'
  | 'Space'
  | 'Abstract'
  | 'Community Creations'

export type PuzzlePieceCount = 9 | 16 | 25 | 50 | 100 | 200 | 500

export interface PuzzleDef {
  id: string
  title: string
  description: string
  category: PuzzleCategory
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Expert'
  pieceCount: PuzzlePieceCount
  imageUrl: string
  creatorName: string
  plays: number
  isCustom?: boolean
  createdAt: string
}

export interface PuzzleCollection {
  id: string
  name: string
  puzzleIds: string[]
  createdAt: string
}

export interface DailyChallengeRecord {
  dateKey: string
  wordSolved: boolean
  wordScore: number
  wordAttempts: number
  bonusGameId: GameId
  bonusCompleted: boolean
  puzzleOfDayId: string
}

export interface PlayroomState {
  soundEnabled: boolean
  playerName: string
  xp: number
  totalPlayed: number
  totalWins: number
  totalPlaytimeSeconds: number
  currentStreak: number
  bestStreak: number
  games: Record<GameId, GameStats>
  recentlyPlayed: RecentlyPlayedEntry[]
  unlockedCupcakeSizes: number[]
  achievements: string[]
  favouriteGames: GameId[]
  favouritePuzzles: string[]
  customPuzzles: PuzzleDef[]
  collections: PuzzleCollection[]
  recentRooms: { roomCode: string; title: string; joinedAt: string }[]
  dailyStreak: number
  lastDailyDate: string | null
  daily: DailyChallengeRecord
  detectiveBestEnding: string | null
  detectiveSolved: boolean
}

export interface RecordResultPayload {
  gameId: GameId
  won: boolean
  score: number
  timeSeconds?: number
  isDaily?: boolean
  xpBonus?: number
  meta?: {
    cupcakeSize?: number
    detectiveEnding?: string
    memoryMoves?: number
    wordAttempts?: number
    perfectLives?: boolean
    catGridSize?: number
    hintsUsed?: number
    puzzlePieces?: number
  }
}
