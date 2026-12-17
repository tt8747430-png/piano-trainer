import type { Midi } from '@/shared/lib/music'

const OCTAVE = 12

export const heardAs = (key: Midi, expected: readonly Midi[]): Midi =>
  expected.includes(key) ? key : (expected.find((want) => Math.abs(want - key) === OCTAVE) ?? key)
