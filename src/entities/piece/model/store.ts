import { annotationOf, type Annotation } from './annotations'
import { liveTempoOf, type LiveTempo } from './live-tempo'
import { scoreCommentOf, type ScoreComment } from './score-comments'
import { musicSplit } from './layout-split'
import { PIECES_STEPS } from './steps'
import { layoutsDoubled } from './ticks-doubled'
import type { StoreApi } from 'zustand/vanilla'
import { defaultPattern, isPatternId } from '@/entities/pattern/@x/piece'
import {
  createSavedStore,
  isCount,
  isOneOf,
  isRecord,
  plainText,
  savedObject,
  type SavingOptions,
} from '@/shared/lib'
import { SECTION_KINDS } from '@/shared/lib/arrangement'
import {
  CLEFS,
  isMeter,
  isTempoUnit,
  isWrittenKey,
  parseKey,
  TICKS_PER_BEAT,
  voiceNumbered,
  type Tick,
  OPEN_KEY_TEXT,
} from '@/shared/lib/music'
import { barTicksOf, chartOf, stavesOf } from './chart'
import { ContentError } from './content-error'
import { NO_CHORD } from './parse-chart'
import { readNote } from './song-facts'
import { musicOf, type PieceMusic } from './music'
import { readPedalLine, writePedalLine } from './pedal-line'
import { savedLayout, savedNotation, type LayoutFormat, type NotationRules } from './piece-layout'
import { savedPlayerGroups, savedPlayers } from './players'
import { savedSongLayouts } from './song-layouts'
import { savedHeader } from './score-header'
import { songVersionsOf, type SongVersions } from './song-versions'
import { PIECE_TEMPO, songTitle, TITLE_MAX } from './song-limits'
import {
  isPersonalSongId,
  personalSongId,
  personalSongNumber,
  type PersonalSong,
  type PersonalSongId,
} from './personal/song'
import {
  staffName,
  TRANSPOSITION_SPAN,
  type ChartPiece,
  type Words,
  type Hands,
  type KeyText,
  type LyricsStaff,
  type PieceId,
  type PieceStaff,
  type Section,
} from './types'

export const PIECES_STORAGE_KEY = 'pt-pieces'
export const PIECES_VERSION = 32

export interface PiecesState {
  readonly versions: Readonly<Record<PieceId, PieceMusic>>
  readonly songs: readonly PersonalSong[]
  readonly nextSong: number
  readonly annotations: Readonly<Record<string, readonly Annotation[]>>
  readonly recordingSync: Readonly<Record<string, number>>
  readonly songVersions: Readonly<Record<string, SongVersions>>
  readonly newLayout?: NewLayout
  readonly liveTempo?: Readonly<Record<string, LiveTempo>>
  readonly comments?: Readonly<Record<string, readonly ScoreComment[]>>
}

export interface NewLayout {
  readonly format?: LayoutFormat
  readonly notation?: NotationRules
}

export type PiecesStore = StoreApi<PiecesState>

const INITIAL: PiecesState = {
  versions: {},
  songs: [],
  nextSong: 1,
  annotations: {},
  recordingSync: {},
  songVersions: {},
}

export const createPiecesStore = (saving: SavingOptions = {}): PiecesStore =>
  createSavedStore(
    {
      key: PIECES_STORAGE_KEY,
      version: PIECES_VERSION,
      initial: INITIAL,
      read: sanitize,
      steps: PIECES_STEPS,
      recover: { discardedBelow: 16, merge: mergePieces },
    },
    saving,
  )

const together = <T>(
  recovered: Readonly<Record<string, T>> | undefined,
  current: Readonly<Record<string, T>> | undefined,
): Readonly<Record<string, T>> | undefined =>
  recovered === undefined && current === undefined ? undefined : { ...recovered, ...current }

function mergePieces(recovered: PiecesState, current: PiecesState): PiecesState {
  const held = new Map(current.songs.map((song) => [song.id, JSON.stringify(song)]))
  let next = Math.max(current.nextSong, recovered.nextSong)
  const added = recovered.songs.flatMap((song): PersonalSong[] => {
    const kept = held.get(song.id)
    if (kept === undefined) return [song]
    if (kept === JSON.stringify(song)) return []
    next += 1
    return [{ ...song, id: personalSongId(next - 1) }]
  })
  const newLayout = current.newLayout ?? recovered.newLayout
  const liveTempo = together(recovered.liveTempo, current.liveTempo)
  const comments = together(recovered.comments, current.comments)
  return {
    versions: { ...recovered.versions, ...current.versions },
    songs: [...current.songs, ...added],
    nextSong: next,
    annotations: { ...recovered.annotations, ...current.annotations },
    recordingSync: { ...recovered.recordingSync, ...current.recordingSync },
    songVersions: { ...recovered.songVersions, ...current.songVersions },
    ...(newLayout === undefined ? {} : { newLayout }),
    ...(liveTempo === undefined ? {} : { liveTempo }),
    ...(comments === undefined ? {} : { comments }),
  }
}

export const RECORDING_SYNC = { min: -500, max: 500, step: 10 } as const

export const syncOf = (ms: number): number =>
  Number.isFinite(ms)
    ? Math.min(
        RECORDING_SYNC.max,
        Math.max(RECORDING_SYNC.min, Math.round(ms / RECORDING_SYNC.step) * RECORDING_SYNC.step),
      ) || 0
    : 0

const KEY_TEXT = /^[A-G][#b]?m?$/
export const isKeyText = (value: unknown): value is KeyText => {
  if (value === OPEN_KEY_TEXT) return true
  if (typeof value !== 'string' || !KEY_TEXT.test(value)) return false
  const key = parseKey(value)
  return key !== null && isWrittenKey(key)
}
const isSectionKind = isOneOf(SECTION_KINDS)
const isClef = isOneOf(CLEFS)
const isText = (value: unknown): value is string => typeof value === 'string'
const isLyricsStaff = (value: unknown, staves: number): value is LyricsStaff =>
  value === 'rh' || (isCount(value) && value < staves)
const tempoWithin = (value: number): number =>
  Math.min(
    PIECE_TEMPO.max,
    Math.max(PIECE_TEMPO.min, Math.round(value * TICKS_PER_BEAT) / TICKS_PER_BEAT),
  )
const isTempo = (value: unknown): value is number =>
  typeof value === 'number' &&
  Math.abs(value * TICKS_PER_BEAT - Math.round(value * TICKS_PER_BEAT)) < 1e-6 &&
  value >= PIECE_TEMPO.min &&
  value <= PIECE_TEMPO.max

function sectionOf(saved: unknown): Section | null {
  if (!isRecord(saved)) return null
  const { kind, n, label, last, detail, key, meter, pattern, lines, words } = saved
  if (!isSectionKind(kind) || !Array.isArray(lines) || !lines.every(isText)) return null
  const number = typeof n === 'number' && Number.isInteger(n) && n > 0 ? n : undefined
  const en = isRecord(detail) ? detail.en : undefined
  const ru = isRecord(detail) ? detail.ru : undefined
  return {
    kind,
    ...(number === undefined ? {} : { n: number }),
    ...(isText(label) && label !== '' ? { label } : {}),
    ...(last === true ? { last } : {}),
    ...(isText(en) && isText(ru) ? { detail: { en, ru } } : {}),
    ...(isKeyText(key) ? { key } : {}),
    ...(isMeter(meter) ? { meter } : {}),
    ...(isPatternId(pattern) ? { pattern } : {}),
    lines,
    ...(isSungWords(words) ? { words } : {}),
  }
}

const isSungWords = (words: unknown): words is readonly (readonly string[])[] =>
  Array.isArray(words) && words.every((line) => Array.isArray(line) && line.every(isText))

function staffOf(saved: unknown): PieceStaff | null {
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
    notes: saved.notes,
  }
}

function savedHands(saved: unknown): Hands | undefined {
  if (!isRecord(saved)) return undefined
  const hands = {
    ...(isText(saved.rh) ? { rh: saved.rh } : {}),
    ...(isText(saved.lh) ? { lh: saved.lh } : {}),
  }
  return hands.rh === undefined && hands.lh === undefined ? undefined : hands
}

const chartTicks = (piece: ChartPiece): Tick =>
  barTicksOf(piece).reduce((sum, ticks) => sum + ticks, 0)

function singsLyrics(piece: ChartPiece): boolean {
  try {
    stavesOf(piece)
    chartOf(piece)
    return true
  } catch (error) {
    if (error instanceof ContentError) return false
    throw error
  }
}

function singsOssia(piece: ChartPiece): boolean {
  try {
    chartOf(piece)
    return true
  } catch (error) {
    if (error instanceof ContentError) return false
    throw error
  }
}

const optional = <K extends string, V>(key: K, value: V | undefined): Partial<Record<K, V>> => {
  const field: Partial<Record<K, V>> = {}
  if (value !== undefined) field[key] = value
  return field
}

export function musicOfSaved(saved: unknown): PieceMusic | null {
  if (!isRecord(saved)) return null
  const { key, meter, tempo, pattern, sections, staves, leadSheet, hands, lyrics, lyricsOn } = saved
  if (!isKeyText(key) || !isMeter(meter) || !isTempo(tempo) || !isPatternId(pattern)) return null
  if (!Array.isArray(sections) || sections.length === 0) return null
  const read = sections.map(sectionOf)
  if (!read.every((section) => section !== null)) return null
  const single = staves === undefined ? [] : Array.isArray(staves) ? staves.map(staffOf) : [null]
  if (!single.every((staff) => staff !== null)) return null
  const written = savedHands(hands)
  let piece: ChartPiece = {
    id: 'saved',
    kind: 'song',
    title: 'saved',
    key,
    meter,
    ...(saved.timeSymbol === true ? { timeSymbol: true } : {}),
    ...(isTempoUnit(saved.tempoUnit) ? { tempoUnit: saved.tempoUnit } : {}),
    ...(typeof saved.tempoText === 'string' && saved.tempoText.trim() !== ''
      ? { tempoText: saved.tempoText.trim().slice(0, 40) }
      : {}),
    tempo,
    ...(isTempo(saved.tempoTo) && saved.tempoTo > tempo ? { tempoTo: saved.tempoTo } : {}),
    pattern,
    sections: read,
    ...(single.length > 0 ? { staves: single } : {}),
    ...(single.length > 0 && leadSheet === true ? { leadSheet } : {}),
    ...(written ? { hands: written } : {}),
    ...(isLyricsStaff(lyricsOn, single.length) ? { lyricsOn } : {}),
    ...optional('pedal', savedPedal(saved.pedal)),
    ...optional('header', savedHeader(saved.header)),
    ...optional('notation', savedNotation(saved.notation)),
    ...optional('players', savedPlayers(saved.players)),
    ...optional('groups', savedPlayerGroups(saved.groups)),
    ...optional('layouts', savedSongLayouts(saved.layouts)),
  }
  const over = savedHands(saved.ossia)
  if (over && singsOssia({ ...piece, ossia: over })) piece = { ...piece, ossia: over }
  try {
    const ends = stavesOf(piece).flatMap(({ notes }) =>
      notes.map((n) => n.startTick + n.durationTicks),
    )
    const fits = Math.max(0, ...ends) <= chartTicks(piece)
    if (!fits) return null
    const verses = Array.isArray(lyrics) && lyrics.every(isText) ? lyrics : undefined
    const sung = verses && singsLyrics({ ...piece, lyrics: verses }) ? { lyrics: verses } : {}
    const lines = savedWords(saved.words).filter((line) =>
      singsLyrics({ ...piece, ...sung, words: [line] }),
    )
    const worded = lines.length > 0 ? { words: lines } : {}
    const named = isText(saved.title) ? songTitle(saved.title) : null
    return {
      ...(named === null ? {} : { title: named }),
      ...musicOf({ ...piece, ...sung, ...worded }),
    }
  } catch (error) {
    if (error instanceof ContentError) return null
    throw error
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

function savedNewLayout(saved: unknown): NewLayout | undefined {
  if (!isRecord(saved)) return undefined
  const format = savedLayout(saved.format)
  const notation = savedNotation(saved.notation)
  return format || notation
    ? { ...(format ? { format } : {}), ...(notation ? { notation } : {}) }
    : undefined
}

export interface SharedSong {
  readonly title: string
  readonly music: PieceMusic
}

export const SHARED_GRID = 2
export const SHARED_LAYOUTS = 2

export function readSharedSong(
  saved: unknown,
  { halfGrid = false, oneLayout = false } = {},
): SharedSong | null {
  if (!isRecord(saved) || !isText(saved.title)) return null
  const title = songTitle(saved.title)
  const gridded = halfGrid ? layoutsDoubled(saved) : saved
  const read = musicOfSaved(oneLayout ? musicSplit(gridded) : gridded)
  if (!title || !read) return null
  const { title: _title, ...music } = read
  return { title, music }
}

const MENDED = { key: 'C', meter: '4/4', tempo: 80 } as const

const NOTES_FIELDS = [
  'staves',
  'leadSheet',
  'hands',
  'ossia',
  'lyrics',
  'lyricsOn',
  'words',
] as const

function mended(saved: Record<string, unknown>): Record<string, unknown> {
  const { key, meter, tempo, pattern, sections, staves } = saved
  const read = Array.isArray(sections)
    ? sections.flatMap((section) => (sectionOf(section) === null ? [] : [section]))
    : []
  return {
    ...saved,
    key: isKeyText(key) ? key : MENDED.key,
    meter: isMeter(meter) ? meter : MENDED.meter,
    tempo: typeof tempo === 'number' && Number.isFinite(tempo) ? tempoWithin(tempo) : MENDED.tempo,
    pattern: isPatternId(pattern) ? pattern : defaultPattern('song'),
    sections: read.length > 0 ? read : [{ kind: 'verse', lines: [NO_CHORD] }],
    staves: Array.isArray(staves) ? staves.filter((staff) => staffOf(staff) !== null) : undefined,
  }
}

const withoutNotes = (saved: Record<string, unknown>): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(saved).filter(([field]) => !NOTES_FIELDS.some((notes) => notes === field)),
  )

function mendedMusic(saved: Record<string, unknown>): PieceMusic | null {
  const near = mended(saved)
  const bare = withoutNotes(near)
  return (
    musicOfSaved(near) ??
    musicOfSaved(bare) ??
    musicOfSaved({ ...bare, sections: [{ kind: 'verse', lines: [NO_CHORD] }] })
  )
}

type SetAside = (part: unknown) => void

function versionOf(id: string, saved: unknown, setAside: SetAside): PieceMusic | null {
  const music = musicOfSaved(saved)
  if (music) return music
  setAside({ versions: { [id]: saved } })
  return isRecord(saved) ? mendedMusic(saved) : null
}

function songOf(saved: unknown, setAside: SetAside): PersonalSong | null {
  if (!isRecord(saved)) {
    setAside({ songs: [saved] })
    return null
  }
  const named = isText(saved.title) ? songTitle(saved.title) : null
  const title =
    named ?? (isText(saved.title) ? songTitle(plainText(saved.title).slice(0, TITLE_MAX)) : null)
  const whole = musicOfSaved(saved)
  const added =
    isText(saved.added) && !Number.isNaN(Date.parse(saved.added)) ? saved.added : undefined
  if (!whole || named === null || added === undefined || !isPersonalSongId(saved.id))
    setAside({ songs: [saved] })
  const music = whole ?? mendedMusic(saved)
  if (!isPersonalSongId(saved.id) || title === null || !music) return null
  const { title: _title, ...kept } = music
  const author = isText(saved.author) ? saved.author.trim().slice(0, TITLE_MAX) : ''
  const note = readNote(saved.note)
  const publicId = isText(saved.publicId) ? saved.publicId.trim().slice(0, TITLE_MAX) : ''
  return {
    id: saved.id,
    title,
    added: added ?? new Date(0).toISOString(),
    ...kept,
    ...(author ? { author } : {}),
    ...(publicId ? { publicId } : {}),
    ...(note ? { note } : {}),
  }
}

const lost = (saved: unknown, kept: number): boolean => !Array.isArray(saved) || saved.length > kept

const same = <T>(read: T, held: T | undefined): T =>
  held !== undefined && JSON.stringify(held) === JSON.stringify(read) ? held : read

function sanitize(persisted: unknown, current: PiecesState, setAside: SetAside): PiecesState {
  const saved = savedObject<PiecesState>(persisted)
  const versions: Record<PieceId, PieceMusic> = {}
  if (isRecord(saved.versions)) {
    for (const [id, value] of Object.entries(saved.versions)) {
      if (isPersonalSongId(id)) {
        setAside({ versions: { [id]: value } })
        continue
      }
      const music = versionOf(id, value, setAside)
      if (music) versions[id] = same(music, current.versions[id])
    }
  }
  const seen = new Set<PersonalSongId>()
  const songs = (Array.isArray(saved.songs) ? saved.songs : []).flatMap((value) => {
    const song = songOf(value, setAside)
    if (!song) return []
    if (seen.has(song.id)) {
      setAside({ songs: [value] })
      return []
    }
    seen.add(song.id)
    return [
      same(
        song,
        current.songs.find((held) => held.id === song.id),
      ),
    ]
  })
  const past = Math.max(0, ...songs.map((song) => personalSongNumber(song.id))) + 1
  const next =
    typeof saved.nextSong === 'number' && Number.isSafeInteger(saved.nextSong) ? saved.nextSong : 1
  const annotations: Record<string, readonly Annotation[]> = {}
  if (isRecord(saved.annotations)) {
    for (const [id, marks] of Object.entries(saved.annotations)) {
      const read = (Array.isArray(marks) ? marks : []).flatMap((mark) => annotationOf(mark) ?? [])
      if (lost(marks, read.length)) setAside({ annotations: { [id]: marks } })
      if (read.length > 0) annotations[id] = read
    }
  }
  const recordingSync: Record<string, number> = {}
  if (isRecord(saved.recordingSync)) {
    for (const [id, ms] of Object.entries(saved.recordingSync)) {
      const kept = typeof ms === 'number' ? syncOf(ms) : 0
      if (kept !== ms) setAside({ recordingSync: { [id]: ms } })
      if (kept !== 0) recordingSync[id] = kept
    }
  }
  const songVersions: Record<string, SongVersions> = {}
  if (isRecord(saved.songVersions)) {
    for (const [id, value] of Object.entries(saved.songVersions)) {
      const read = songVersionsOf(value, musicOfSaved)
      if (!read || lost(isRecord(value) ? (value.list ?? []) : [], read.list.length))
        setAside({ songVersions: { [id]: value } })
      if (read) songVersions[id] = same(read, current.songVersions[id])
    }
  }
  const liveTempo: Record<string, LiveTempo> = {}
  if (isRecord(saved.liveTempo)) {
    for (const [id, value] of Object.entries(saved.liveTempo)) {
      const read = liveTempoOf(value)
      if (!read || lost(isRecord(value) ? value.beats : [], read.beats.length))
        setAside({ liveTempo: { [id]: value } })
      if (read) liveTempo[id] = read
    }
  }
  const comments: Record<string, readonly ScoreComment[]> = {}
  if (isRecord(saved.comments)) {
    for (const [id, value] of Object.entries(saved.comments)) {
      const read = Array.isArray(value) ? value.flatMap((each) => scoreCommentOf(each) ?? []) : []
      if (lost(value, read.length)) setAside({ comments: { [id]: value } })
      if (read.length > 0) comments[id] = read
    }
  }
  return {
    versions,
    songs,
    nextSong: Math.max(next, past, 1),
    annotations,
    recordingSync,
    songVersions,
    ...optional('newLayout', savedNewLayout(saved.newLayout)),
    ...(Object.keys(liveTempo).length > 0 ? { liveTempo } : {}),
    ...(Object.keys(comments).length > 0 ? { comments } : {}),
  }
}
