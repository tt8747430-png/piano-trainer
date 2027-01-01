import { numeralOf, numeralsParam, type Key, type Midi } from '@piano/music'
import { findChord } from './finding'

export function chordSheetLine(chords: readonly (readonly Midi[])[], key: Key): string | undefined {
  const numerals = chords.flatMap((keys) => {
    const finding = findChord(keys, key)
    if (finding.kind !== 'chord') return []
    const { chord, bass } = finding.readings[0]
    if (!chord.quality) return []
    return (
      numeralOf({ root: chord.root, quality: chord.quality, ...(bass ? { bass } : {}) }, key) ?? []
    )
  })
  return numerals.length > 1 ? numeralsParam(numerals) : undefined
}
