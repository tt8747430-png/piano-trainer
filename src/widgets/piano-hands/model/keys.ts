import { isBlackKey, pitchClass, type Midi } from '@/shared/lib/music'
import type { FingerName } from './fingers'

export const KEY = {
  width: 0.0235,
  length: 0.15,
  height: 0.02,
  blackWidth: 0.0137,
  blackLength: 0.095,
  blackHeight: 0.012,
  dip: 0.008,
} as const

export const KEY_TILT = Math.asin(KEY.dip / KEY.length)

const ALONG = [0, 0.5, 1, 1.5, 2, 3, 3.5, 4, 4.5, 5, 5.5, 6] as const

const C4 = 60

export const keyPlace = (key: Midi): number =>
  Math.floor((key - C4) / 12) * 7 + (ALONG[pitchClass(key)] ?? 0)

export const keyX = (key: Midi): number => keyPlace(key) * KEY.width

export const whiteTop = (z: number, press: number): number =>
  -(z + KEY.length) * Math.sin(KEY_TILT * press)

export const BLACK_FRONT = -KEY.length + KEY.blackLength

export const blackTop = (z: number, press: number): number =>
  KEY.blackHeight - (z + KEY.length) * Math.sin(KEY_TILT * press)

export const keyTop = (key: Midi, z: number, press: number): number =>
  isBlackKey(key) ? blackTop(z, press) : whiteTop(z, press)

export const PLAY_Z = {
  white: { thumb: -0.018, index: -0.041, middle: -0.045, ring: -0.042, pinky: -0.035 },
  black: { thumb: -0.024, index: -0.07, middle: -0.072, ring: -0.07, pinky: -0.046 },
} as const satisfies Record<'white' | 'black', Record<FingerName, number>>

const BLACK_PLAY = BLACK_FRONT - 0.004

export const handIn = (finger: FingerName): number => Math.min(0, BLACK_PLAY - PLAY_Z.black[finger])
