import {
  layerNumber,
  noteId,
  type Measure,
  type Score,
  type StaffId,
  type WrittenNote,
} from '@piano/music/notation'

interface PlacedNote {
  readonly id: string
  readonly written: WrittenNote
  readonly measure: Measure
  readonly staff: StaffId
}

const placed = new WeakMap<Score, readonly PlacedNote[]>()

const placedIn = (score: Score): readonly PlacedNote[] =>
  score.measures.flatMap((measure) =>
    score.staves.flatMap((staff) =>
      (measure.staves[staff] ?? []).flatMap((voice, v) =>
        voice.events.flatMap((event) =>
          event.kind === 'notes'
            ? event.notes.map((written, i) => ({
                id: noteId(staff, event.tick, layerNumber(voice, v), i),
                written,
                measure,
                staff,
              }))
            : [],
        ),
      ),
    ),
  )

export function writtenNotes(score: Score): readonly PlacedNote[] {
  const notes = placed.get(score) ?? placedIn(score)
  placed.set(score, notes)
  return notes
}
