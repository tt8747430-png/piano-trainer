export const BAR_SURFACES = [
  'select.songs',
  'swipe.songs.leading',
  'swipe.songs.trailing',
  'swipe.folders.leading',
  'swipe.folders.trailing',
] as const
export type BarSurface = (typeof BAR_SURFACES)[number]

export const BAR_ACTS = ['favourite', 'edit', 'move', 'export', 'archive', 'delete'] as const
export type BarAct = (typeof BAR_ACTS)[number]

export const BAR_CATALOG: Readonly<Record<BarSurface, readonly BarAct[]>> = {
  'select.songs': ['favourite', 'move', 'export', 'archive', 'delete'],
  'swipe.songs.leading': ['favourite', 'move', 'archive', 'delete'],
  'swipe.songs.trailing': ['favourite', 'move', 'archive', 'delete'],
  'swipe.folders.leading': ['edit', 'move', 'archive', 'delete'],
  'swipe.folders.trailing': ['edit', 'move', 'archive', 'delete'],
}

export const BAR_LIMITS: Readonly<
  Record<BarSurface, { readonly min: number; readonly max: number }>
> = {
  'select.songs': { min: 1, max: 4 },
  'swipe.songs.leading': { min: 0, max: 2 },
  'swipe.songs.trailing': { min: 0, max: 2 },
  'swipe.folders.leading': { min: 0, max: 2 },
  'swipe.folders.trailing': { min: 0, max: 2 },
}

export const DEFAULT_BARS: Readonly<Record<BarSurface, readonly BarAct[]>> = {
  'select.songs': ['move', 'favourite', 'archive'],
  'swipe.songs.leading': ['favourite'],
  'swipe.songs.trailing': ['move', 'archive'],
  'swipe.folders.leading': ['edit'],
  'swipe.folders.trailing': ['move', 'archive'],
}

export type Bars = Readonly<Partial<Record<BarSurface, readonly BarAct[]>>>

export function normaliseBar(surface: BarSurface, saved: unknown): readonly BarAct[] {
  if (!Array.isArray(saved)) return DEFAULT_BARS[surface]
  const allowed: readonly string[] = BAR_CATALOG[surface]
  const clean = [...new Set(saved)].filter(
    (id): id is BarAct => typeof id === 'string' && allowed.includes(id),
  )
  const { min, max } = BAR_LIMITS[surface]
  return clean.length < min || clean.length > max ? DEFAULT_BARS[surface] : clean
}

export const barHasRoom = (surface: BarSurface, bar: readonly BarAct[]): boolean =>
  bar.length < BAR_LIMITS[surface].max

export const barCanShrink = (surface: BarSurface, bar: readonly BarAct[]): boolean =>
  bar.length > BAR_LIMITS[surface].min

export const barAvailable = (surface: BarSurface, bar: readonly BarAct[]): readonly BarAct[] =>
  BAR_CATALOG[surface].filter((act) => !bar.includes(act))

export const barOf = (bars: Bars, surface: BarSurface): readonly BarAct[] =>
  bars[surface] ?? DEFAULT_BARS[surface]
