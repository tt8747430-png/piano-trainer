import type { SongsHome } from '../model/explore-view'

export const FRESH: Omit<SongsHome, 'view'> = {
  q: '',
  kind: 'songs',
  cat: 'all',
  by: '',
  shelf: '',
}
