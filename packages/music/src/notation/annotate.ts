import type { Dynamic, NoteMarks } from '@piano/music'
import {
  isStaffId,
  type Measure,
  type NotesEvent,
  type Score,
  type ScoreEvent,
  type StaffId,
} from './types'

export type ScoreAnnotation = {
  readonly at: number
  readonly staff: StaffId
} & (
  | { readonly kind: 'text'; readonly value: string }
  | { readonly kind: 'fingering'; readonly value: 1 | 2 | 3 | 4 | 5 }
  | { readonly kind: 'dynamic'; readonly value: Dynamic }
  | { readonly kind: 'breath' | 'pause' | 'circle' }
)

function marked(event: NotesEvent, mark: ScoreAnnotation): NotesEvent {
  const marks: NoteMarks = event.marks ?? {}
  switch (mark.kind) {
    case 'text':
      return {
        ...event,
        marks: { ...marks, text: marks.text ? `${marks.text}, ${mark.value}` : mark.value },
      }
    case 'dynamic':
      return { ...event, marks: { ...marks, dynamic: mark.value } }
    case 'breath':
    case 'pause': {
      const artic = mark.kind === 'breath' ? 'breath' : 'fermata'
      const kept = (marks.articulations ?? []).filter((each) => each !== artic)
      return { ...event, marks: { ...marks, articulations: [...kept, artic] } }
    }
    case 'fingering': {
      const top = Math.max(...event.notes.map((each) => each.midi))
      const finger = mark.value
      return {
        ...event,
        notes: event.notes.map((each) => {
          if (each.midi !== top) return each
          const { fingerMarks: _marks, fingerLater: _later, ...note } = each
          return { ...note, finger, fingerMarked: true }
        }),
      }
    }
    case 'circle':
      return event
  }
}

const startsAt = (event: ScoreEvent, tick: number): boolean =>
  event.kind === 'notes' && event.tick === tick

export function annotate(score: Score, marks: readonly ScoreAnnotation[]): Score {
  if (marks.length === 0) return score
  const measures = score.measures.map((measure): Measure => {
    const end = measure.startTick + measure.ticks
    const here = marks.filter((mark) => mark.at >= measure.startTick && mark.at < end)
    if (here.length === 0) return measure
    const staves = { ...measure.staves }
    for (const staff of Object.keys(staves)) {
      if (!isStaffId(staff)) continue
      const voices = staves[staff]
      const own = here.filter((mark) => mark.staff === staff)
      if (!voices || own.length === 0) continue
      const voiceOf = (mark: ScoreAnnotation) =>
        voices.findIndex((voice) => voice.events.some((event) => startsAt(event, mark.at)))
      staves[staff] = voices.map((voice, index) => ({
        ...voice,
        events: voice.events.map((event): ScoreEvent =>
          event.kind === 'notes'
            ? own
                .filter((mark) => startsAt(event, mark.at) && voiceOf(mark) === index)
                .reduce((done, mark) => marked(done, mark), event)
            : event,
        ),
      }))
    }
    return { ...measure, staves }
  })
  return { ...score, measures }
}
