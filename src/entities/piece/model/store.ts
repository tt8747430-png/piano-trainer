import { annotationOf, type Annotation } from './annotations'
import { liveTempoOf, type LiveTempo } from './live-tempo'
import { scoreCommentOf, type ScoreComment } from './score-comments'
import type { StoreApi } from 'zustand/vanilla'
import { isPatternId } from '@/entities/pattern'
import {
  createSavedStore,
  isCount,
  isOneOf,
  isRecord,
  savedObject,
  type SavingOptions,
} from '@/shared/lib'
import {
  CLEFS,
  isMeter,
  isTempoUnit,
  isWrittenKey,
  parseKey,
  TICKS_PER_BEAT,
  type Tick,
} from '@/shared/lib/music'
import { barTicksOf, chartOf, stavesOf } from './chart'
import { ContentError } from './content-error'
import { readNote } from './song-facts'
import { musicOf, type PieceMusic } from './music'
import { readPedalLine, writePedalLine } from './pedal-line'
import { savedLayout, type PieceLayout } from './piece-layout'
import { savedHeader } from './score-header'
import { songVersionsOf, type SongVersions } from './song-versions'
import {
  isOwnSongId,
  ownSongNumber,
  PIECE_TEMPO,
  songTitle,
  TITLE_MAX,
  type OwnSong,
  type OwnSongId,
} from './own'
import {
  SECTION_KINDS,
  staffName,
  TRANSPOSITION_SPAN,
  type ChartPiece,
  type Hands,
  type KeyText,
  type LyricsStaff,
  type PieceId,
  type PieceStaff,
  type Section,
} from './types'

export const PIECES_STORAGE_KEY = 'pt-pieces'
export const PIECES_VERSION = 21

export interface PiecesState {
  readonly versions: Readonly<Record<PieceId, PieceMusic>>
  readonly songs: readonly OwnSong[]
  readonly nextSong: number
  readonly annotations: Readonly<Record<string, readonly Annotation[]>>
  readonly recordingSync: Readonly<Record<string, number>>
  readonly songVersions: Readonly<Record<string, SongVersions>>
  readonly newLayout?: PieceLayout
  readonly liveTempo?: Readonly<Record<string, LiveTempo>>
  readonly comments?: Readonly<Record<string, readonly ScoreComment[]>>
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

export const PIECES_STEPS = {
  16: (saved: unknown) => saved,
  17: (saved: unknown) => saved,
  18: (saved: unknown) => saved,
  19: (saved: unknown) => saved,
  20: (saved: unknown) => saved,
} as const

export const createPiecesStore = (saving: SavingOptions = {}): PiecesStore =>
  createSavedStore(
    {
      key: PIECES_STORAGE_KEY,
      version: PIECES_VERSION,
      initial: INITIAL,
      read: sanitize,
      steps: PIECES_STEPS,
    },
    saving,
  )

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
  if (typeof value !== 'string' || !KEY_TEXT.test(value)) return false
  const key = parseKey(value)
  return key !== null && isWrittenKey(key)
}
const isSectionKind = isOneOf(SECTION_KINDS)
const isClef = isOneOf(CLEFS)
const isText = (value: unknown): value is string => typeof value === 'string'
const isLyricsStaff = (value: unknown, staves: number): value is LyricsStaff =>
  value === 'rh' || (isCount(value) && value < staves)
const isTempo = (value: unknown): value is number =>
  typeof value === 'number' &&
  Math.abs(value * TICKS_PER_BEAT - Math.round(value * TICKS_PER_BEAT)) < 1e-6 &&
  value >= PIECE_TEMPO.min &&
  value <= PIECE_TEMPO.max

function sectionOf(saved: unknown): Section | null {
  if (!isRecord(saved)) return null
  const { kind, n, label, last, detail, key, meter, pattern, lines } = saved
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
  }
}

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
    ...optional('layout', savedLayout(saved.layout)),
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
    const named = isText(saved.title) ? songTitle(saved.title) : null
    return { ...(named === null ? {} : { title: named }), ...musicOf({ ...piece, ...sung }) }
  } catch (error) {
    if (error instanceof ContentError) return null
    throw error
  }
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

export interface SharedSong {
  readonly title: string
  readonly music: PieceMusic
}

export function readSharedSong(saved: unknown): SharedSong | null {
  if (!isRecord(saved) || !isText(saved.title)) return null
  const title = songTitle(saved.title)
  const read = musicOfSaved(saved)
  if (!title || !read) return null
  const { title: _title, ...music } = read
  return { title, music }
}

function songOf(saved: unknown): OwnSong | null {
  if (!isRecord(saved) || !isOwnSongId(saved.id)) return null
  const song = readSharedSong(saved)
  if (!song) return null
  const author = isText(saved.author) ? saved.author.trim().slice(0, TITLE_MAX) : ''
  const note = readNote(saved.note)
  const publicId = isText(saved.publicId) ? saved.publicId.trim().slice(0, TITLE_MAX) : ''
  if (!isText(saved.added) || Number.isNaN(Date.parse(saved.added))) return null
  return {
    id: saved.id,
    title: song.title,
    added: saved.added,
    ...song.music,
    ...(author ? { author } : {}),
    ...(publicId ? { publicId } : {}),
    ...(note ? { note } : {}),
  }
}

const same = <T>(read: T, held: T | undefined): T =>
  held !== undefined && JSON.stringify(held) === JSON.stringify(read) ? held : read

function sanitize(persisted: unknown, current: PiecesState): PiecesState {
  const saved = savedObject<PiecesState>(persisted)
  const versions: Record<PieceId, PieceMusic> = {}
  if (isRecord(saved.versions)) {
    for (const [id, value] of Object.entries(saved.versions)) {
      const music = musicOfSaved(value)
      if (music && !isOwnSongId(id)) versions[id] = same(music, current.versions[id])
    }
  }
  const seen = new Set<OwnSongId>()
  const songs = (Array.isArray(saved.songs) ? saved.songs : []).flatMap((value) => {
    const song = songOf(value)
    if (!song || seen.has(song.id)) return []
    seen.add(song.id)
    return [
      same(
        song,
        current.songs.find((held) => held.id === song.id),
      ),
    ]
  })
  const past = Math.max(0, ...songs.map((song) => ownSongNumber(song.id))) + 1
  const next =
    typeof saved.nextSong === 'number' && Number.isSafeInteger(saved.nextSong) ? saved.nextSong : 1
  const annotations: Record<string, readonly Annotation[]> = {}
  if (isRecord(saved.annotations)) {
    for (const [id, marks] of Object.entries(saved.annotations)) {
      const read = (Array.isArray(marks) ? marks : []).flatMap((mark) => annotationOf(mark) ?? [])
      if (read.length > 0) annotations[id] = read
    }
  }
  const recordingSync: Record<string, number> = {}
  if (isRecord(saved.recordingSync)) {
    for (const [id, ms] of Object.entries(saved.recordingSync)) {
      const kept = typeof ms === 'number' ? syncOf(ms) : 0
      if (kept !== 0) recordingSync[id] = kept
    }
  }
  const songVersions: Record<string, SongVersions> = {}
  if (isRecord(saved.songVersions)) {
    for (const [id, value] of Object.entries(saved.songVersions)) {
      const read = songVersionsOf(value)
      if (read) songVersions[id] = same(read, current.songVersions[id])
    }
  }
  const liveTempo: Record<string, LiveTempo> = {}
  if (isRecord(saved.liveTempo)) {
    for (const [id, value] of Object.entries(saved.liveTempo)) {
      const read = liveTempoOf(value)
      if (read) liveTempo[id] = read
    }
  }
  const comments: Record<string, readonly ScoreComment[]> = {}
  if (isRecord(saved.comments)) {
    for (const [id, value] of Object.entries(saved.comments)) {
      const read = Array.isArray(value) ? value.flatMap((each) => scoreCommentOf(each) ?? []) : []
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
    ...optional('newLayout', savedLayout(saved.newLayout)),
    ...(Object.keys(liveTempo).length > 0 ? { liveTempo } : {}),
    ...(Object.keys(comments).length > 0 ? { comments } : {}),
  }
}
