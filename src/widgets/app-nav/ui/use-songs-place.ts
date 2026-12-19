import { isAt, useShownLocation } from '@/shared/lib'

export type SongsPlace =
  | { readonly kind: 'all' | 'explore' | 'favourites' | 'archive' | 'trash' | 'none' }
  | { readonly kind: 'playlist' | 'shared'; readonly id: string }

export function useSongsPlace(): SongsPlace {
  const { pathname, search } = useShownLocation()
  const view = 'view' in search ? search.view : undefined
  const favourites = 'favourites' in search && search.favourites
  if (isAt(pathname, '/songs')) return { kind: view === 'explore' ? 'explore' : 'all' }
  if (isAt(pathname, '/songs/all')) return { kind: favourites === true ? 'favourites' : 'all' }
  if (isAt(pathname, '/songs/archive')) return { kind: 'archive' }
  if (isAt(pathname, '/songs/trash')) return { kind: 'trash' }
  const playlist = /^\/songs\/playlists\/([^/]+)/.exec(pathname)?.[1]
  if (playlist) return { kind: 'playlist', id: decodeURIComponent(playlist) }
  const shared = /^\/songs\/shared-playlists\/([^/]+)/.exec(pathname)?.[1]
  if (shared) return { kind: 'shared', id: decodeURIComponent(shared) }
  return { kind: 'none' }
}

export function useSongsPlaceShown(): boolean {
  return useSongsPlace().kind !== 'none'
}
