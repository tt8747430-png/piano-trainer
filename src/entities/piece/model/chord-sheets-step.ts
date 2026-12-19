import { defaultPattern, isPatternId } from '@/entities/pattern/@x/piece'
import { isRecord } from '@/shared/lib'
import { textToSheet } from '@/shared/lib/arrangement'
import { chordTrackOf, type ChordTrack } from './chord-track'
import { FIRST_FLOW } from './flows'
import { IN_HAND, NEW_TRACK_TEMPO, onlineLinkOf, trackName } from './chord-tracks'
import { personalSongId, personalSongNumber, isPersonalSongId } from './personal/song'
import { bandOf, bandTempo } from './song-band'

const ADDED_AS_A_SHEET = new Date(0).toISOString()
const PATTERN_STYLE = 'pattern:'

const isText = (value: unknown): value is string => typeof value === 'string'

const trackOfText = (text: unknown): ChordTrack | null => {
  const sheet = isText(text) ? textToSheet(text) : null
  return sheet ? chordTrackOf(sheet) : null
}

function patternOf(style: unknown): string {
  const named =
    isText(style) && style.startsWith(PATTERN_STYLE) ? style.slice(PATTERN_STYLE.length) : ''
  return isPatternId(named) ? named : defaultPattern('song')
}

const bandOfSheet = ({ style, settings }: Record<string, unknown>) =>
  bandOf({ ...(isRecord(settings) ? settings : {}), style })

function songOfSheet(id: string, sheet: Record<string, unknown>, track: ChordTrack) {
  const { key, meter, lines } = track
  const tempo = bandTempo(sheet.tempo, NEW_TRACK_TEMPO)
  return {
    id,
    title: sheet.name,
    band: bandOfSheet(sheet),
    flows: [
      { id: FIRST_FLOW, music: { key, meter, tempo, pattern: patternOf(sheet.style), lines } },
    ],
    added: ADDED_AS_A_SHEET,
  }
}

function inHandOf(scratch: unknown, name: unknown): unknown {
  const track = isRecord(scratch) ? trackOfText(scratch.text) : null
  if (!isRecord(scratch) || !track) return undefined
  return {
    name: isText(name) ? trackName(name) : null,
    ...track,
    tempo: bandTempo(scratch.tempo, NEW_TRACK_TEMPO),
    band: bandOfSheet(scratch),
  }
}

const recordOf = (value: unknown): Record<string, unknown> => (isRecord(value) ? value : {})

export function chordSheetsBecomeSongs(saved: unknown): unknown {
  if (!isRecord(saved) || !('chordSheets' in saved)) return saved
  const { chordSheets, ...pieces } = saved
  if (!isRecord(chordSheets)) return pieces
  const songs: unknown[] = Array.isArray(pieces.songs) ? pieces.songs : []
  const taken = songs.flatMap((song) =>
    isRecord(song) && isPersonalSongId(song.id) ? [personalSongNumber(song.id)] : [],
  )
  let next = Math.max(
    typeof pieces.nextSong === 'number' && Number.isSafeInteger(pieces.nextSong)
      ? pieces.nextSong
      : 1,
    ...taken.map((number) => number + 1),
  )
  const was = recordOf(pieces.chordTracks)
  const drafts: Record<string, unknown> = { ...recordOf(was.drafts) }
  const links: Record<string, unknown> = { ...recordOf(was.links) }
  const renamed = new Map<string, string>([[IN_HAND, IN_HAND]])
  const added = (Array.isArray(chordSheets.sheets) ? chordSheets.sheets : []).flatMap((sheet) => {
    const track = isRecord(sheet) ? trackOfText(sheet.text) : null
    const name = isRecord(sheet) && isText(sheet.name) ? trackName(sheet.name) : null
    if (!isRecord(sheet) || !track || name === null) return []
    const id = personalSongId(next)
    next += 1
    if (isText(sheet.id)) renamed.set(sheet.id, id)
    const draft = trackOfText(sheet.draft)
    if (draft) drafts[id] = draft
    const link = onlineLinkOf(sheet.online)
    if (link) links[id] = link
    return [songOfSheet(id, { ...sheet, name }, track)]
  })
  const recent = [
    ...(Array.isArray(was.recent) ? was.recent : []),
    ...(Array.isArray(chordSheets.recent) ? chordSheets.recent : []).flatMap((id: unknown) => {
      const now = isText(id) ? renamed.get(id) : undefined
      return now === undefined ? [] : [now]
    }),
  ]
  const inHand = was.inHand ?? inHandOf(chordSheets.scratch, chordSheets.scratchName)
  return {
    ...pieces,
    songs: [...songs, ...added],
    nextSong: next,
    chordTracks: {
      ...(inHand === undefined ? {} : { inHand }),
      drafts,
      links,
      recent: recent.filter((id, at) => recent.indexOf(id) === at),
    },
  }
}
