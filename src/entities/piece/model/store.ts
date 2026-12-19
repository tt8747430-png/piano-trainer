import { annotationOf, type Annotation } from './annotations'
import { liveTempoOf, type LiveTempo } from './live-tempo'
import { scoreCommentOf, type ScoreComment } from './score-comments'
import { musicSplit } from './layout-split'
import { PIECES_STEPS } from './steps'
import { layoutsDoubled } from './ticks-doubled'
import type { StoreApi } from 'zustand/vanilla'
import {
  createSavedStore,
  isRecord,
  plainText,
  savedObject,
  type SavingOptions,
} from '@/shared/lib'
import { sharedMusicInBars } from './sections-step'
import { readNote } from './song-facts'
import type { PieceMusic } from './music'
import { savedLayout, savedNotation, type LayoutFormat, type NotationRules } from './piece-layout'
import { songVersionsOf, type SongVersions } from './song-versions'
import { songTitle, TITLE_MAX } from './song-limits'
import { mendedMusic, musicOfSaved, optional } from './saved-music'
import { savedMusic } from './flows'
import { movementsSplit } from './movements-step'
import {
  isPersonalSongId,
  personalSongId,
  personalSongNumber,
  type PersonalSong,
  type PersonalSongId,
} from './personal/song'
import type { PieceId } from './types'

export const PIECES_STORAGE_KEY = 'pt-pieces'
export const PIECES_VERSION = 42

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
      write: savedPieces,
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

const isText = (value: unknown): value is string => typeof value === 'string'

function savedSong({ id, title, author, publicId, note, added, ...music }: PersonalSong): unknown {
  return {
    id,
    ...savedMusic({ ...music, title }),
    ...(author ? { author } : {}),
    ...(publicId ? { publicId } : {}),
    ...(note ? { note } : {}),
    added,
  }
}

export const savedVersions = (versions: SongVersions): unknown => ({
  ...versions,
  list: versions.list.map((version) =>
    version.music ? { ...version, music: savedMusic(version.music) } : version,
  ),
})

const mapped = <T>(record: Readonly<Record<string, T>>, write: (value: T) => unknown) =>
  Object.fromEntries(Object.entries(record).map(([id, value]) => [id, write(value)]))

export const savedPieces = (state: PiecesState): unknown => ({
  ...state,
  versions: mapped(state.versions, savedMusic),
  songs: state.songs.map(savedSong),
  songVersions: mapped(state.songVersions, savedVersions),
})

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
  const carried = sharedMusicInBars(oneLayout ? musicSplit(gridded) : gridded)
  const read = musicOfSaved(isRecord(carried) ? movementsSplit(carried) : carried)
  if (!title || !read) return null
  const { title: _title, ...music } = read
  return { title, music }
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
