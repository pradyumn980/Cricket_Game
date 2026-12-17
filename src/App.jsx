import React, { useState, useEffect } from 'react'
import Header from './components/Header'
import GameBoard from './components/GameBoard'
import GameOverModal from './components/GameOverModal'
import HowToPlay from './components/HowToPlay'
import Leaderboard from './components/Leaderboard'
import Stats from './components/Stats'
import { getRandomPlayer, getDailyPlayer, comparePlayers } from './utils/gameLogic'

function App() {
  const [gameMode, setGameMode] = useState('international')
  const [activeTab, setActiveTab] = useState('play')
  const [targetPlayer, setTargetPlayer] = useState(null)
  const [gameStarted, setGameStarted] = useState(false)
  const [gameOver, setGameOver] = useState(false)
  const [won, setWon] = useState(false)
  const [isQuit, setIsQuit] = useState(false)
  const [guesses, setGuesses] = useState([])
  const [attempts, setAttempts] = useState(0)
  const [maxAttempts] = useState(9999)
  const [hintsRemaining, setHintsRemaining] = useState(3)
  const [hintMessage, setHintMessage] = useState('')
  const [score, setScore] = useState(0)
  const [highScores, setHighScores] = useState([])
  const [stats, setStats] = useState({
    totalGames: 0,
    gamesWon: 0,
    averageScore: 0,
    streak: 0
  })

  // Load high scores and stats from localStorage on mount
  useEffect(() => {
    const savedHighScores = localStorage.getItem('cricket-high-scores')
    const savedStats = localStorage.getItem('cricket-stats')

    if (savedHighScores) {
      try {
        setHighScores(JSON.parse(savedHighScores))
      } catch (error) {
        console.error('Unable to parse saved high scores:', error)
      }
    }
    if (savedStats) {
      try {
        setStats(JSON.parse(savedStats))
      } catch (error) {
        console.error('Unable to parse saved stats:', error)
      }
    }
  }, [])

  // Save high scores and stats to localStorage when they change
  useEffect(() => {
    localStorage.setItem('cricket-high-scores', JSON.stringify(highScores))
  }, [highScores])

  useEffect(() => {
    localStorage.setItem('cricket-stats', JSON.stringify(stats))
  }, [stats])

  const resetLeaderboard = () => {
    setHighScores([])
  }

  const resetStats = () => {
    setStats({ totalGames: 0, gamesWon: 0, averageScore: 0, streak: 0 })
  }

  // Get a new random target player (different each session/page refresh)
  const getNewTargetPlayer = () => {
  const newTarget = getRandomPlayer(gameMode)

  if (!newTarget) {
    alert('No eligible players available.')
    return false
  }

  setTargetPlayer(newTarget)
  setScore(0)

  return true
}

  // Start a new game
  const startNewGame = () => {
    if (!getNewTargetPlayer()) return
    setGameStarted(true)
    setGameOver(false)
    setWon(false)
    setIsQuit(false)
    setGuesses([])
    setAttempts(0)
    setHintsRemaining(3)
    setHintMessage('')
    setScore(0)
  }

  // Handle player quit and reveal answer
  const handleQuit = () => {
    if (!gameStarted || gameOver || !targetPlayer) return

    const confirmed = window.confirm("Are you sure you want to quit? This will reveal the cricketer!")
    if (!confirmed) return

    setWon(false)
    setIsQuit(true)
    setGameOver(true)

    setStats(prev => ({
      ...prev,
      totalGames: prev.totalGames + 1,
      streak: 0
    }))
  }

  // Handle player guess
  const handleGuess = (guessedPlayer) => {
    if (!gameStarted || gameOver || !targetPlayer || !guessedPlayer) return

    const newGuess = {
      id: guessedPlayer.id,
      name: guessedPlayer.name,
      country: guessedPlayer.country,
      role: guessedPlayer.role,
      battingStyle: guessedPlayer.battingStyle,
      bowlingStyle: guessedPlayer.bowlingStyle,
      dateOfBirth: guessedPlayer.dateOfBirth,
      debutYear: guessedPlayer.debutYear,
      matches: guessedPlayer.matches,
      runs: guessedPlayer.runs,
      wickets: guessedPlayer.wickets,
      image: guessedPlayer.image
    }

    // Compare with target player
const comparison = comparePlayers(
  guessedPlayer,
  targetPlayer,
  gameMode
)
    // Calculate new score based on comparison
    let guessScore = 0
  const allCorrect =
  guessedPlayer.id === targetPlayer.id

    if (allCorrect) {
      guessScore = 250
      setWon(true)
      setGameOver(true)
      setAttempts(prev => prev + 1)
      setScore(prev => prev + guessScore)

      setStats(prev => {
  const totalGames = prev.totalGames + 1

  const averageScore =
    ((prev.averageScore * prev.totalGames) +
      guessScore) / totalGames

  return {
    ...prev,
    totalGames,
    gamesWon: prev.gamesWon,
    averageScore,
    streak: 0
  }
})

      const newScoreEntry = {
        id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
        name: targetPlayer.name,
        date: new Date().toLocaleDateString(),
        score: guessScore,
        attempts: attempts + 1,
        target: targetPlayer.name,
        hintsUsed: 3 - hintsRemaining
      }
      setHighScores(prev => [newScoreEntry, ...prev].sort((a, b) => b.score - a.score).slice(0, 10))
      setGuesses(prev => [...prev, { ...newGuess, comparison, score: guessScore, player: guessedPlayer }])
      return
    }

    guessScore = Number.isFinite(comparison.similarityScore)
  ? comparison.similarityScore
  : 0

setScore(prev => {
  const previousScore = Number.isFinite(prev) ? prev : 0
  return previousScore + guessScore
})
    setAttempts(prev => prev + 1)

    setStats(prev => {
      const totalGames = prev.totalGames + 1
      const averageScore = ((prev.averageScore * prev.totalGames) + guessScore) / totalGames
      return {
        ...prev,
        totalGames,
        gamesWon: prev.gamesWon,
        averageScore,
        streak: 0
      }
    })

    setGuesses(prev => [...prev, { ...newGuess, comparison, score: guessScore, player: guessedPlayer }])
    // Game now ends only when player wins (all attributes correct)
    // No more attempt limit - unlimited guesses!
  }

  // Get hint
  const getHint = () => {
    if (hintsRemaining <= 0 || !targetPlayer || !gameStarted || gameOver) return

    setHintsRemaining(prev => prev - 1)
    if (!hintTypes.length) return
    // Generate hint based on target player
    const hintTypes = [
  targetPlayer.country
    ? `The cricketer is from ${targetPlayer.country}`
    : null,

  targetPlayer.role
    ? `Playing role: ${targetPlayer.role}`
    : null,

  targetPlayer.battingStyle
    ? `Batting style: ${targetPlayer.battingStyle}`
    : null,

  targetPlayer.bowlingStyle
    ? `Bowling style: ${targetPlayer.bowlingStyle}`
    : null,

  gameMode === 'ipl' && targetPlayer.ipl?.matches != null
    ? `IPL matches: ${targetPlayer.ipl.matches}`
    : null
].filter(Boolean)

    // Get unused hint
    const usedHints = 3 - hintsRemaining
    const hint = hintTypes[usedHints % hintTypes.length]
    setHintMessage(hint)

    // Auto-hide hint after 5 seconds
    setTimeout(() => {
      setHintMessage('')
    }, 5000)
  }

  // Share game results
  const shareGame = () => {
    const text = `I scored ${score} points guessing ${targetPlayer.name} in ${attempts} ${attempts === 1 ? 'guess' : 'guesses'} on Guess the Cricketer! #CricketGame`

    if (navigator.share) {
      navigator.share({
        title: 'Guess the Cricketer - Game Results',
        text: text
      })
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(text).then(() => {
        alert('Results copied to clipboard!')
      })
    }
  }

  // Render content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'how-to-play':
        return <HowToPlay onClose={() => setActiveTab('play')} />
      case 'leaderboard':
        return <Leaderboard leaderboard={highScores} onReset={resetLeaderboard} />
      case 'stats':
        return <Stats stats={{
          gamesPlayed: stats.totalGames,
          gamesWon: stats.gamesWon,
          winPercentage: stats.totalGames ? Math.round((stats.gamesWon / stats.totalGames) * 100) : 0,
          averageAttempts: stats.totalGames ? (stats.totalGames / Math.max(stats.gamesWon, 1)).toFixed(1) : 0,
          bestScore: Math.max(...highScores.map((entry) => entry.score), 0),
          currentStreak: stats.streak
        }} onReset={resetStats} />
      default:
        return (
          <GameBoard
            gameStarted={gameStarted}
            gameOver={gameOver}
            won={won}
            targetPlayer={targetPlayer}
            guesses={guesses}
            attempts={attempts}
            maxAttempts={maxAttempts}
            hintsRemaining={hintsRemaining}
            hintMessage={hintMessage}
            score={score}
            onGuess={handleGuess}
            onGetHint={getHint}
            onNewGame={startNewGame}
            onQuit={handleQuit}
            isQuit={isQuit}
          />
        )
    }
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <Header onNavigate={setActiveTab} activeTab={activeTab} />

      <main className="container mx-auto px-4 py-6">
        {!gameStarted && activeTab === 'play' && (
          <div className="max-w-2xl mx-auto text-center py-12">
            <h2 className="text-3xl font-bold text-white mb-4">Welcome to Guess the Cricketer!</h2>
            <p className="text-gray-400 mb-6">
              Guess today's cricketer based on various statistics and hints.
              You have unlimited guesses to identify the player! Keep trying until you get it right.
            </p>
            <div className="flex justify-center gap-3 mb-6">
  <button
    onClick={() => setGameMode('international')}
    className={`px-5 py-3 rounded-lg border transition-all ${
      gameMode === 'international'
        ? 'bg-green-600 border-green-500 text-white'
        : 'bg-gray-800 border-gray-700 text-gray-400'
    }`}
  >
    🌍 International
  </button>

  <button
    onClick={() => setGameMode('ipl')}
    className={`px-5 py-3 rounded-lg border transition-all ${
      gameMode === 'ipl'
        ? 'bg-green-600 border-green-500 text-white'
        : 'bg-gray-800 border-gray-700 text-gray-400'
    }`}
  >
    🏏 IPL
  </button>
</div>
<GameBoard
  mode={gameMode}
  // Keep all your existing props.
/>
            <button
              onClick={startNewGame}
              className="px-8 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-lg"
            >
              Start Game
            </button>
          </div>
        )}

        {renderContent()}
      </main>

      {gameOver && targetPlayer && (
        <GameOverModal
          won={won}
          isQuit={isQuit}
          targetPlayer={targetPlayer}
          score={score}
          attempts={attempts}
          hintsUsed={3 - hintsRemaining}
          onPlayAgain={startNewGame}
          onShare={shareGame}
        />
      )}
    </div>
  )
}

export default App