import { isOneOf } from '@piano/ui/lib'
import { savedPlayback } from './playback-options'
import { savedTextStyles } from '@piano/music/notation'
import { defaultPattern, isPatternId } from '@/entities/pattern/@x/piece'
import { isCount, isRecord, isText } from '@/shared/lib'
import {
  CLEFS,
  isMeter,
  isTempoUnit,
  TICKS_PER_BEAT,
  voiceNumbered,
  EXTRA_SIDES,
  type BarRun,
  type ExtraStaff,
} from '@piano/music'
import { barTicksIn, barTicksOf, chartOf, stavesOf } from './chart'
import { ContentError } from './content-error'
import { NO_CHORD } from './bar-tokens'
import { isGrouping } from './change-marks'
import { isKeyText } from './key-text'
import { sectionToken } from './section-mark'
import { musicOf, type PieceMusic } from './music'
import { HAND_IDS, type HandId } from './parse-hands'
import { readPedalLine, writePedalLine } from './pedal-line'
import { savedNotation } from './piece-layout'
import { playersOf, savedPlayerGroups, savedPlayers } from './players'
import { savedSongLayouts } from './song-layouts'
import { savedHeader } from './score-header'
import { isTempo, keptTempo, songTitle, TEMPO_TEXT_MAX } from './song-limits'
import { flowMusicOf, flowTitle, isFlowId, MOST_FLOWS, musicOfFlows } from './flows'
import {
  staffName,
  TRANSPOSITION_SPAN,
  type ChartPiece,
  type FlowCast,
  type FlowId,
  type Hands,
  type LyricsStaff,
  type PieceStaff,
  type Player,
  type Words,
} from './types'
import {
  barsFrom,
  placeableSpans,
  savedSpans,
  type HandSpans,
  type OnDropped,
  type SavedSpan,
} from './spans'

const isClef = isOneOf(CLEFS)
const isLyricsStaff = (value: unknown, staves: number): value is LyricsStaff =>
  value === 'rh' || (isCount(value) && value < staves)
const tempoWithin = (value: number): number =>
  keptTempo(Math.round(value * TICKS_PER_BEAT) / TICKS_PER_BEAT)

const isLines = (lines: unknown): lines is readonly string[] =>
  Array.isArray(lines) && lines.length > 0 && lines.every(isText)

const isHand = isOneOf(HAND_IDS)
const isExtraSide = isOneOf(EXTRA_SIDES)

function savedExtra(saved: unknown): ExtraStaff | undefined {
  if (!isRecord(saved) || !isHand(saved.hand) || !isExtraSide(saved.side)) return undefined
  const bars: BarRun[] = []
  for (const run of Array.isArray(saved.bars) ? saved.bars : []) {
    if (!isRecord(run) || !isCount(run.first) || !isCount(run.last)) continue
    if (run.last < run.first || run.first <= (bars.at(-1)?.last ?? -1)) continue
    bars.push({ first: run.first, last: run.last })
  }
  return { hand: saved.hand, side: saved.side, bars }
}

function staffOf(saved: unknown, onDropped: OnDropped): PieceStaff | null {
  if (!isRecord(saved) || !isText(saved.notes)) return null
  const { name, clef, transposition } = saved
  const typed = isText(name) ? staffName(name) : undefined
  const en = isRecord(name) ? name.en : undefined
  const ru = isRecord(name) ? name.ru : undefined
  return {
    ...(typed !== undefined
      ? { name: typed }
      : isText(en) && isText(ru)
        ? { name: { en, ru } }
        : {}),
    ...(isClef(clef) && clef !== 'treble' ? { clef } : {}),
    ...(typeof transposition === 'number' &&
    Number.isInteger(transposition) &&
    transposition !== 0 &&
    Math.abs(transposition) <= TRANSPOSITION_SPAN
      ? { transposition }
      : {}),
    ...optional('extra', savedExtra(saved.extra)),
    notes: saved.notes,
    ...optional('spans', savedSpans(saved.spans, onDropped)),
  }
}

function savedHandSpans(saved: unknown, onDropped: OnDropped): HandSpans | undefined {
  if (!isRecord(saved)) return undefined
  return handsSpanned((hand) => savedSpans(saved[hand], onDropped))
}

function handsSpanned(
  spansOf: (hand: HandId) => readonly SavedSpan[] | undefined,
): HandSpans | undefined {
  const spans = { ...optional('rh', spansOf('rh')), ...optional('lh', spansOf('lh')) }
  return Object.keys(spans).length > 0 ? spans : undefined
}

function savedHands(saved: unknown): Hands | undefined {
  if (!isRecord(saved)) return undefined
  const hands = {
    ...(isText(saved.rh) ? { rh: saved.rh } : {}),
    ...(isText(saved.lh) ? { lh: saved.lh } : {}),
  }
  return hands.rh === undefined && hands.lh === undefined ? undefined : hands
}

function readOrNull<Read>(read: () => Read): Read | null {
  try {
    return read()
  } catch (error) {
    if (error instanceof ContentError) return null
    throw error
  }
}

const staysInside = (piece: ChartPiece): boolean | null =>
  readOrNull(() => {
    const ends = stavesOf(piece).flatMap(({ notes }) =>
      notes.map((n) => n.startTick + n.durationTicks),
    )
    const length = barTicksIn(chartOf(piece)).reduce((sum, ticks) => sum + ticks, 0)
    return ends.every((end) => end <= length)
  })

const singsLyrics = (piece: ChartPiece): boolean => staysInside(piece) !== null

const singsOssia = (piece: ChartPiece): boolean => readOrNull(() => chartOf(piece)) !== null

export const optional = <K extends string, V>(
  key: K,
  value: V | undefined,
): Partial<Record<K, V>> => {
  const field: Partial<Record<K, V>> = {}
  if (value !== undefined) field[key] = value
  return field
}

function withPlaceableSpans(
  piece: ChartPiece,
  { handSpans, ossiaSpans }: Pick<ChartPiece, 'handSpans' | 'ossiaSpans'>,
  onDropped: OnDropped,
): ChartPiece | null {
  if (!handSpans && !ossiaSpans && !piece.staves?.some((staff) => staff.spans)) return piece
  const bars = readOrNull(() => barsFrom(barTicksOf(piece)))
  if (!bars) return null
  const placeable = (spans: readonly SavedSpan[] | undefined) =>
    placeableSpans(spans, bars, onDropped)
  if (ossiaSpans && !piece.ossia) onDropped()
  return {
    ...piece,
    ...optional(
      'staves',
      piece.staves?.map(({ spans, ...staff }) => ({
        ...staff,
        ...optional('spans', placeable(spans)),
      })),
    ),
    ...optional('handSpans', handSpans && handsSpanned((hand) => placeable(handSpans[hand]))),
    ...(piece.ossia
      ? optional('ossiaSpans', ossiaSpans && handsSpanned((hand) => placeable(ossiaSpans[hand])))
      : {}),
  }
}

const isPianoAt = (saved: unknown, staves: number): saved is number =>
  typeof saved === 'number' && Number.isInteger(saved) && saved >= 0 && saved < staves

const unheard: OnDropped = () => undefined

export function flowOfSaved(saved: unknown, onDropped: OnDropped = unheard): PieceMusic | null {
  if (!isRecord(saved)) return null
  const { key, meter, tempo, pattern, lines, staves, leadSheet, pianoAt, hands, lyrics, lyricsOn } =
    saved
  if (!isKeyText(key) || !isMeter(meter) || !isTempo(tempo) || !isPatternId(pattern)) return null
  if (!isLines(lines)) return null
  const single =
    staves === undefined
      ? []
      : Array.isArray(staves)
        ? staves.map((staff) => staffOf(staff, onDropped))
        : [null]
  if (!single.every((staff) => staff !== null)) return null
  const written = savedHands(hands)
  let piece: ChartPiece = {
    id: 'saved',
    kind: 'song',
    title: 'saved',
    key,
    meter,
    ...(saved.timeSymbol === true ? { timeSymbol: true } : {}),
    ...(saved.timeHidden === true ? { timeHidden: true } : {}),
    ...(Array.isArray(saved.grouping) &&
    saved.grouping.every((each) => typeof each === 'number') &&
    isGrouping(saved.grouping, meter)
      ? { grouping: saved.grouping }
      : {}),
    ...(isTempoUnit(saved.tempoUnit) ? { tempoUnit: saved.tempoUnit } : {}),
    ...(typeof saved.tempoText === 'string' && saved.tempoText.trim() !== ''
      ? { tempoText: saved.tempoText.trim().slice(0, TEMPO_TEXT_MAX) }
      : {}),
    tempo,
    ...(isTempo(saved.tempoTo) && saved.tempoTo > tempo ? { tempoTo: saved.tempoTo } : {}),
    pattern,
    lines,
    ...(single.length > 0 ? { staves: single } : {}),
    ...(single.length > 0 && leadSheet === true ? { leadSheet } : {}),
    ...(isPianoAt(pianoAt, single.length) ? { pianoAt } : {}),
    ...(written ? { hands: written } : {}),
    ...(isLyricsStaff(lyricsOn, single.length) ? { lyricsOn } : {}),
    ...optional('pedal', savedPedal(saved.pedal)),
    ...optional('header', savedHeader(saved.header)),
    ...optional('notation', savedNotation(saved.notation)),
    ...optional('playback', savedPlayback(saved.playback)),
    ...optional('players', savedPlayers(saved.players)),
    ...optional('groups', savedPlayerGroups(saved.groups)),
    ...optional('layouts', savedSongLayouts(saved.layouts)),
    ...optional('styles', savedTextStyles(saved.styles)),
  }
  const over = savedHands(saved.ossia)
  if (over && singsOssia({ ...piece, ossia: over })) piece = { ...piece, ossia: over }
  const spanned = withPlaceableSpans(
    piece,
    {
      ...optional('handSpans', savedHandSpans(saved.handSpans, onDropped)),
      ...optional('ossiaSpans', savedHandSpans(saved.ossiaSpans, onDropped)),
    },
    onDropped,
  )
  if (!spanned || !staysInside(spanned)) return null
  piece = spanned
  const verses = Array.isArray(lyrics) && lyrics.every(isText) ? lyrics : undefined
  const sung = verses && singsLyrics({ ...piece, lyrics: verses }) ? { lyrics: verses } : {}
  const wordLines = savedWords(saved.words).filter((line) =>
    singsLyrics({ ...piece, ...sung, words: [line] }),
  )
  const worded = wordLines.length > 0 ? { words: wordLines } : {}
  const named = isText(saved.title) ? songTitle(saved.title) : null
  return {
    ...(named === null ? {} : { title: named }),
    ...musicOf({ ...piece, ...sung, ...worded }),
  }
}

const versesOf = (saved: unknown): readonly string[] | undefined =>
  Array.isArray(saved) && saved.length > 0 && saved.every(isText) ? saved : undefined

const isWordsOn = (on: unknown): on is Words['on'] =>
  on === 'rh' || on === 'lh' || (typeof on === 'number' && Number.isInteger(on) && on >= 0)

function savedWords(saved: unknown): Words[] {
  if (!Array.isArray(saved)) return []
  return saved.flatMap((line): Words[] => {
    if (!isRecord(line) || !isWordsOn(line.on)) return []
    const verses = versesOf(line.verses)
    const voice = line.voice === undefined ? undefined : voiceNumbered(String(line.voice))
    if (!verses || voice === 1 || (line.voice !== undefined && voice === undefined)) return []
    return [{ on: line.on, ...(voice ? { voice } : {}), verses }]
  })
}

function savedPedal(saved: unknown): string | undefined {
  if (typeof saved !== 'string') return undefined
  try {
    const line = writePedalLine(readPedalLine(saved, 'saved'))
    return line === '' ? undefined : line
  } catch (error) {
    if (error instanceof ContentError) return undefined
    throw error
  }
}

const MENDED = { key: 'C', meter: '4/4', tempo: 80 } as const
const BLANK_LINES = [`${sectionToken({ kind: 'verse' })} ${NO_CHORD}`]

const NOTES_FIELDS = [
  'staves',
  'leadSheet',
  'pianoAt',
  'hands',
  'ossia',
  'handSpans',
  'ossiaSpans',
  'lyrics',
  'lyricsOn',
  'words',
] as const

function mended(saved: Record<string, unknown>): Record<string, unknown> {
  const { key, meter, tempo, pattern, lines, staves } = saved
  return {
    ...saved,
    key: isKeyText(key) ? key : MENDED.key,
    meter: isMeter(meter) ? meter : MENDED.meter,
    tempo: typeof tempo === 'number' && Number.isFinite(tempo) ? tempoWithin(tempo) : MENDED.tempo,
    pattern: isPatternId(pattern) ? pattern : defaultPattern('song'),
    lines: isLines(lines) ? lines : BLANK_LINES,
    staves: Array.isArray(staves)
      ? staves.filter((staff) => staffOf(staff, unheard) !== null)
      : undefined,
  }
}

const withoutNotes = (saved: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(saved).filter(([field]) => !NOTES_FIELDS.some((notes) => notes === field)),
  )

function mendedFlow(saved: Record<string, unknown>): PieceMusic | null {
  const near = mended(saved)
  const bare = withoutNotes(near)
  return flowOfSaved(near) ?? flowOfSaved(bare) ?? flowOfSaved({ ...bare, lines: BLANK_LINES })
}

interface SavedFlow {
  readonly cast: Record<string, unknown>
  readonly music: Record<string, unknown>
}

function savedFlowsOf(saved: Record<string, unknown>): SavedFlow[] | null {
  const { flows } = saved
  if (!Array.isArray(flows) || flows.length === 0 || flows.length > MOST_FLOWS) return null
  const read = flows.flatMap((flow: unknown): SavedFlow[] =>
    isRecord(flow) && isRecord(flow.music) ? [{ cast: flow, music: flow.music }] : [],
  )
  return read.length === flows.length ? read : null
}

function songOfSaved(saved: Record<string, unknown>): Record<string, unknown> {
  const { flows: _flows, ...song } = saved
  return song
}

function castsOf(flows: readonly SavedFlow[], players: readonly Player[]): FlowCast[] {
  const taken = new Set<FlowId>()
  const known = new Set(players.map((player) => player.id))
  return flows.map(({ cast }, at) => {
    const wanted = isFlowId(cast.id) ? cast.id : `f${at + 1}`
    let id = wanted
    for (let n = at + 1; taken.has(id); n += 1) id = `f${n}`
    taken.add(id)
    const title = isText(cast.title) ? flowTitle(cast.title) : undefined
    const playing = Array.isArray(cast.players)
      ? cast.players.filter((player): player is string => isText(player) && known.has(player))
      : []
    return {
      id,
      ...(title === undefined ? {} : { title }),
      ...(playing.length > 0 ? { players: [...new Set(playing)] } : {}),
    }
  })
}

function joined(flows: readonly SavedFlow[], read: readonly PieceMusic[]): PieceMusic | null {
  const [first] = read
  if (!first) return null
  const casts = castsOf(flows, playersOf(first))
  const lyricsOn = read.find((music) => music.lyricsOn !== undefined)?.lyricsOn
  return musicOfFlows(
    { ...first, ...optional('lyricsOn', lyricsOn) },
    read.flatMap((music, at) => {
      const cast = casts[at]
      return cast ? [{ ...cast, music: flowMusicOf(music) }] : []
    }),
  )
}

export function musicOfSaved(saved: unknown, onDropped: OnDropped = unheard): PieceMusic | null {
  if (!isRecord(saved)) return null
  const flows = savedFlowsOf(saved)
  if (!flows) return null
  const song = songOfSaved(saved)
  const read = flows.map(({ music }) => flowOfSaved({ ...song, ...music }, onDropped))
  if (!read.every((music) => music !== null)) return null
  return joined(flows, read)
}

export function mendedMusic(saved: Record<string, unknown>): PieceMusic | null {
  const song = songOfSaved(saved)
  const flows = savedFlowsOf(saved) ?? [{ cast: {}, music: {} }]
  const read = flows.flatMap((flow) => {
    const whole = { ...song, ...flow.music }
    const music = flowOfSaved(whole) ?? mendedFlow(whole)
    return music ? [{ flow, music }] : []
  })
  return joined(
    read.map(({ flow }) => flow),
    read.map(({ music }) => music),
  )
}
