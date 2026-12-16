
import { players as internationalPlayers } from './players.js'
import { iplPlayers } from './iplPlayers.js'
import {
  normalizeName,
  canonicalName
} from './playerAliases.js'

const playerMap = new Map()

// Load existing international players.
internationalPlayers.forEach(player => {
  const key = canonicalName(player.name)

  if (!key) return

  playerMap.set(key, {
    ...player,
    aliases: [...new Set([
      player.name,
      ...(player.aliases || [])
    ])],
    ipl: null,
    source: 'legacy-international'
  })
})

// Merge IPL players into the same database.
iplPlayers.forEach(iplPlayer => {
  const key = canonicalName(iplPlayer.name)
  const existing = playerMap.get(key)

  if (existing) {
    playerMap.set(key, {
      ...existing,

      cricsheetId: iplPlayer.cricsheetId,

      aliases: [...new Set([
        ...existing.aliases,
        ...iplPlayer.aliases
      ])],

      country:
        existing.country || iplPlayer.country,

      battingStyle:
        existing.battingStyle || iplPlayer.battingStyle,

      bowlingStyle:
        existing.bowlingStyle ?? iplPlayer.bowlingStyle,

      role:
        existing.role || iplPlayer.role,

      ipl: iplPlayer.ipl,
      source: 'legacy-international+ipl-csv'
    })
  } else {
    playerMap.set(key, iplPlayer)
  }
})

export const players = Array.from(playerMap.values())

const playersById = new Map(
  players.map(player => [player.id, player])
)

export function findPlayerById(id) {
  return playersById.get(id)
}

export function searchPlayers(query, limit = 10, pool = players) {
  const term = normalizeName(query)

  if (!term) return []

  return pool
    .map(player => {
      const names = [
        player.name,
        ...(player.aliases || [])
      ].map(normalizeName)

      let rank = 0

      if (names.some(name => name === term)) {
        rank = 3
      } else if (names.some(name => name.startsWith(term))) {
        rank = 2
      } else if (names.some(name => name.includes(term))) {
        rank = 1
      }

      return { player, rank }
    })
    .filter(result => result.rank > 0)
    .sort((a, b) =>
      b.rank - a.rank ||
      a.player.name.localeCompare(b.player.name)
    )
    .slice(0, limit)
    .map(result => result.player)
}

export function getPlayersByMode(mode = 'international') {
  if (mode === 'ipl') {
    return players.filter(player => player.ipl !== null)
  }

  return players.filter(player =>
    player.source?.includes('legacy-international')
  )
}

export function getEligibleTargets(mode = 'international') {
  const pool = getPlayersByMode(mode)

  return pool.filter(player => {
    if (mode === 'ipl') {
      return (
        player.ipl?.matches >= 10 &&
        player.battingStyle != null &&
        player.ipl?.runs != null &&
        player.ipl?.wickets != null
      )
    }

    return (
      player.country &&
      player.role &&
      player.battingStyle &&
      player.dateOfBirth &&
      player.debutYear &&
      player.matches &&
      player.runs &&
      player.wickets
    )
  })
}

console.log('Total unique players:', players.length)
console.log('IPL records:', iplPlayers.length)
console.log('International records:', internationalPlayers.length)
console.log('IPL targets:', getEligibleTargets('ipl').length)
console.log(
  'International targets:',
  getEligibleTargets('international').length
)

export default players
