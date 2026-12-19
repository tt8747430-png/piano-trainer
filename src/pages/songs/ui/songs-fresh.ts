import type { SongsHome } from '../model/explore-view'

export const FRESH: Omit<SongsHome, 'view'> = {
  q: '',
  key: 'any',
  kind: 'songs',
  cat: 'all',
  by: '',
  shelf: '',
}
