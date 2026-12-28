import type { ChordLabels } from '@piano/ui/lib'
import type { KeyMark, KeyMarks } from '@piano/ui/music'
import {
  INTERVALS,
  type ChordFingers,
  type Midi,
  type PlacedChord,
  type PlacedTone,
} from '@piano/music'

const LETTERS = 'CDEFGAB'

function intervalUp(from: PlacedTone, to: PlacedTone): string {
  const steps =
    (((LETTERS.indexOf(to.tone.note.letter) - LETTERS.indexOf(from.tone.note.letter)) % 7) + 7) % 7
  const semitones = to.midi - from.midi
  const named = Object.entries(INTERVALS).find(
    ([name, interval]) =>
      name !== 'r' && interval.steps === steps && interval.semitones === semitones,
  )
  return named?.[0] ?? ''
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
