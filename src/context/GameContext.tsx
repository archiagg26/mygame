import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { ACHIEVEMENTS } from '../data/games'
import type {
  AchievementDef,
  GameId,
  PageRoute,
  PlayroomState,
  PuzzleCollection,
  PuzzleDef,
  RecordResultPayload,
} from '../types/game'
import { playSound, type SoundEffect } from '../utils/sound'
import { applyGameResult, createInitialState, loadState, saveState } from '../utils/storage'

interface GameContextValue {
  state: PlayroomState
  route: PageRoute
  navigate: (next: PageRoute) => void
  openGame: (gameId: GameId, mode?: 'daily' | 'normal') => void
  openStudio: (opts?: { puzzleId?: string; tab?: 'play' | 'create' | 'gallery' | 'room'; roomCode?: string }) => void
  toggleSound: () => void
  sfx: (effect: SoundEffect) => void
  recordResult: (payload: RecordResultPayload) => string[]
  toggleFavouriteGame: (gameId: GameId) => void
  toggleFavouritePuzzle: (puzzleId: string) => void
  addCustomPuzzle: (puzzle: PuzzleDef) => void
  addCollection: (name: string) => void
  addPuzzleToCollection: (collectionId: string, puzzleId: string) => void
  addRecentRoom: (roomCode: string, title: string) => void
  setPlayerName: (name: string) => void
  resetAllProgress: () => void
  toastQueue: AchievementDef[]
  dismissToast: (id: string) => void
}

const GameContext = createContext<GameContextValue | null>(null)

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PlayroomState>(() => loadState())
  const [route, setRoute] = useState<PageRoute>(() => {
    // Support shareable invite URLs like ?room=PV-ABC123
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const room = params.get('room')
      if (room) return { page: 'studio', tab: 'room', roomCode: room.toUpperCase() }
    }
    return { page: 'home' }
  })
  const [toastQueue, setToastQueue] = useState<AchievementDef[]>([])

  useEffect(() => {
    saveState(state)
  }, [state])

  const sfx = useCallback((effect: SoundEffect) => playSound(effect, state.soundEnabled), [state.soundEnabled])

  const navigate = useCallback((next: PageRoute) => {
    setRoute(next)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [])

  const openGame = useCallback(
    (gameId: GameId, mode: 'daily' | 'normal' = 'normal') => {
      playSound('pop', state.soundEnabled)
      if (gameId === 'jigsaw') {
        setRoute({ page: 'studio', tab: 'gallery' })
      } else {
        setRoute({ page: 'game', gameId, mode })
      }
      window.scrollTo({ top: 0, behavior: 'auto' })
    },
    [state.soundEnabled]
  )

  const openStudio = useCallback(
    (opts?: { puzzleId?: string; tab?: 'play' | 'create' | 'gallery' | 'room'; roomCode?: string }) => {
      playSound('pop', state.soundEnabled)
      setRoute({ page: 'studio', ...opts })
      window.scrollTo({ top: 0, behavior: 'auto' })
    },
    [state.soundEnabled]
  )

  const toggleSound = useCallback(() => {
    setState((prev) => {
      const nextSound = !prev.soundEnabled
      if (nextSound) playSound('click', true)
      return { ...prev, soundEnabled: nextSound }
    })
  }, [])

  const dismissToast = useCallback((id: string) => {
    setToastQueue((prev) => prev.filter((item) => item.id !== id))
  }, [])

  const unlockAchievementDirect = useCallback((id: string) => {
    setState((prev) => {
      if (prev.achievements.includes(id)) return prev
      const def = ACHIEVEMENTS.find((a) => a.id === id)
      if (def) {
        setTimeout(() => {
          setToastQueue((q) => (q.some((x) => x.id === id) ? q : [...q, def]))
          playSound('badge', prev.soundEnabled)
        }, 250)
      }
      return {
        ...prev,
        xp: prev.xp + (def?.xpReward ?? 100),
        achievements: [...prev.achievements, id],
      }
    })
  }, [])

  const recordResult = useCallback((payload: RecordResultPayload) => {
    let earned: string[] = []
    setState((prev) => {
      const { next, newAchievements } = applyGameResult(prev, payload)
      earned = newAchievements
      if (newAchievements.length > 0) {
        const defs = newAchievements
          .map((id) => ACHIEVEMENTS.find((a) => a.id === id))
          .filter((x): x is AchievementDef => Boolean(x))
        if (defs.length > 0) {
          setTimeout(() => {
            setToastQueue((q) => {
              const existing = new Set(q.map((t) => t.id))
              return [...q, ...defs.filter((d) => !existing.has(d.id))]
            })
            playSound('badge', next.soundEnabled)
          }, 300)
        }
      }
      return next
    })
    return earned
  }, [])

  const toggleFavouriteGame = useCallback((gameId: GameId) => {
    setState((prev) => {
      const has = prev.favouriteGames.includes(gameId)
      return {
        ...prev,
        favouriteGames: has
          ? prev.favouriteGames.filter((id) => id !== gameId)
          : [...prev.favouriteGames, gameId],
      }
    })
  }, [])

  const toggleFavouritePuzzle = useCallback((puzzleId: string) => {
    setState((prev) => {
      const has = prev.favouritePuzzles.includes(puzzleId)
      return {
        ...prev,
        favouritePuzzles: has
          ? prev.favouritePuzzles.filter((id) => id !== puzzleId)
          : [...prev.favouritePuzzles, puzzleId],
      }
    })
  }, [])

  const addCustomPuzzle = useCallback(
    (puzzle: PuzzleDef) => {
      setState((prev) => ({
        ...prev,
        customPuzzles: [puzzle, ...prev.customPuzzles].slice(0, 20),
        xp: prev.xp + 75,
      }))
      unlockAchievementDirect('puzzle_creator')
    },
    [unlockAchievementDirect]
  )

  const addCollection = useCallback((name: string) => {
    const clean = name.trim()
    if (!clean) return
    const col: PuzzleCollection = {
      id: `col_${Date.now()}`,
      name: clean,
      puzzleIds: [],
      createdAt: new Date().toISOString().slice(0, 10),
    }
    setState((prev) => ({ ...prev, collections: [col, ...prev.collections] }))
  }, [])

  const addPuzzleToCollection = useCallback((collectionId: string, puzzleId: string) => {
    setState((prev) => ({
      ...prev,
      collections: prev.collections.map((c) =>
        c.id === collectionId && !c.puzzleIds.includes(puzzleId)
          ? { ...c, puzzleIds: [...c.puzzleIds, puzzleId] }
          : c
      ),
    }))
  }, [])

  const addRecentRoom = useCallback((roomCode: string, title: string) => {
    setState((prev) => ({
      ...prev,
      recentRooms: [
        { roomCode, title, joinedAt: new Date().toISOString() },
        ...prev.recentRooms.filter((r) => r.roomCode !== roomCode),
      ].slice(0, 8),
    }))
  }, [])

  const setPlayerName = useCallback((name: string) => {
    const clean = name.trim().slice(0, 22)
    if (!clean) return
    setState((prev) => ({ ...prev, playerName: clean }))
  }, [])

  const resetAllProgress = useCallback(() => {
    const fresh = createInitialState()
    setState({ ...fresh, soundEnabled: state.soundEnabled })
    saveState({ ...fresh, soundEnabled: state.soundEnabled })
  }, [state.soundEnabled])

  return (
    <GameContext.Provider
      value={{
        state,
        route,
        navigate,
        openGame,
        openStudio,
        toggleSound,
        sfx,
        recordResult,
        toggleFavouriteGame,
        toggleFavouritePuzzle,
        addCustomPuzzle,
        addCollection,
        addPuzzleToCollection,
        addRecentRoom,
        setPlayerName,
        resetAllProgress,
        toastQueue,
        dismissToast,
      }}
    >
      {children}
    </GameContext.Provider>
  )
}

export function usePlayroom() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('usePlayroom must be used within GameProvider')
  return ctx
}
