import {
  keyParam,
  numeralOf,
  numeralsParam,
  progressionWithChord,
  type Chord,
  type Key,
  type KeyParam,
  type Midi,
} from '@piano/music'
import { findChord } from './finding'

const chordsIn = (played: readonly (readonly Midi[])[], key: Key): readonly Chord[] =>
  played.flatMap((keys) => {
    const finding = findChord(keys, key)
    if (finding.kind !== 'chord') return []
    const { chord, bass } = finding.readings[0]
    if (!chord.quality) return []
    return { root: chord.root, quality: chord.quality, ...(bass ? { bass } : {}) }
  })

export function chordSheetLine(chords: readonly (readonly Midi[])[], key: Key): string | undefined {
  const numerals = chordsIn(chords, key).flatMap((chord) => numeralOf(chord, key) ?? [])
  return numerals.length > 1 ? numeralsParam(numerals) : undefined
}

export function progressionPlayed(
  played: readonly (readonly Midi[])[],
  from: Key,
): { readonly line: string; readonly key: KeyParam } | undefined {
  const chords = chordsIn(played, from)
  if (chords.length < 2) return undefined
  const { line, key } = chords.reduce(
    (now, chord) => {
      const read = progressionWithChord(now.line, now.key, chord, { from })
      return read ? { line: numeralsParam(read.numerals), key: read.key } : now
    },
    { line: '', key: from },
  )
  return { line, key: keyParam(key) }
}
