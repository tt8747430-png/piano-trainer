import { OCTAVE, type Midi } from '@piano/music'

export const heardAs = (key: Midi, expected: readonly Midi[]): Midi =>
  expected.includes(key) ? key : (expected.find((want) => Math.abs(want - key) === OCTAVE) ?? key)
