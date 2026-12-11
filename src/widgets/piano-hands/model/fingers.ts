import type { Finger } from '@/shared/lib/music'

export type Side = 'rh' | 'lh'

export const FINGERS = ['thumb', 'index', 'middle', 'ring', 'pinky'] as const
export type FingerName = (typeof FINGERS)[number]

export const fingerName = (finger: Finger): FingerName => FINGERS[finger - 1] ?? 'middle'

export type Angles = readonly [number, number, number]

export const restingPlace = (side: Side, finger: Finger): number =>
  (side === 'rh' ? 1 : -1) * (finger - 3)
