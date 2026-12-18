import type { PieceId } from '@/entities/piece/@x/library'
import { isOneOf } from '@/shared/lib'
import type { Paint } from '@/shared/ui'

export type PersonalFolderId = `folder-${number}`

export type FolderId = string

export const FOLDER_PICTURES = [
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
export type FolderPicture = (typeof FOLDER_PICTURES)[number]
export const isFolderPicture = isOneOf(FOLDER_PICTURES)

export const FOLDER_PAINTS = [
  'sand',
  'sky',
  'grass',
  'yellow',
  'lilac',
] as const satisfies readonly Paint[]
export type FolderPaint = (typeof FOLDER_PAINTS)[number]

export interface FolderLook {
  readonly picture: FolderPicture
  readonly paint: FolderPaint
}

export interface SavedFolder extends FolderLook {
  readonly id: FolderId
  readonly parent: FolderId | null
  readonly name?: string
  readonly songs: readonly PieceId[]
}

export interface SongPlace {
  readonly folder: FolderId | null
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
      readonly kind: 'folder'
      readonly folder: SavedFolder
      readonly subfolders: readonly SavedFolder[]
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

export const FOLDER_NAME_MAX = 40
export const MOST_FOLDERS = 100
export const MOST_PIECES = 500

const PIECE_ID_MAX = 100
const PERSONAL_FOLDER_ID = /^folder-[1-9]\d*$/

export const isPersonalFolderId = (value: unknown): value is PersonalFolderId =>
  typeof value === 'string' && PERSONAL_FOLDER_ID.test(value)
export const personalFolderId = (number: number): PersonalFolderId => `folder-${number}`
export const personalFolderNumber = (id: PersonalFolderId): number =>
  Number(id.slice('folder-'.length))

export function folderName(text: string): string | null {
  const name = text.trim()
  return name.length > 0 && name.length <= FOLDER_NAME_MAX ? name : null
}

export const isPieceIdText = (value: unknown): value is PieceId =>
  typeof value === 'string' && value.length > 0 && value.length <= PIECE_ID_MAX

export const DEFAULT_FOLDER_LOOK: FolderLook = { picture: 'music', paint: 'sand' }
