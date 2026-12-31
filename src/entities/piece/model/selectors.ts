import { bundledContent, keptContent } from '@/shared/api/content'
import { transposition, type ChordSize, type SpelledNote } from '@piano/music'
import type { Parsed } from '@/shared/lib/schema'
import type { PatternId } from '@/entities/pattern/@x/piece'
import { parseCollectionSong, parsePieceRecord, type CollectionSong } from './piece-schema'
import { recordingsOf } from './recording-file'
import { asChartPiece } from './degree-chart'
import { factsOf } from './facts'
import { readDraft, writeDraft } from './draft'
import { musicOf, type PieceMusic } from './music'
import { publishedMusic, versionChanges, versionMusic } from './version-changes'
import { publishedVersionsOf } from './chart'
import { NO_VERSIONS, publishedOfVersion, type SongVersions } from './song-versions'
import {
  parseSongCollections,
  SONG_COLLECTIONS_ID,
  type SongCollectionPlan,
} from './song-collections'
import type { PiecesState } from './store'
import {
  isDegreePiece,
  isPiece,
  pieceKey,
  type ChartPiece,
  type SongCollectionSource,
  type Entry,
  type MusicChanges,
  type PublishedVersion,
  type Listing,
  type Piece,
} from './types'

const entryIdOf = (entry: SongCollectionPlan['entries'][number]): string =>
  typeof entry === 'string' ? entry : entry.id

function parseCollectionPiece(id: string, body: unknown): Parsed<Piece> {
  const parsed = parsePieceRecord(body)
  if (!parsed.ok) return parsed
  const { recordings, defaultRecording, ...record } = parsed.value
  if (record.id !== id)
    return { ok: false, field: 'id', problem: `Expected "${id}" but received "${record.id}"` }
  const played = recordingsOf(recordings)
  if (played.length === 0) return { ok: true, value: record }
  const chosen = played.some((each) => each.id === defaultRecording) ? { defaultRecording } : {}
  return { ok: true, value: { ...record, recordings: played, ...chosen } }
}

function parseCollectionSongIn(
  collections: ReadonlySet<string>,
): (id: string, body: unknown) => Parsed<CollectionSong> {
  return (id, body) => {
    const parsed = parseCollectionSong(id, body)
    if (!parsed.ok || collections.has(parsed.value.collection)) return parsed
    return {
      ok: false,
      field: 'collection',
      problem: `Expected a song collection but received "${parsed.value.collection}"`,
    }
  }
}

interface Catalog {
  readonly revision: number
  readonly plans: readonly SongCollectionPlan[]
  readonly plannedPieceIds: ReadonlySet<string>
  readonly index: ReadonlyMap<string, Entry>
  readonly entries: readonly Entry[]
  readonly songCollections: readonly SongCollectionSource[]
  readonly plannedSongCollections: readonly SongCollectionSource[]
  readonly otherCollections: readonly SongCollectionSource[]
}

let built: Catalog | undefined

function catalog(): Catalog {
  const kept = keptContent()
  if (built?.revision === kept.revision) return built
  const bundled = bundledContent()
  const parseSongs = (body: unknown) => parseSongCollections(SONG_COLLECTIONS_ID, body)
  const songs =
    kept.read('collection', SONG_COLLECTIONS_ID, parseSongs) ??
    bundled.read('collection', SONG_COLLECTIONS_ID, parseSongs)
  const plans = songs?.collections ?? []
  const plannedPieceIds: ReadonlySet<string> = new Set(
    plans.flatMap((plan) =>
      plan.entries.flatMap((entry) => (typeof entry === 'string' ? [entry] : [])),
    ),
  )
  const songPlans = plans.filter((plan) => plan.studies !== true)
  const read = <T>(id: string, parse: (body: unknown) => Parsed<T>): T | undefined =>
    kept.read('piece', id, parse) ?? bundled.read('piece', id, parse)
  const index = new Map<string, Entry>()
  for (const id of plannedPieceIds) {
    const piece = read(id, (body) => parseCollectionPiece(id, body))
    if (piece) index.set(id, piece)
  }
  const addedIds = [...new Set([...bundled.ids('piece'), ...kept.ids('piece')])].filter(
    (id) => !plannedPieceIds.has(id),
  )
  const parseAdded = parseCollectionSongIn(new Set(songPlans.map((plan) => plan.id)))
  const added = addedIds.flatMap((id): CollectionSong[] => {
    const song = read(id, (body) => parseAdded(id, body))
    return song ? [song] : []
  })
  const resolve = ({ id, name, look, entries }: SongCollectionPlan): SongCollectionSource => ({
    id,
    name,
    ...(look ? { look } : {}),
    entries: entries.flatMap((entry): Entry[] => {
      if (typeof entry !== 'string') return [entry]
      const piece = index.get(entry)
      return piece ? [piece] : []
    }),
  })
  for (const plan of plans)
    for (const entry of plan.entries) if (typeof entry !== 'string') index.set(entry.id, entry)
  for (const song of added) index.set(song.id, song)
  const plannedSongCollections = songPlans.map(resolve)
  built = {
    revision: kept.revision,
    plans,
    plannedPieceIds,
    index,
    entries: [...index.values()],
    plannedSongCollections,
    songCollections: plannedSongCollections.map((collection) => {
      const itsAdded = added.filter((song) => song.collection === collection.id)
      return itsAdded.length === 0
        ? collection
        : { ...collection, entries: [...collection.entries, ...itsAdded] }
    }),
    otherCollections: plans.filter((plan) => plan.studies === true).map(resolve),
  }
  PLAYING.clear()
  return built
}

export const isCollectionPiece = (id: string): boolean => catalog().plannedPieceIds.has(id)

export const inMethodBook = (book: string, id: string): boolean =>
  catalog().plans.some(
    (plan) => plan.book === book && plan.entries.some((entry) => entryIdOf(entry) === id),
  )

export const isSongCollectionId = (value: unknown): value is string =>
  typeof value === 'string' && songCollections().some((collection) => collection.id === value)

const entryIndex = (): ReadonlyMap<string, Entry> => catalog().index

export const catalogEntries = (): readonly Entry[] => catalog().entries

export const allCollections = (): readonly SongCollectionSource[] => [
  ...catalog().songCollections,
  ...catalog().otherCollections,
]

export const songCollections = (): readonly SongCollectionSource[] => catalog().songCollections

export const plannedSongCollections = (): readonly SongCollectionSource[] =>
  catalog().plannedSongCollections

export const collectionPieces = (): readonly Piece[] =>
  [...catalog().plannedPieceIds].flatMap((id) => pieceById(id) ?? [])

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

const catalogMusic = (entry: ChartPiece | Listing): PieceMusic | undefined =>
  entry.kind === 'listing' ? undefined : entry

const written = new WeakMap<ChartPiece, PieceMusic>()

export function writtenOriginal(entry: ChartPiece): PieceMusic {
  const known = written.get(entry)
  if (known) return known
  const music = writeDraft(readDraft(musicOf(entry)))
  written.set(entry, music)
  return music
}

const editedMusic = (entry: ChartPiece | Listing): PieceMusic | undefined =>
  entry.kind === 'listing' ? undefined : writtenOriginal(entry)

export function catalogChanges(id: string, music: PieceMusic): MusicChanges | undefined {
  const entry = versionableEntry(id)
  return entry && versionChanges(editedMusic(entry), music)
}

export function selectVersion(
  state: Pick<PiecesState, 'versions'>,
  id: string,
): PieceMusic | undefined {
  const changes = Object.hasOwn(state.versions, id) ? state.versions[id] : undefined
  const entry = changes && versionableEntry(id)
  return (entry && changes && versionMusic(entry, () => editedMusic(entry), changes)) ?? undefined
}

export const selectHasVersion = (state: Pick<PiecesState, 'versions'>, id: string): boolean =>
  Object.hasOwn(state.versions, id) && versionableEntry(id) !== undefined

export const selectSongVersions = (
  state: Pick<PiecesState, 'songVersions'>,
  id: string,
): SongVersions => state.songVersions[id] ?? NO_VERSIONS

function songOriginal(
  state: Pick<PiecesState, 'songs'>,
  id: string,
): { readonly key: object; readonly music: PieceMusic | undefined } | undefined {
  const song = state.songs.find((each) => each.id === id)
  if (song) return { key: song, music: song }
  const entry = versionableEntry(id)
  return entry && { key: entry, music: catalogMusic(entry) }
}

export function publishedVersionMusic(pieceId: string, version: string): PieceMusic | undefined {
  const shown = publishedVersionOf(pieceId, version)
  const entry = versionableEntry(pieceId)
  if (!shown || !entry || entry.kind === 'listing') return undefined
  return publishedMusic(entry, shown) ?? undefined
}

export function selectVersionSource(
  state: Pick<PiecesState, 'songs'>,
  id: string,
  version: string,
): PieceMusic | undefined {
  return publishedOfVersion(version) === null
    ? songOriginal(state, id)?.music
    : publishedVersionMusic(id, version)
}

export const selectVersionMusic = (
  state: Pick<PiecesState, 'songVersions' | 'songs'>,
  id: string,
  version: string | undefined,
): PieceMusic | undefined => {
  if (version === undefined) return undefined
  const changes = state.songVersions[id]?.list.find((each) => each.id === version)?.changes
  if (!changes) return publishedVersionMusic(id, version)
  const published = publishedOfVersion(version) !== null
  const source = published ? publishedVersionMusic(id, version) : undefined
  const original = published ? undefined : songOriginal(state, id)
  const key = source ?? original?.key ?? changes
  return versionMusic(key, () => source ?? original?.music, changes) ?? undefined
}

export function publishedVersionOf(pieceId: string, version: string): PublishedVersion | undefined {
  const published = publishedOfVersion(version)
  const entry = published === null ? undefined : versionableEntry(pieceId)
  return entry && entry.kind !== 'listing'
    ? publishedVersionsOf(entry).find((each) => each.id === published)
    : undefined
}

export const selectRecordingOffset = (
  state: Pick<PiecesState, 'recordingOffsets'>,
  pieceId: string,
  recordingId: string,
): number => state.recordingOffsets[pieceId]?.[recordingId] ?? 0

export const choosableChordSize = (piece: Piece): ChordSize | null =>
  isDegreePiece(piece) && piece.chordSize.choosable ? piece.chordSize.default : null

export const keyShift = (piece: Piece, tonic: SpelledNote): number =>
  transposition(pieceKey(piece).tonic, tonic)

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
