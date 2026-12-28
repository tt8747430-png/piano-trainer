export const INVERSIONS = [0, 1, 2, 3] as const
export type Inversion = (typeof INVERSIONS)[number]

export const isInversion = (value: unknown): value is Inversion =>
  INVERSIONS.some((inversion) => inversion === value)

export const MOST_INVERSIONS = INVERSIONS.length - 1
