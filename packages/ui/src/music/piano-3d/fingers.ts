import type { Finger, Hand } from '@piano/music'

export const FINGER_NAMES = ['thumb', 'index', 'middle', 'ring', 'pinky'] as const
export type FingerName = (typeof FINGER_NAMES)[number]

export const fingerName = (finger: Finger): FingerName => FINGER_NAMES[finger - 1] ?? 'middle'

export type Angles = readonly [number, number, number]

export const restingPlace = (side: Hand, finger: Finger): number =>
  (side === 'rh' ? 1 : -1) * (finger - 3)
