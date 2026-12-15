import { isBlackKey, midi, PIANO, type KeyRange, type Midi } from '@/shared/lib/music'

const BLACK_WIDTH = 0.62
export const BLACK_HEIGHT = 62

export interface KeyGeometry {
  readonly midi: Midi
  readonly black: boolean
  readonly left: number
  readonly width: number
  readonly height: number
}

export function keyboardLayout(range: KeyRange): { keys: KeyGeometry[]; whites: number } {
  let low: number = range.from
  let high: number = range.to
  while (isBlackKey(midi(low))) low--
  while (isBlackKey(midi(high))) high++
  const whiteKeys: number[] = []
  for (let key = low; key <= high; key++) if (!isBlackKey(midi(key))) whiteKeys.push(key)
  const width = 100 / whiteKeys.length
  const keys: KeyGeometry[] = []
  for (let key = low; key <= high; key++) {
    if (isBlackKey(midi(key))) {
      const left = (whiteKeys.indexOf(key - 1) + 1) * width - (width * BLACK_WIDTH) / 2
      keys.push({
        midi: midi(key),
        black: true,
        left,
        width: width * BLACK_WIDTH,
        height: BLACK_HEIGHT,
      })
    } else {
      keys.push({
        midi: midi(key),
        black: false,
        left: whiteKeys.indexOf(key) * width,
        width,
        height: 100,
      })
    }
  }
  return { keys, whites: whiteKeys.length }
}

export interface KeySpan {
  readonly left: number
  readonly right: number
  readonly whites: number
}

export function spanOf(keys: readonly KeyGeometry[], range: KeyRange): KeySpan {
  const inRange = keys.filter((key) => key.midi >= range.from && key.midi <= range.to)
  return {
    left: Math.min(...inRange.map((key) => key.left)),
    right: Math.max(...inRange.map((key) => key.left + key.width)),
    whites: inRange.filter((key) => !key.black).length,
  }
}

export const PIANO_LAYOUT = keyboardLayout(PIANO)

export function keyAt(keys: readonly KeyGeometry[], x: number, y: number): Midi | null {
  if (!(x >= 0 && x < 1 && y >= 0 && y < 1)) return null
  const left = x * 100
  const top = y * 100
  const under = (key: KeyGeometry) => left >= key.left && left < key.left + key.width
  const black = keys.find((key) => key.black && top < key.height && under(key))
  return (black ?? keys.find((key) => !key.black && under(key)))?.midi ?? null
}
