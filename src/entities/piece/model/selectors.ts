import { keptContent } from '@/shared/api/content'
import {
  pitchClassOf,
  transposition,
  type ChordSize,
  type Key,
  type SpelledNote,
} from '@/shared/lib/music'
import type { PatternId } from '@/entities/pattern'
import { COLLECTIONS, SONG_COLLECTIONS } from '../content'
import { readsAsMadeSong, updatesPiece, type MadeSong } from './content-record'
import { asChartPiece } from './degree-chart'
import { factsOf } from './facts'
import type { PieceMusic } from './music'
import type { OwnSong } from './own'
import { NO_VERSIONS, type SongVersions } from './song-versions'
import type { PiecesState } from './store'
import {
  isDegreePiece,
  isPiece,
  isSongCollectionId,
  pieceKey,
  type ChartPiece,
  type Collection,
  type Entry,
  type Listing,
  type Piece,
} from './types'

const BUNDLED_BY_ID = new Map(
  COLLECTIONS.flatMap((collection) => collection.entries).map((entry) => [entry.id, entry]),
)
let built: {
  revision: number
  index: ReadonlyMap<string, Entry>
  made: readonly MadeSong[]
} = { revision: -1, index: BUNDLED_BY_ID, made: [] }

function withOwnRecording(entry: Entry, update: Piece): Piece {
  const file = 'recording' in entry ? entry.recording?.src : undefined
  if (!('recording' in update) || !update.recording) return update
  const { recording, ...rest } = update
  return file ? { ...update, recording: { ...recording, src: file } } : rest
}

function catalog(): typeof built {
  const kept = keptContent()
  if (kept.revision === built.revision) return built
  const index = new Map(BUNDLED_BY_ID)
  for (const entry of BUNDLED_BY_ID.values()) {
    const body = kept.body('piece', entry.id)
    if (updatesPiece(entry, body)) index.set(entry.id, withOwnRecording(entry, body))
  }
  const made = kept.ids('piece').flatMap((id) => {
    const body = kept.body('piece', id)
    return !BUNDLED_BY_ID.has(id) && readsAsMadeSong(id, body) ? [body] : []
  })
  for (const song of made) index.set(song.id, song)
  built = { revision: kept.revision, index, made }
  PLAYING.clear()
  return built
}

const entryIndex = (): ReadonlyMap<string, Entry> => catalog().index

export const allCollections = (): readonly Collection[] => [
  ...songCollections(),
  ...COLLECTIONS.filter((collection) => !isSongCollectionId(collection.id)),
]

export const songCollections = (): readonly Collection[] => {
  const { made } = catalog()
  if (made.length === 0) return SONG_COLLECTIONS
  return SONG_COLLECTIONS.map((collection) => {
    const added = made.filter((song) => song.collection === collection.id)
    return added.length === 0
      ? collection
      : { ...collection, entries: [...collection.entries, ...added] }
  })
}

export const entryById = (id: string): Entry | undefined => entryIndex().get(id)

export function pieceById(id: string): Piece | undefined {
  const entry = entryById(id)
  return entry && isPiece(entry) ? entry : undefined
}

export function hasEditableOriginal(id: string): boolean {
  const piece = pieceById(id)
  return piece !== undefined && !isDegreePiece(piece)
}

export function versionableEntry(id: string): ChartPiece | Listing | undefined {
  const entry = entryById(id)
  return entry && isDegreePiece(entry) ? asChartPiece(entry) : entry
}

export const selectVersion = (
  state: Pick<PiecesState, 'versions'>,
  id: string,
): PieceMusic | undefined =>
  Object.hasOwn(state.versions, id) && versionableEntry(id) ? state.versions[id] : undefined

export const selectHasVersion = (state: Pick<PiecesState, 'versions'>, id: string): boolean =>
  selectVersion(state, id) !== undefined

export const selectSongVersions = (
  state: Pick<PiecesState, 'songVersions'>,
  id: string,
): SongVersions => state.songVersions[id] ?? NO_VERSIONS

export const selectRecordingSync = (
  state: Pick<PiecesState, 'recordingSync'>,
  id: string,
): number => state.recordingSync[id] ?? 0

export const selectOwnSong = (state: Pick<PiecesState, 'songs'>, id: string): OwnSong | undefined =>
  state.songs.find((song) => song.id === id)

export const choosableChordSize = (piece: Piece): ChordSize | null =>
  isDegreePiece(piece) && piece.chordSize.choosable ? piece.chordSize.default : null

export const keyShift = (piece: Piece, tonic: SpelledNote): number =>
  transposition(pieceKey(piece).tonic, tonic)

export function entriesInKey(key: Key): Entry[] {
  const tonic = pitchClassOf(key.tonic)
  return [...entryIndex().values()].filter((entry) => {
    const own = pieceKey(entry)
    return own.minor === key.minor && pitchClassOf(own.tonic) === tonic
  })
}

const PLAYING = new Map<PatternId, readonly Piece[]>()

export function piecesPlaying(pattern: PatternId): readonly Piece[] {
  const index = entryIndex()
  const known = PLAYING.get(pattern)
  if (known) return known
  const pieces = [...index.values()]
    .filter(isPiece)
    .filter((piece) => factsOf(piece).patterns.includes(pattern))
  PLAYING.set(pattern, pieces)
  return pieces
}
