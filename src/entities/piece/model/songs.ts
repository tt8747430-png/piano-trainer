import type { Locale } from '@/shared/i18n'
import {
  composeSources,
  createRepositoryContext,
  unchanging,
  type ItemRepository,
  type ItemSource,
} from '@/shared/lib'
import { musicOf, type PieceMusic } from './music'
import { catalogEntries } from './selectors'
import type { SongCredit, SongFacts } from './song-facts'
import type { SharedSong } from './store'
import { isDegreePiece, isPiece, type Entry } from './types'

export interface SongEditing {
  readonly saveMusic: (id: string, music: PieceMusic) => boolean
  readonly setFacts: (id: string, facts: SongFacts, locale: Locale) => boolean
  readonly setCredit: (id: string, field: SongCredit, text: string) => boolean
  readonly remove: (id: string) => (() => void) | null
}

export interface SongFrom {
  readonly author?: string
  readonly publicId?: string
}

export interface SongMaking {
  readonly create: (title: string, music: PieceMusic) => string | null
  readonly add: (song: SharedSong, from?: SongFrom) => string
  readonly copiedFrom: (publicId: string) => string | undefined
}

export type SongSource = ItemSource<Entry, SongEditing, SongMaking>
export type Songs = ItemRepository<Entry, SongEditing, SongMaking>

export const catalogSongSource: SongSource = { items: catalogEntries, subscribe: unchanging }

export const composeSongs = (sources: readonly SongSource[]): Songs => composeSources(sources)

export const editableSongs = (songs: Songs): readonly Entry[] =>
  songs.items().filter((item) => songs.editing(item.id) !== undefined)

export function songMusic(
  songs: Songs,
  id: string,
): (PieceMusic & { readonly title: string }) | undefined {
  const song = songs.item(id)
  return song && isPiece(song) && !isDegreePiece(song)
    ? { ...musicOf(song), title: song.title }
    : undefined
}

const context = createRepositoryContext<Entry, SongEditing, SongMaking>('Songs')

export const SongsProvider = context.Provider
export const useSongsRepository = context.useRepository
export const useSongs = context.useItems
export const useEditableSongs = context.useEditableItems
export const useSong = context.useItem
export const useSongEditing = context.useEditing
export const useSongMaking = context.useMaking
