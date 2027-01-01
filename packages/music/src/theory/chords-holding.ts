import { spellChord } from './chord'
import type { ChordQuality } from './chord-quality'
import { diatonicChords } from './harmony/diatonic'
import type { Key } from './key'
import type { SpelledNote } from './note'
import { midi, pitchClass, PITCH_CLASSES, type Midi, type PitchClass } from './pitch'
import { pitchClassOf } from './note'
import { spellInKey } from './scale'
import { lowestFirst } from './voicing-kind'

export interface ChordHolding {
  readonly root: SpelledNote
  readonly quality: ChordQuality
  readonly keys: readonly Midi[]
}

interface ChordsHolding {
  readonly inKey: readonly ChordHolding[]
  readonly others: readonly ChordHolding[]
}

const COMPLETED_FROM = 2

const OFFERED: readonly ChordQuality[] = [
  'maj',
  'min',
  'dim',
  'aug',
  'sus2',
  'sus4',
  'd7',
  'maj7',
  'm7',
  'hd',
  'o7',
  'mM7',
  'sus7',
]

const nextAbove = (key: Midi, pc: PitchClass): Midi =>
  midi(key + ((pc - pitchClass(key) + 12) % 12))

export function chordsHolding(keys: readonly Midi[], key: Key): ChordsHolding {
  const held = new Set(keys.map((each) => pitchClass(each)))
  const [lowest] = lowestFirst(keys)
  if (lowest === undefined || held.size < COMPLETED_FROM) return { inKey: [], others: [] }
  const completed = (root: SpelledNote, quality: ChordQuality): ChordHolding[] => {
    const tones = new Set(spellChord(root, quality).map((tone) => tone.pitchClass))
    const missing = [...tones].filter((pc) => !held.has(pc))
    if (missing.length === 0 || tones.size - missing.length < held.size) return []
    return [
      {
        root,
        quality,
        keys: lowestFirst([...keys, ...missing.map((pc) => nextAbove(lowest, pc))]),
      },
    ]
  }
  const named = (root: SpelledNote, quality: ChordQuality) => `${pitchClassOf(root)}:${quality}`
  const diatonic = (['triads', 'sevenths'] as const).flatMap((size) => diatonicChords(key, size))
  const belongs = new Set(diatonic.map(({ root, quality }) => named(root, quality)))
  return {
    inKey: diatonic.flatMap(({ root, quality }) => completed(root, quality)),
    others: OFFERED.flatMap((quality) =>
      PITCH_CLASSES.flatMap((pc) => {
        const root = spellInKey(pc, key)
        return belongs.has(named(root, quality)) ? [] : completed(root, quality)
      }),
    ),
  }
}
