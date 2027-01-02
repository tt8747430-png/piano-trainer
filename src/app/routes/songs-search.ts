import type {
  AllSongsSearch,
  ExploreCategory,
  PlaylistSearch,
  SongsFilter,
  SongKey,
  SongsHome,
} from '@/pages/songs'
import { isKeyText } from '@/entities/piece'
import { readText } from '@/shared/lib'
import { routeSearch, type Raw } from './read-search'

const SONGS_DEFAULTS: SongsFilter = { q: '', key: 'any' }
const isSongKey = (value: unknown): value is SongKey => isKeyText(value) && value !== 'open'
export function readSongsSearch(raw: Raw): SongsFilter {
  return {
    q: readText(raw.q, SONGS_DEFAULTS.q),
    key: isSongKey(raw.key) ? raw.key : SONGS_DEFAULTS.key,
  }
}
const PLAYLIST_DEFAULTS: PlaylistSearch = { ...SONGS_DEFAULTS, edit: false }
const readPlaylistSearch = (raw: Raw): PlaylistSearch => ({
  ...readSongsSearch(raw),
  edit: raw.edit === true,
})
export const playlistSearch = routeSearch(readPlaylistSearch, PLAYLIST_DEFAULTS)
const ALL_SONGS_DEFAULTS: AllSongsSearch = { ...SONGS_DEFAULTS, favourites: false }
const readAllSongsSearch = (raw: Raw): AllSongsSearch => ({
  ...readSongsSearch(raw),
  favourites: raw.favourites === true,
})
export const allSongsSearch = routeSearch(readAllSongsSearch, ALL_SONGS_DEFAULTS)

const SONGS_HOME_DEFAULTS: SongsHome = {
  ...SONGS_DEFAULTS,
  view: 'library',
  kind: 'songs',
  cat: 'all',
  by: '',
  byName: '',
  shelf: '',
}
const CATEGORIES = [
  'all',
  'classical',
  'folk',
  'pop',
  'hymn',
  'study',
  'patterns',
] as const satisfies readonly ExploreCategory[]
const isCategory = (value: unknown): value is ExploreCategory =>
  CATEGORIES.some((each) => each === value)
const isShelf = (value: unknown): value is SongsHome['shelf'] =>
  value === 'new' || value === 'saved' || value === 'rated'
const ACCOUNT_ID = /^[\da-f]{8}(?:-[\da-f]{4}){3}-[\da-f]{12}$/i
function readSongsHomeSearch(raw: Raw): SongsHome {
  const by = readText(raw.by, '')
  const person = ACCOUNT_ID.test(by) ? { by, byName: readText(raw.byName, '') } : {}
  return {
    ...SONGS_HOME_DEFAULTS,
    ...readSongsSearch(raw),
    view: raw.view === 'explore' ? 'explore' : 'library',
    kind: raw.kind === 'people' ? 'people' : 'songs',
    cat: isCategory(raw.cat) ? raw.cat : SONGS_HOME_DEFAULTS.cat,
    shelf: isShelf(raw.shelf) ? raw.shelf : SONGS_HOME_DEFAULTS.shelf,
    ...person,
  }
}
export const songsHomeSearch = routeSearch(readSongsHomeSearch, SONGS_HOME_DEFAULTS)

export const validateSharedSongSearch = (raw: Raw): { song?: string } => {
  const song = readText(raw.song, '')
  return song ? { song } : {}
}

export const validateJoinGroupSearch = (raw: Raw): { code: string } => ({
  code: readText(raw.code, ''),
})
