import { isBlackKey, midi, type KeyRange, type Midi } from '@piano/music'
import { keyboardLayout } from './keyboard-layout'

export const WHITE = 15
export const HEIGHT = 72
export const FRAME = 2

const TWO_OCTAVES: KeyRange = { from: midi(53), to: midi(76) }

export function rangeFor(keys: readonly Midi[]): KeyRange {
  const highest = midi(Math.max(TWO_OCTAVES.to, ...keys))
  return { from: TWO_OCTAVES.from, to: isBlackKey(highest) ? midi(highest + 1) : highest }
}

export function fromLowOctave(keys: readonly Midi[]): readonly Midi[] {
  if (keys.length === 0) return keys
  const shift = Math.floor((TWO_OCTAVES.from + 11 - Math.min(...keys)) / 12) * 12
  return keys.map((key) => midi(key + shift))
}

export function keyDiagramSize(keys: readonly Midi[]): { width: number; height: number } {
  const { whites } = keyboardLayout(rangeFor(fromLowOctave(keys)))
  return { width: whites * WHITE + 2 * FRAME, height: HEIGHT }
}
