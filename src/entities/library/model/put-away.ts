import type { PieceId } from '@/entities/piece/@x/library'
import { listOf, recordsOf } from '@/shared/lib'
import type { MergedSides } from '@/shared/lib/sync'
import { isFolderId, type CollectionId } from './collection'
import { readLibrary, songsIn, type LibraryState } from './store'
import { isOwnPlaylist, type ShelfRecord } from './types'

type Places = ReadonlyMap<PieceId, CollectionId | null>

const placesIn = (records: readonly ShelfRecord[]) =>
  records.flatMap(({ id, items }) => items.map((song) => [song, id] as const))

const liveIn = ({ collections, placements }: LibraryState): ShelfRecord[] => [
  ...collections,
  ...placements,
]

const livePlaces = (library: LibraryState): Places =>
  new Map([...placesIn(liveIn(library)), ...library.home.map((song) => [song, null] as const)])

const archivedPlaylists = ({ archive }: LibraryState): ShelfRecord[] =>
  archive.flatMap((entry) =>
    entry.kind === 'playlist' ? [entry.playlist, ...entry.subplaylists] : [],
  )

const placesLeft = ({ archive, trash }: LibraryState): Places =>
  new Map(
    [...archive.flatMap((entry) => (entry.kind === 'song' ? [entry] : [])), ...trash].map(
      ({ id, from }) => [id, from.playlist] as const,
    ),
  )

function putAwayOn(side: LibraryState, other: LibraryState, base: LibraryState) {
  const known = {
    songs: songsIn(base),
    playlists: new Set([...liveIn(base), ...archivedPlaylists(base)].map(({ id }) => id)),
  }
  const here = livePlaces(side)
  const there = livePlaces(other)
  const archived = archivedPlaylists(side)
  const alone = placesLeft(side)
  const left: Places = new Map([...placesIn(archived), ...alone])
  const written = liveIn(other).filter(
    (record) => !isOwnPlaylist(record) && !known.playlists.has(record.id),
  )
  const filled = (record: ShelfRecord) =>
    record.items.some((song) => !left.has(song) && !isFolderId(here.get(song)))
  const untouched = (shelved: ShelfRecord) =>
    written.some(
      (record) =>
        record.id === shelved.id &&
        !filled(record) &&
        (record.parent === null || record.parent === shelved.parent),
    )
  const playlists = archived.filter(untouched).map(({ id }) => id)
  const live = new Set(written.map(({ id }) => id).filter((id) => !playlists.includes(id)))
  const songs = [...left].flatMap(([song, from]) => {
    const place = there.get(song)
    const movedThere = place !== from && (isFolderId(place) || !isFolderId(from))
    const inLivePlaylist = from !== null && live.has(from) && !alone.has(song)
    return known.songs.has(song) || place === undefined || movedThere || inLivePlaylist
      ? []
      : [song]
  })
  return { songs, playlists }
}

export function putAwayKept({ merged, mine, theirs, base }: MergedSides) {
  const [here, there, before] = [readLibrary(mine), readLibrary(theirs), readLibrary(base)]
  const away = [putAwayOn(here, there, before), putAwayOn(there, here, before)]
  const songs = new Set<unknown>(away.flatMap((each) => each.songs))
  const playlists = new Set<unknown>(away.flatMap((each) => each.playlists))
  const left = (list: unknown) => listOf(list).filter((song) => !songs.has(song))
  const shelves = (list: unknown) =>
    recordsOf(list)
      .filter(({ id }) => !playlists.has(id))
      .map((record) => ({ ...record, items: left(record.items) }))
  return {
    ...merged,
    collections: shelves(merged.collections),
    placements: shelves(merged.placements),
    home: left(merged.home),
  }
}
