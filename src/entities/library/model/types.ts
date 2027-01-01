import { nameWithin } from '@/shared/lib'
import type { CoverLook } from '@piano/ui/music'
import type { PieceId } from '@/entities/piece/@x/library'
import type { CollectionId, SavedCollection } from './collection'

export interface SongCollection extends SavedCollection<'songs'> {
  readonly look: CoverLook
}

export interface Placement {
  readonly id: CollectionId
  readonly parent: CollectionId | null
  readonly items: readonly PieceId[]
}

export type ShelfRecord = SongCollection | Placement

export const isOwnPlaylist = (record: ShelfRecord): record is SongCollection => 'name' in record

export interface SongPlace {
  readonly playlist: CollectionId | null
  readonly index: number
}

export type ArchiveEntry =
  | {
      readonly kind: 'song'
      readonly id: PieceId
      readonly from: SongPlace
      readonly at: number
    }
  | {
      readonly kind: 'playlist'
      readonly playlist: ShelfRecord
      readonly subplaylists: readonly ShelfRecord[]
      readonly index: number
      readonly at: number
    }

export interface TrashedSong {
  readonly id: PieceId
  readonly from: SongPlace
  readonly at: number
}

export const LIBRARY_SORTS = ['playlist', 'played', 'title', 'composer', 'added'] as const
export type LibrarySort = (typeof LIBRARY_SORTS)[number]

export const SORT_DIRECTIONS = ['ascending', 'descending'] as const
export type SortDirection = (typeof SORT_DIRECTIONS)[number]

export const sortStarts = (sort: LibrarySort): SortDirection =>
  sort === 'title' || sort === 'composer' ? 'ascending' : 'descending'

export const PLAYLIST_NAME_MAX = 40
export const MOST_PLAYLISTS = 100
export const MOST_PIECES = 500

const PIECE_ID_MAX = 100

export const playlistName = nameWithin(PLAYLIST_NAME_MAX)

export const isPieceIdText = (value: unknown): value is PieceId =>
  typeof value === 'string' && value.length > 0 && value.length <= PIECE_ID_MAX

export const DEFAULT_PLAYLIST_LOOK: CoverLook = { picture: 'music', paint: 'sand' }
