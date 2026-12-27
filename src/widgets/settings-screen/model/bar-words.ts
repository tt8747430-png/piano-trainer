import type { BarAction, BarSurface } from '@/entities/settings'

const PLAYLISTS: ReadonlySet<BarSurface> = new Set([
  'swipe.playlists.leading',
  'swipe.playlists.trailing',
])

export const barWord = (surface: BarSurface, action: BarAction) =>
  action === 'move' && !PLAYLISTS.has(surface) ? 'addToPlaylist' : action
