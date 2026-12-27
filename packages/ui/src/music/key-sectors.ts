export const KEY_PLACES = 12
const HALF = 0.25
const WHOLE = [0, 1, 2, 3, 4, -4, -3, -2, -1] as const
const SHARED = [
  [5, -7],
  [6, -6],
  [7, -5],
] as const

interface KeySector {
  readonly count: number
  readonly at: number
  readonly reach: number
  readonly shared: boolean
}

export const KEY_SECTORS: readonly KeySector[] = [
  ...WHOLE.map((count) => ({ count, at: count, reach: 0.5, shared: false })),
  ...SHARED.flatMap(([sharps, flats]) => [
    { count: sharps, at: sharps - HALF, reach: HALF, shared: true },
    { count: flats, at: sharps + HALF, reach: HALF, shared: true },
  ]),
].toSorted((a, b) => ((a.at + KEY_PLACES) % KEY_PLACES) - ((b.at + KEY_PLACES) % KEY_PLACES))

const placeOf = (count: number) => (count + KEY_PLACES) % KEY_PLACES

export const placesApart = (a: number, b: number) => {
  const steps = Math.abs(placeOf(a) - placeOf(b))
  return Math.min(steps, KEY_PLACES - steps)
}
