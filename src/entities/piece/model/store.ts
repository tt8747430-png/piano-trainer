import type { ScoreAnnotation } from '@piano/music/notation'
import { annotationOf } from './annotations'
import { liveTempoOf, type LiveTempo } from './live-tempo'
import { scoreCommentOf, type ScoreComment } from './score-comments'
import { musicSplit } from './layout-split'
import { PIECES_STEPS } from './steps'
import {
  CHORD_SHEETS_STEPS,
  CHORD_SHEETS_STORAGE_KEY,
  CHORD_SHEETS_VERSION,
} from './chord-sheets-save'
import { chordTrackOfSong } from './chord-track'
import { chordTracksOf, newChordTracks, type ChordTracks } from './chord-tracks'
import { bandOf } from './song-band'
import { layoutsDoubled } from './ticks-doubled'
import type { StoreApi } from 'zustand/vanilla'
import {
  createSavedStore,
  isRecord,
  plainText,
  savedObject,
  type SavingOptions,
  freshNumber,
  isText,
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
import { songPlacesPerMovement } from './places-step'
import {
  isPersonalSongId,
  personalSongId,
  type PersonalSong,
  type PersonalSongId,
} from './personal/song'
import type { MusicChanges, MusicPrints, PieceId } from './types'
import { musicPrintsOf } from './bar-prints'
import { changesOf } from './music-changes'

export const PIECES_STORAGE_KEY = 'pt-pieces'
export const PIECES_VERSION = 56
const CHORD_SHEETS_TAKEN_AT = 45

export interface PiecesState {
  readonly versions: Readonly<Record<PieceId, MusicChanges>>
  readonly versionBasePrints?: Readonly<Record<PieceId, MusicPrints>>
  readonly songs: readonly PersonalSong[]
  readonly annotations: Readonly<Record<string, readonly ScoreAnnotation[]>>
  readonly recordingOffsets: Readonly<Record<string, Readonly<Record<string, number>>>>
  readonly songVersions: Readonly<Record<string, SongVersions>>
  readonly chordTracks: ChordTracks
  readonly newLayout?: NewLayout
  readonly liveTempo?: Readonly<Record<string, LiveTempo>>
  readonly comments?: Readonly<Record<string, readonly ScoreComment[]>>
  readonly ignoredIssues?: Readonly<Record<string, readonly string[]>>
}

export interface NewLayout {
  readonly format?: LayoutFormat
  readonly notation?: NotationRules
}

export type PiecesStore = StoreApi<PiecesState>

const initialPieces = (): PiecesState => ({
  versions: {},
  songs: [],
  annotations: {},
  recordingOffsets: {},
  songVersions: {},
  chordTracks: newChordTracks(),
})

export const createPiecesStore = (saving: SavingOptions = {}): PiecesStore =>
  createSavedStore(
    {
      key: PIECES_STORAGE_KEY,
      version: PIECES_VERSION,
      initial: initialPieces(),
      read: sanitize,
      write: savedPieces,
      steps: PIECES_STEPS,
      takes: {
        key: CHORD_SHEETS_STORAGE_KEY,
        version: CHORD_SHEETS_VERSION,
        steps: CHORD_SHEETS_STEPS,
        field: 'chordSheets',
        at: CHORD_SHEETS_TAKEN_AT,
      },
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
  const added = recovered.songs.flatMap((song): PersonalSong[] => {
    const kept = held.get(song.id)
    if (kept === undefined) return [song]
    if (kept === JSON.stringify(song)) return []
    return [{ ...song, id: personalSongId(freshNumber()) }]
  })
  const newLayout = current.newLayout ?? recovered.newLayout
  const liveTempo = together(recovered.liveTempo, current.liveTempo)
  const comments = together(recovered.comments, current.comments)
  const ignoredIssues = together(recovered.ignoredIssues, current.ignoredIssues)
  const versionBasePrints = Object.fromEntries(
    Object.keys({ ...recovered.versions, ...current.versions }).flatMap((id) => {
      const from = Object.hasOwn(current.versions, id) ? current : recovered
      const prints = from.versionBasePrints?.[id]
      return prints ? [[id, prints]] : []
    }),
  )
  return {
    versions: { ...recovered.versions, ...current.versions },
    ...(Object.keys(versionBasePrints).length > 0 ? { versionBasePrints } : {}),
    songs: [...current.songs, ...added],
    annotations: { ...recovered.annotations, ...current.annotations },
    recordingOffsets: { ...recovered.recordingOffsets, ...current.recordingOffsets },
    songVersions: { ...recovered.songVersions, ...current.songVersions },
    chordTracks: {
      ...current.chordTracks,
      drafts: { ...recovered.chordTracks.drafts, ...current.chordTracks.drafts },
      links: { ...recovered.chordTracks.links, ...current.chordTracks.links },
    },
    ...(newLayout === undefined ? {} : { newLayout }),
    ...(liveTempo === undefined ? {} : { liveTempo }),
    ...(comments === undefined ? {} : { comments }),
    ...(ignoredIssues === undefined ? {} : { ignoredIssues }),
  }
}

const RECORDING_OFFSET = { min: -500, max: 500, step: 10 } as const

const offsetOf = (ms: number): number =>
  Number.isFinite(ms)
    ? Math.min(
        RECORDING_OFFSET.max,
        Math.max(
          RECORDING_OFFSET.min,
          Math.round(ms / RECORDING_OFFSET.step) * RECORDING_OFFSET.step,
        ),
      ) || 0
    : 0

function savedSong({
  id,
  title,
  author,
  publicId,
  note,
  band,
  added,
  ...music
}: PersonalSong): unknown {
  return {
    id,
    ...savedMusic({ ...music, title }),
    ...(author ? { author } : {}),
    ...(publicId ? { publicId } : {}),
    ...(note ? { note } : {}),
    ...(band ? { band } : {}),
    added,
  }
}

export const savedPieces = (state: PiecesState): unknown => ({
  ...state,
  songs: state.songs.map(savedSong),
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
export const SHARED_LAYOUTS = 3

export function readSharedSong(
  saved: unknown,
  { halfGrid = false, oneLayout = false, placesShared = false } = {},
): SharedSong | null {
  if (!isRecord(saved) || !isText(saved.title)) return null
  const title = songTitle(saved.title)
  const gridded = halfGrid ? layoutsDoubled(saved) : saved
  const carried = sharedMusicInBars(oneLayout ? musicSplit(gridded) : gridded)
  const song = isRecord(carried) ? movementsSplit(carried) : {}
  const read = musicOfSaved(placesShared ? songPlacesPerMovement(song) : song)
  if (!title || !read) return null
  const { title: _title, ...music } = read
  return { title, music }
}

type SetAside = (part: unknown) => void

function versionOf(id: string, saved: unknown, setAside: SetAside): MusicChanges | null {
  const changes = changesOf(saved)
  if (!changes) setAside({ versions: { [id]: saved } })
  return changes
}

function songOf(saved: unknown, setAside: SetAside): PersonalSong | null {
  if (!isRecord(saved)) {
    setAside({ songs: [saved] })
    return null
  }
  const named = isText(saved.title) ? songTitle(saved.title) : null
  const title =
    named ?? (isText(saved.title) ? songTitle(plainText(saved.title).slice(0, TITLE_MAX)) : null)
  const whole = musicOfSaved(saved, () => setAside({ songs: [saved] }))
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
    ...(saved.band === undefined ? {} : { band: bandOf(saved.band) }),
  }
}

const lost = (saved: unknown, kept: number): boolean => !Array.isArray(saved) || saved.length > kept

const same = <T>(read: T, held: T | undefined): T =>
  held !== undefined && JSON.stringify(held) === JSON.stringify(read) ? held : read

function sanitize(persisted: unknown, current: PiecesState, setAside: SetAside): PiecesState {
  const saved = savedObject<PiecesState>(persisted)
  const versions: Record<PieceId, MusicChanges> = {}
  if (isRecord(saved.versions)) {
    for (const [id, value] of Object.entries(saved.versions)) {
      if (isPersonalSongId(id)) {
        setAside({ versions: { [id]: value } })
        continue
      }
      const changes = versionOf(id, value, setAside)
      if (changes) versions[id] = same(changes, current.versions[id])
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
  const annotations: Record<string, readonly ScoreAnnotation[]> = {}
  if (isRecord(saved.annotations)) {
    for (const [id, marks] of Object.entries(saved.annotations)) {
      const read = (Array.isArray(marks) ? marks : []).flatMap((mark) => annotationOf(mark) ?? [])
      if (lost(marks, read.length)) setAside({ annotations: { [id]: marks } })
      if (read.length > 0) annotations[id] = read
    }
  }
  const recordingOffsets: Record<string, Record<string, number>> = {}
  if (isRecord(saved.recordingOffsets)) {
    for (const [id, offsets] of Object.entries(saved.recordingOffsets)) {
      const kept: Record<string, number> = {}
      for (const [recording, ms] of Object.entries(isRecord(offsets) ? offsets : {})) {
        const read = typeof ms === 'number' ? offsetOf(ms) : 0
        if (read !== ms) setAside({ recordingOffsets: { [id]: { [recording]: ms } } })
        if (read !== 0) kept[recording] = read
      }
      if (!isRecord(offsets)) setAside({ recordingOffsets: { [id]: offsets } })
      if (Object.keys(kept).length > 0) recordingOffsets[id] = kept
    }
  }
  const songVersions: Record<string, SongVersions> = {}
  if (isRecord(saved.songVersions)) {
    for (const [id, value] of Object.entries(saved.songVersions)) {
      const read = songVersionsOf(value, changesOf)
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
  const ignoredIssues: Record<string, readonly string[]> = {}
  if (isRecord(saved.ignoredIssues)) {
    for (const [id, value] of Object.entries(saved.ignoredIssues)) {
      const read = Array.isArray(value) ? value.filter((each) => typeof each === 'string') : []
      if (lost(value, read.length)) setAside({ ignoredIssues: { [id]: value } })
      if (read.length > 0) ignoredIssues[id] = read
    }
  }
  const tracks = new Map(
    songs.flatMap((song) => {
      const track = chordTrackOfSong(song)
      return track ? [[song.id, track] as const] : []
    }),
  )
  const read = chordTracksOf(saved.chordTracks, tracks)
  const versionBasePrints: Record<PieceId, MusicPrints> = {}
  if (isRecord(saved.versionBasePrints))
    for (const [id, value] of Object.entries(saved.versionBasePrints)) {
      const prints = Object.hasOwn(versions, id) ? musicPrintsOf(value) : null
      if (prints) versionBasePrints[id] = same(prints, current.versionBasePrints?.[id])
    }
  return {
    versions,
    ...(Object.keys(versionBasePrints).length > 0 ? { versionBasePrints } : {}),
    songs,
    annotations,
    recordingOffsets,
    songVersions,
    chordTracks: same(read, current.chordTracks),
    ...optional('newLayout', savedNewLayout(saved.newLayout)),
    ...(Object.keys(liveTempo).length > 0 ? { liveTempo } : {}),
    ...(Object.keys(comments).length > 0 ? { comments } : {}),
    ...(Object.keys(ignoredIssues).length > 0 ? { ignoredIssues } : {}),
  }
}
