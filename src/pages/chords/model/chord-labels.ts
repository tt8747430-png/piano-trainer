import type { ChordLabels } from '@piano/ui/lib'
import type { KeyMark, KeyMarks } from '@piano/ui/music'
import {
  INTERVALS,
  type ChordFingers,
  type Midi,
  type PlacedChord,
  type PlacedTone,
  type NoteSpeller,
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

export function chordMarks(
  placed: PlacedChord,
  fingers: ChordFingers,
  labels: ChordLabels,
  spell: NoteSpeller,
): KeyMarks {
  const marks = new Map<Midi, KeyMark>()
  for (const hand of ['lh', 'rh'] as const) {
    placed[hand].forEach((key, at) => {
      const below = placed[hand][at - 1]
      const number = fingers[hand][at]
      const finger = number ? { hand, number } : undefined
      const label =
        labels === 'names'
          ? spell(key.tone.note)
          : labels === 'degrees'
            ? key.tone.degree === '1'
              ? 'R'
              : key.tone.degree
            : labels === 'intervals'
              ? below
                ? intervalUp(below, key)
                : spell(key.tone.note)
              : labels === 'fingers'
                ? finger
                : undefined
      marks.set(key.midi, {
        tone: key.tone.role,
        ...(label ? { label } : {}),
        ...(finger ? { finger } : {}),
      })
    })
  }
  return marks
}
