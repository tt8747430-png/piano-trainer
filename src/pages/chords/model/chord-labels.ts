import type { ChordLabels } from '@piano/ui/lib'
import type { KeyMark, KeyMarks } from '@piano/ui/music'
import {
  intervalBetween,
  qualifiedInterval,
  type ChordFingers,
  type Midi,
  type PlacedChord,
  type PlacedTone,
  type Quality,
} from '@piano/music'

interface Abbreviation {
  readonly letters: string
  readonly quality: Quality
  readonly beyond: number
}
const ABBREVIATIONS: readonly Abbreviation[] = [
  { letters: 'P', quality: 'perfect', beyond: 0 },
  { letters: 'm', quality: 'minor', beyond: 0 },
  { letters: 'M', quality: 'major', beyond: 0 },
  { letters: 'd', quality: 'diminished', beyond: 0 },
  { letters: 'A', quality: 'augmented', beyond: 0 },
  { letters: 'dd', quality: 'diminished', beyond: -1 },
  { letters: 'AA', quality: 'augmented', beyond: 1 },
]
const OCTAVES = [0, 1, 2, 3] as const

function intervalUp(from: PlacedTone, to: PlacedTone): string {
  const { steps } = intervalBetween(from.tone.note, to.tone.note)
  const semitones = to.midi - from.midi
  const [name = ''] = OCTAVES.flatMap((octave) => {
    const degree = steps + 1 + 7 * octave
    return ABBREVIATIONS.filter(
      ({ quality, beyond }) => qualifiedInterval(degree, quality)?.semitones === semitones - beyond,
    ).map(({ letters }) => `${letters}${degree}`)
  })
  return name
}

function printedOn(
  key: PlacedTone,
  below: PlacedTone | undefined,
  labels: ChordLabels,
): Pick<KeyMark, 'text' | 'note'> {
  const { tone } = key
  switch (labels) {
    case 'names':
      return { note: tone.note }
    case 'degrees':
      return { text: tone.degree === '1' ? 'R' : tone.degree }
    case 'intervals':
      return below ? { text: intervalUp(below, key) } : { note: tone.note }
    case 'fingers':
    case 'none':
      return {}
  }
}

export function chordMarks(
  placed: PlacedChord,
  fingers: ChordFingers,
  labels: ChordLabels,
): KeyMarks {
  const marks = new Map<Midi, KeyMark>()
  for (const hand of ['lh', 'rh'] as const) {
    placed[hand].forEach((key, at) => {
      const below = placed[hand][at - 1]
      const number = fingers[hand][at]
      marks.set(key.midi, {
        tone: key.tone.role,
        ...printedOn(key, below, labels),
        ...(number ? { finger: { hand, number, printed: labels === 'fingers' } } : {}),
      })
    })
  }
  return marks
}
