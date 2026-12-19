import type { KeyText } from '@/entities/piece'

export type SongKey = Exclude<KeyText, 'open'>

export interface SongsFilter {
  readonly q: string
  readonly key: SongKey | 'any'
}

export const NO_FILTER: SongsFilter = { q: '', key: 'any' }

export interface AllSongsSearch extends SongsFilter {
  readonly favourites: boolean
}

export interface PlaylistSearch extends SongsFilter {
  readonly edit: boolean
}
