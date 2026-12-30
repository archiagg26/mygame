import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AchievementToast } from './components/common/AchievementToast'
import { Footer } from './components/common/Footer'
import { Navbar } from './components/common/Navbar'
import { BrickBreakerGame } from './components/games/brick/BrickBreakerGame'
import { BubbleShooterGame } from './components/games/bubble/BubbleShooterGame'
import { DontWakeCatGame } from './components/games/cats/DontWakeCatGame'
import { ConnectFourGame } from './components/games/connect4/ConnectFourGame'
import { CupcakeGame } from './components/games/cupcake/CupcakeGame'
import { DetectiveGame } from './components/games/detective/DetectiveGame'
import { EscapeRoomGame } from './components/games/escape/EscapeRoomGame'
import { FireWaterGame } from './components/games/firewater/FireWaterGame'
import { SkyDriftGame } from './components/games/flappy/SkyDriftGame'
import { Game2048 } from './components/games/g2048/Game2048'
import { HangmanGame } from './components/games/hangman/HangmanGame'
import { HiddenObjectsGame } from './components/games/hidden/HiddenObjectsGame'
import { Match3Game } from './components/games/match3/Match3Game'
import { MemoryGame } from './components/games/memory/MemoryGame'
import { WhackAMoleGame } from './components/games/mole/WhackAMoleGame'
import { NonogramGame } from './components/games/nonogram/NonogramGame'
import { RockPaperScissorsGame } from './components/games/rps/RockPaperScissorsGame'
import { NeonRunnerGame } from './components/games/runner/NeonRunnerGame'
import { SimonSaysGame } from './components/games/simon/SimonSaysGame'
import { CyberSnakeGame } from './components/games/snake/CyberSnakeGame'
import { SpotDifferenceGame } from './components/games/spot/SpotDifferenceGame'
import { SudokuGame } from './components/games/sudoku/SudokuGame'
import { TicTacToeGame } from './components/games/tictactoe/TicTacToeGame'
import { WordDetectiveGame } from './components/games/word/WordDetectiveGame'
import { AllGamesPage } from './components/home/AllGamesPage'
import { CollectionPage } from './components/home/CollectionPage'
import { HomePage } from './components/home/HomePage'
import { LeaderboardPage } from './components/home/LeaderboardPage'
import { MultiplayerPage } from './components/home/MultiplayerPage'
import { PuzzleStudioPage } from './components/studio/PuzzleStudioPage'
import { GameProvider, usePlayroom } from './context/GameContext'

function PlayverseRouter() {
  const { route } = usePlayroom()

  const viewKey =
    route.page === 'game'
      ? `game-${route.gameId}-${route.mode ?? 'normal'}`
      : route.page === 'studio'
      ? `studio-${route.tab ?? 'gallery'}-${route.roomCode ?? ''}`
      : route.page

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }, [viewKey])

  const renderContent = () => {
    switch (route.page) {
      case 'home':
        return <HomePage />
      case 'games':
        return <AllGamesPage />
      case 'studio':
        return (
          <PuzzleStudioPage
            initialTab={route.tab ?? 'gallery'}
            initialPuzzleId={route.puzzleId}
            initialRoomCode={route.roomCode}
          />
        )
      case 'multiplayer':
        return <MultiplayerPage />
      case 'collection':
        return <CollectionPage />
      case 'leaderboard':
        return <LeaderboardPage />
      case 'game':
        switch (route.gameId) {
          case 'jigsaw':
            return <PuzzleStudioPage initialTab="gallery" />
          case 'sudoku':
            return <SudokuGame />
          case 'nonogram':
            return <NonogramGame />
          case 'g2048':
            return <Game2048 />
          case 'bubble':
            return <BubbleShooterGame />
          case 'brick':
            return <BrickBreakerGame />
          case 'runner':
            return <NeonRunnerGame />
          case 'match3':
            return <Match3Game />
          case 'snake':
            return <CyberSnakeGame />
          case 'flappy':
            return <SkyDriftGame />
          case 'hidden':
            return <HiddenObjectsGame />
          case 'escape':
            return <EscapeRoomGame />
          // Preserved originals reskinned seamlessly in dark noir theme
          case 'detective':
            return <div className="pv-legacy-dark"><DetectiveGame /></div>
          case 'cupcake':
            return <div className="pv-legacy-dark"><CupcakeGame /></div>
          case 'memory':
            return <div className="pv-legacy-dark"><MemoryGame /></div>
          case 'word':
            return <div className="pv-legacy-dark"><WordDetectiveGame initialDaily={route.mode === 'daily'} /></div>
          case 'spot':
            return <div className="pv-legacy-dark"><SpotDifferenceGame /></div>
          case 'cats':
            return <div className="pv-legacy-dark"><DontWakeCatGame /></div>
          // Iconic Well-Known Classics
          case 'tictactoe':
            return <TicTacToeGame />
          case 'connect4':
            return <ConnectFourGame />
          case 'hangman':
            return <HangmanGame />
          case 'rps':
            return <RockPaperScissorsGame />
          case 'simon':
            return <SimonSaysGame />
          case 'mole':
            return <WhackAMoleGame />
          case 'firewater':
            return <FireWaterGame />
        }
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={viewKey}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            {renderContent()}
          </motion.div>
        </AnimatePresence>
      </main>
      <Footer />
      <AchievementToast />
    </div>
  )
}

export default function App() {
  return (
    <GameProvider>
      <PlayverseRouter />
    </GameProvider>
  )
}
