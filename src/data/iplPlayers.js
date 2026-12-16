
import csvText from '../../ipl_player_summary.csv?raw'

function parseCSV(text) {
  const rows = []
  let row = []
  let field = ''
  let inQuotes = false

  text = text
    .replace(/^\uFEFF/, '')
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')

  for (let i = 0; i < text.length; i++) {
    const char = text[i]

    if (inQuotes) {
      if (char === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += char
      }
    } else if (char === '"') {
      inQuotes = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n') {
      row.push(field)
      rows.push(row)
      row = []
      field = ''
    } else {
      field += char
    }
  }

  if (field !== '' || row.length > 0) {
    row.push(field)
    rows.push(row)
  }

  return rows.filter(row =>
    row.some(cell => cell.trim() !== '')
  )
}

function toNumber(value) {
  if (value == null || String(value).trim() === '') {
    return null
  }

  const number = Number(value)

  return Number.isFinite(number) ? number : null
}

function cleanText(value) {
  const text = String(value ?? '').trim()

  if (!text || /^(none|nan|null|nil|n\/a)$/i.test(text)) {
    return null
  }

  return text
}

function normalizeBattingStyle(style) {
  const value = cleanText(style)?.toLowerCase()

  if (!value) return null
  if (value.startsWith('left')) return 'Left Hand'
  if (value.startsWith('right')) return 'Right Hand'

  return null
}

function normalizeBowlingStyle(style) {
  const value = cleanText(style)

  if (!value) return null

  return value
    .replace(/offbreak/gi, 'Off Break')
    .replace(/legbreak/gi, 'Leg Break')
    .replace(/[-_]/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, char => char.toUpperCase())
}

function normalizeRole(role, isWicketkeeper) {
  if (isWicketkeeper) return 'Wicketkeeper'

  const value = String(role ?? '').toLowerCase()

  if (value.includes('allround') ||
      value.includes('all-round')) {
    return 'All-rounder'
  }

  if (value.includes('bowler')) return 'Bowler'

  if (
    value.includes('batter') ||
    value.includes('batsman') ||
    value.includes('finisher') ||
    value.includes('opener') ||
    value.includes('anchor')
  ) {
    return 'Batter'
  }

  return null
}

function isTrue(value) {
  return ['true', '1', 'yes', 'y'].includes(
    String(value).toLowerCase().trim()
  )
}

const [headers, ...rows] = parseCSV(csvText)

export const iplPlayers = rows
  .map(row => {
    const data = Object.fromEntries(
      headers.map((header, index) => [
        header.trim(),
        row[index]?.trim() ?? ''
      ])
    )

    const name =
      data.player_full_name || data.player_name

    const cricsheetId = data.cricsheet_id

    if (!name || !cricsheetId) return null

    const overseasValue = data.is_overseas.toLowerCase()

    return {
      id: `cricsheet-${cricsheetId}`,
      cricsheetId,
      name,

      aliases: [
        data.player_name,
        data.player_full_name
      ].filter(Boolean),

      country: ['false', '0', 'no', 'n'].includes(
        overseasValue
      ) ? 'India' : null,

      role: normalizeRole(
        data.primary_role,
        isTrue(data.is_wicketkeeper)
      ),

      battingStyle: normalizeBattingStyle(
        data.bat_style
      ),

      bowlingStyle: normalizeBowlingStyle(
        data.bowl_style
      ),

      dateOfBirth: null,
      debutYear: null,
      formats: [],

      // International statistics are unavailable.
      matches: null,
      runs: null,
      wickets: null,

      // IPL statistics are stored separately.
      ipl: {
        matches: toNumber(data.matches_selected),
        runs: toNumber(data.runs_scored),
        wickets: toNumber(data.wickets),
        battingAverage: toNumber(data.batting_average),
        strikeRate: toNumber(data.batting_strike_rate),
        economy: toNumber(data.bowling_economy)
      },

      image: '',
      source: 'ipl-csv'
    }
  })
  .filter(Boolean)

export default iplPlayers
