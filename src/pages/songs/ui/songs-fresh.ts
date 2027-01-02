import type { SongsHome } from '../model/explore-view'
import { NO_FILTER } from '../model/songs-filter'

export const FRESH: Omit<SongsHome, 'view'> = {
  ...NO_FILTER,
  kind: 'songs',
  cat: 'all',
  by: '',
  byName: '',
  shelf: '',
}
