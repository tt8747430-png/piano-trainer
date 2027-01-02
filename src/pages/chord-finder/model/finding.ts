import { nameMark, type KeyMark } from '@piano/ui/music'
import {
  C_MAJOR,
  midi,
  nameChords,
  readingsFor,
  roleAbove,
  type NamingLevel,
  noteName,
  pitchClass,
  spanInterval,
  spellInKey,
  type FoundChord,
  type Key,
  type Midi,
  type ReferenceInterval,
  type SpelledNote,
  type Tone,
} from '@piano/music'

export type Finding =
  | { readonly kind: 'empty' }
  | { readonly kind: 'note'; readonly note: SpelledNote }
  | {
      readonly kind: 'interval'
      readonly interval: ReferenceInterval
      readonly power?: string
    }
  | { readonly kind: 'chord'; readonly readings: readonly [FoundChord, ...FoundChord[]] }
  | { readonly kind: 'none' }

const COMPOUND: ReadonlyMap<number, ReferenceInterval> = new Map([
  [13, 'm9'],
  [14, 'M9'],
  [17, 'P11'],
  [18, 'A11'],
  [20, 'm13'],
  [21, 'M13'],
])

export function findChord(
  keys: readonly Midi[],
  key: Key,
  level: NamingLevel = 'advanced',
): Finding {
  const lowest = keys.length === 0 ? null : Math.min(...keys)
  if (lowest === null) return { kind: 'empty' }
  const classes = new Set(keys.map((each) => pitchClass(each)))
  if (classes.size === 1) return { kind: 'note', note: spellInKey(pitchClass(lowest), key) }
  if (classes.size === 2) {
    const upper = Math.min(...keys.filter((each) => pitchClass(each) !== pitchClass(lowest)))
    const span = upper - lowest
    const interval = COMPOUND.get(span) ?? spanInterval(span)
    return interval === 'P5'
      ? { kind: 'interval', interval, power: `${noteName(spellInKey(pitchClass(lowest), key))}5` }
      : { kind: 'interval', interval }
  }
  const [best, ...others] = readingsFor(nameChords(keys, key), level)
  return best ? { kind: 'chord', readings: [best, ...others] } : { kind: 'none' }
}

export function namesChord(keys: readonly Midi[]): boolean {
  const kind = findChord(keys, C_MAJOR)
  return kind.kind === 'chord' || (kind.kind === 'interval' && kind.power !== undefined)
}

export const toneOfKey = (found: FoundChord, key: Midi): Tone | undefined =>
  found.chord.tones.find((tone) => tone.pitchClass === pitchClass(key))

export function readingMarks(found: FoundChord, keys: readonly Midi[]): Map<Midi, KeyMark> {
  const marks = new Map<Midi, KeyMark>()
  const { bass, chord } = found
  if (bass)
    marks.set(midi(Math.min(...keys)), nameMark({ role: roleAbove(chord.root, bass), note: bass }))
  for (const key of keys) {
    const tone = toneOfKey(found, key)
    if (tone) marks.set(key, nameMark(tone))
  }
  return marks
}

export const readingAt = (
  readings: readonly [FoundChord, ...FoundChord[]],
  at: number,
): FoundChord => readings[at] ?? readings[0]
