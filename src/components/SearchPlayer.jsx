
import React, { useState, useEffect, useRef } from 'react'

import {
  searchPlayers,
  getPlayersByMode
} from '../data/playerDatabase.js'

const MAX_SUGGESTIONS = 6

function SearchPlayer({
  onPlayerSelect,
  gameStarted,
  disabled,
  mode = 'international'
}) {
  const [searchTerm, setSearchTerm] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [filteredPlayers, setFilteredPlayers] = useState([])

  const inputRef = useRef(null)
  const suggestionsRef = useRef(null)

  // Search players from the unified database
  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredPlayers([])
      setShowSuggestions(false)
      return
    }

    const pool = getPlayersByMode(mode)

    const matches = searchPlayers(
      searchTerm,
      MAX_SUGGESTIONS,
      pool
    )

    setFilteredPlayers(matches)
    setShowSuggestions(matches.length > 0)

  }, [searchTerm, mode])

  // Close suggestions when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setShowSuggestions(false)
      }
    }

    document.addEventListener(
      'mousedown',
      handleClickOutside
    )

    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside
      )
    }
  }, [])

  // Select a player
  const handleSelect = (player) => {
    if (!player || disabled || !gameStarted) return

    setSearchTerm('')
    setFilteredPlayers([])
    setShowSuggestions(false)

    onPlayerSelect(player)
  }

  // Handle Enter key or form submission
  const handleSubmit = (event) => {
    event?.preventDefault()

    if (!searchTerm.trim() || disabled || !gameStarted) {
      return
    }

    const results = searchPlayers(
      searchTerm,
      MAX_SUGGESTIONS,
      getPlayersByMode(mode)
    )

    if (results.length > 0) {
      handleSelect(results[0])
    }
  }

  return (
    <div className="relative w-full max-w-md mx-auto">

      <form
        onSubmit={handleSubmit}
        className="relative flex items-center"
      >
        <span className="absolute left-4 text-gray-400 text-xl pointer-events-none">
          🔍
        </span>

        <input
          ref={inputRef}
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Enter cricketer name..."
          className="w-full pl-12 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
          disabled={!gameStarted || disabled}
          autoComplete="off"
        />
      </form>

      {showSuggestions && filteredPlayers.length > 0 && (
        <div
          ref={suggestionsRef}
          className="absolute top-full left-0 right-0 mt-2 bg-gray-800 border border-gray-700 rounded-lg shadow-xl overflow-hidden z-50 max-h-80 overflow-y-auto no-scrollbar"
        >
          {filteredPlayers.map((player) => (
            <button
              key={player.id}
              type="button"
              onClick={() => handleSelect(player)}
              className="w-full px-4 py-2.5 text-left hover:bg-gray-700 transition-colors flex items-center justify-between gap-3 border-b border-gray-700/40 last:border-b-0"
            >
              <div className="flex items-center gap-3 min-w-0">

                <div className="w-8 h-8 rounded-full bg-green-600 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                  {player.name?.charAt(0) || '?'}
                </div>

                <div className="min-w-0">

                  <div className="text-white font-medium text-sm truncate">
                    {player.name}
                  </div>

                  <div className="text-gray-400 text-xs truncate">
                    {player.country || 'Unknown country'}
                    {' • '}
                    {player.role || 'Unknown role'}
                  </div>

                </div>
              </div>

              <span className="text-gray-400 text-xs shrink-0">
                {player.country || '—'}
              </span>

            </button>
          ))}
        </div>
      )}

      {searchTerm.trim() &&
        filteredPlayers.length === 0 && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-gray-800 border border-gray-700 rounded-lg p-4 text-center text-gray-400 text-sm z-50">
            No cricketer found.
          </div>
        )}

    </div>
  )
}

export default SearchPlayer
