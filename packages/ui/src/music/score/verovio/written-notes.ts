import { layerNumber, noteId, type Score } from '@piano/music/notation'

export const writtenNotes = (score: Score) =>
  score.measures.flatMap((measure) =>
    score.staves.flatMap((staff) =>
      (measure.staves[staff] ?? []).flatMap((voice, v) =>
        voice.events.flatMap((event) =>
          event.kind === 'notes'
            ? event.notes.map((written, i) => ({
                id: noteId(staff, event.tick, layerNumber(voice, v), i),
                written,
                measure,
              }))
            : [],
        ),
      ),
    ),
  )
