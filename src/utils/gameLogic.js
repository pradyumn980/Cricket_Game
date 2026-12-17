
import {
  players,
  findPlayerById,
  getEligibleTargets
} from '../data/playerDatabase.js'

export { findPlayerById }

export function getRandomPlayer(mode = 'international') {
  const pool = getEligibleTargets(mode)

  if (!pool.length) return null

  return pool[Math.floor(Math.random() * pool.length)]
}

export function getDailyPlayer(mode = 'international') {
  const pool = getEligibleTargets(mode)

  if (!pool.length) return null

  const day = Math.floor(Date.now() / 86400000)

  return pool[day % pool.length]
}

function isMissing(value) {
  return (
    value === null ||
    value === undefined ||
    value === '' ||
    (typeof value === 'number' && !Number.isFinite(value))
  )
}

function normalizeCategory(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
}

function compareCategorical(guess, target) {
  if (isMissing(guess) || isMissing(target)) {
    return {
      status: 'unknown',
      value: guess ?? null,
      direction: null
    }
  }

  return {
    status:
      normalizeCategory(guess) === normalizeCategory(target)
        ? 'correct'
        : 'incorrect',

    value: guess,
    direction: null
  }
}

function compareNumerical(guess, target, type = 'standard') {
  if (isMissing(guess) || isMissing(target)) {
    return {
      status: 'unknown',
      value: guess ?? null,
      direction: null
    }
  }

  const g = Number(guess)
  const t = Number(target)

  if (!Number.isFinite(g) || !Number.isFinite(t)) {
    return {
      status: 'unknown',
      value: null,
      direction: null
    }
  }

  const difference = Math.abs(g - t)

  if (difference === 0) {
    return {
      status: 'correct',
      value: g,
      direction: null
    }
  }

  const direction = t > g ? 'higher' : 'lower'

  const thresholds = {
    standard: [2, 5],
    matches: [10, 30],
    runs: [500, 2000],
    wickets: [10, 30]
  }

  const [close, moderate] =
    thresholds[type] || thresholds.standard

  let status = 'different'

  if (difference <= close) {
    status = 'close'
  } else if (difference <= moderate) {
    status = 'moderate'
  }

  return { status, value: g, direction }
}

function calculateAge(dateString) {
  if (!dateString) return null

  const birthDate = new Date(dateString)

  if (Number.isNaN(birthDate.getTime())) return null

  const today = new Date()

  let age =
    today.getFullYear() - birthDate.getFullYear()

  const month =
    today.getMonth() - birthDate.getMonth()

  if (
    month < 0 ||
    (month === 0 &&
      today.getDate() < birthDate.getDate())
  ) {
    age--
  }

  return age >= 0 ? age : null
}

function sumStats(stats) {
  if (isMissing(stats)) return null

  if (typeof stats === 'number') {
    return stats
  }

  const values = ['test', 'odi', 't20i'].map(
    format => stats[format]
  )

  // Do not present a partial total as a career total.
  if (values.some(value =>
    isMissing(value) || !Number.isFinite(Number(value))
  )) {
    return null
  }

  return values.reduce(
    (total, value) => total + Number(value),
    0
  )
}

export function getPlayerRuns(
  player,
  mode = 'international'
) {
  if (!player) return null

  return mode === 'ipl'
    ? player.ipl?.runs ?? null
    : sumStats(player.runs)
}

export function getPlayerWickets(
  player,
  mode = 'international'
) {
  if (!player) return null

  return mode === 'ipl'
    ? player.ipl?.wickets ?? null
    : sumStats(player.wickets)
}

export function getPlayerMatches(
  player,
  mode = 'international'
) {
  if (!player) return null

  return mode === 'ipl'
    ? player.ipl?.matches ?? null
    : sumStats(player.matches)
}


function calculateSimilarityScore(comparison) {
  const weights = {
    correct: 1,
    close: 0.6,
    moderate: 0.3,
    incorrect: 0,
    different: 0
  }

  const validAttributes = Object.values(comparison)
    .filter(attribute =>
      attribute &&
      Object.prototype.hasOwnProperty.call(
        weights,
        attribute.status
      )
    )

  if (validAttributes.length === 0) {
    return 0
  }

  const total = validAttributes.reduce(
    (sum, attribute) =>
      sum + weights[attribute.status],
    0
  )

  const score = Math.round(
    (total / validAttributes.length) * 100
  )

  return Number.isFinite(score)
    ? Math.max(0, Math.min(100, score))
    : 0
}


export function comparePlayers(
  guessIdOrObj,
  targetIdOrObj,
  mode = 'international'
) {
  const guess = typeof guessIdOrObj === 'string'
    ? findPlayerById(guessIdOrObj)
    : guessIdOrObj

  const target = typeof targetIdOrObj === 'string'
    ? findPlayerById(targetIdOrObj)
    : targetIdOrObj

  if (!guess || !target) {
    throw new Error('Invalid player')
  }

  const result = {
    country: compareCategorical(
      guess.country,
      target.country
    ),

    role: compareCategorical(
      guess.role,
      target.role
    ),

    battingStyle: compareCategorical(
      guess.battingStyle,
      target.battingStyle
    ),

    bowlingStyle: compareCategorical(
      guess.bowlingStyle,
      target.bowlingStyle
    ),

    age: compareNumerical(
      calculateAge(guess.dateOfBirth),
      calculateAge(target.dateOfBirth)
    ),

    debutYear: compareNumerical(
      mode === 'ipl' ? null : guess.debutYear,
      mode === 'ipl' ? null : target.debutYear
    ),

    matches: compareNumerical(
      getPlayerMatches(guess, mode),
      getPlayerMatches(target, mode),
      'matches'
    ),

    runs: compareNumerical(
      getPlayerRuns(guess, mode),
      getPlayerRuns(target, mode),
      'runs'
    ),

    wickets: compareNumerical(
      getPlayerWickets(guess, mode),
      getPlayerWickets(target, mode),
      'wickets'
    )
  }

  result.similarityScore =
    guess.id === target.id
      ? 100
      : Math.min(99, calculateSimilarityScore(result))

  return result
}

export default {
  comparePlayers,
  findPlayerById,
  getRandomPlayer,
  getDailyPlayer
}
