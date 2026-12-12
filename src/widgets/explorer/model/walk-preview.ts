import {
  numeralChord,
  printedChord,
  walkKeys,
  type ChordSize,
  type Key,
  type KeyWalk,
  type Numeral,
} from '@/shared/lib/music'

export function walkPreview(
  numerals: readonly Numeral[],
  key: Key,
  walk: KeyWalk,
  size: ChordSize,
): string {
  const keys = walkKeys(key, walk).slice(0, 2)
  const lines = keys.map((each) =>
    numerals.map((numeral) => printedChord(numeralChord(numeral, each, size))).join(' '),
  )
  return `${lines.join(' · ')} …`
}
