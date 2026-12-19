import type { PieceId } from '@/entities/piece/@x/library'
import { isOneOf } from '@/shared/lib'
import type { Paint } from '@/shared/ui'
import type { CollectionId, SavedCollection } from './collection'

export const COVER_PICTURES = [
  'music',
  'piano',
  'mic',
  'guitar',
  'headphones',
  'drum',
  'church',
  'book',
  'heart',
  'star',
  'sun',
  'leaf',
] as const
export type CoverPicture = (typeof COVER_PICTURES)[number]
export const isCoverPicture = isOneOf(COVER_PICTURES)

export const COVER_PAINTS = [
  'sand',
  'sky',
  'grass',
  'yellow',
  'lilac',
] as const satisfies readonly Paint[]
export type CoverPaint = (typeof COVER_PAINTS)[number]

export interface CoverLook {
  readonly picture: CoverPicture
  readonly paint: CoverPaint
}

export interface SongCollection extends SavedCollection<'songs'> {
  readonly look: CoverLook
}

export interface Placement {
  readonly id: CollectionId
  readonly parent: CollectionId | null
  readonly items: readonly PieceId[]
}

export type ShelfRecord = SongCollection | Placement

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

export const LIBRARY_SORTS = ['played', 'title', 'composer', 'added'] as const
export type LibrarySort = (typeof LIBRARY_SORTS)[number]

export const SORT_DIRECTIONS = ['ascending', 'descending'] as const
export type SortDirection = (typeof SORT_DIRECTIONS)[number]

export const sortStarts = (sort: LibrarySort): SortDirection =>
  sort === 'title' || sort === 'composer' ? 'ascending' : 'descending'

export const PLAYLIST_NAME_MAX = 40
export const MOST_PLAYLISTS = 100
export const MOST_PIECES = 500

const PIECE_ID_MAX = 100

export function playlistName(text: string): string | null {
  const name = text.trim()
  return name.length > 0 && name.length <= PLAYLIST_NAME_MAX ? name : null
}

export const isPieceIdText = (value: unknown): value is PieceId =>
  typeof value === 'string' && value.length > 0 && value.length <= PIECE_ID_MAX

export const DEFAULT_PLAYLIST_LOOK: CoverLook = { picture: 'music', paint: 'sand' }
