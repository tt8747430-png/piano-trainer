export const BAR_SURFACES = [
  'select.songs',
  'swipe.songs.leading',
  'swipe.songs.trailing',
  'swipe.playlists.leading',
  'swipe.playlists.trailing',
] as const
export type BarSurface = (typeof BAR_SURFACES)[number]
export type BarAction = 'favourite' | 'edit' | 'move' | 'export' | 'archive' | 'delete'

export const BAR_CATALOG: Readonly<Record<BarSurface, readonly BarAction[]>> = {
  'select.songs': ['favourite', 'move', 'export', 'archive', 'delete'],
  'swipe.songs.leading': ['favourite', 'move', 'archive', 'delete'],
  'swipe.songs.trailing': ['favourite', 'move', 'archive', 'delete'],
  'swipe.playlists.leading': ['edit', 'move', 'archive', 'delete'],
  'swipe.playlists.trailing': ['edit', 'move', 'archive', 'delete'],
}

const BAR_LIMITS: Readonly<Record<BarSurface, { readonly min: number; readonly max: number }>> = {
  'select.songs': { min: 1, max: 4 },
  'swipe.songs.leading': { min: 0, max: 2 },
  'swipe.songs.trailing': { min: 0, max: 2 },
  'swipe.playlists.leading': { min: 0, max: 2 },
  'swipe.playlists.trailing': { min: 0, max: 2 },
}

export const DEFAULT_BARS: Readonly<Record<BarSurface, readonly BarAction[]>> = {
  'select.songs': ['move', 'favourite', 'archive'],
  'swipe.songs.leading': ['favourite'],
  'swipe.songs.trailing': ['move', 'archive'],
  'swipe.playlists.leading': ['edit'],
  'swipe.playlists.trailing': ['move', 'archive'],
}

export type Bars = Readonly<Partial<Record<BarSurface, readonly BarAction[]>>>

export function normaliseBar(surface: BarSurface, saved: unknown): readonly BarAction[] {
  if (!Array.isArray(saved)) return DEFAULT_BARS[surface]
  const allowed: readonly string[] = BAR_CATALOG[surface]
  const clean = [...new Set(saved)].filter(
    (id): id is BarAction => typeof id === 'string' && allowed.includes(id),
  )
  const { min, max } = BAR_LIMITS[surface]
  return clean.length < min || clean.length > max ? DEFAULT_BARS[surface] : clean
}

export const barHasRoom = (surface: BarSurface, bar: readonly BarAction[]): boolean =>
  bar.length < BAR_LIMITS[surface].max

export const barCanShrink = (surface: BarSurface, bar: readonly BarAction[]): boolean =>
  bar.length > BAR_LIMITS[surface].min

export const barAvailable = (
  surface: BarSurface,
  bar: readonly BarAction[],
): readonly BarAction[] => BAR_CATALOG[surface].filter((act) => !bar.includes(act))

export const barOf = (bars: Bars, surface: BarSurface): readonly BarAction[] =>
  bars[surface] ?? DEFAULT_BARS[surface]
