import { voiceOf } from '@piano/music'
import {
  barMarkId,
  eventId,
  harmId,
  layerNumber,
  markId,
  markIdsAt,
  resolutionId,
  verseId,
  type NotesEvent,
  type Score,
  type StaffId,
} from '@piano/music/notation'
import { piecesById } from './verovio/svg-line-pieces'

const NOTES = 'notes'
const LYRICS = 'lyrics'

interface Unprinted {
  readonly ids: readonly string[]
  readonly events: readonly string[]
}

function answerIds(staff: StaffId, event: NotesEvent, layer: number): Unprinted {
  const answers = event.marks?.answers ?? []
  const marks = answers
    .filter((kind) => kind !== NOTES && kind !== LYRICS)
    .map((kind) => markId(staff, event.tick, layer, kind))
  const notes = answers.includes(NOTES)
  const held = notes
    ? event.notes.flatMap((written, i) => [
        markId(staff, event.tick, layer, `tie${written.midi}`),
        markId(staff, event.tick, layer, `finger${i}`),
      ])
    : []
  const articulated = notes
    ? (event.marks?.articulations ?? []).map((kind) => markId(staff, event.tick, layer, kind))
    : []
  const sung = answers.includes(LYRICS)
    ? (event.lyrics ?? []).flatMap((syllable, verse) =>
        syllable ? [verseId(staff, event.tick, layer, verse)] : [],
      )
    : []
  return {
    ids: [...marks, ...held, ...articulated, ...sung],
    events: notes ? [eventId(staff, event, layer)] : [],
  }
}

function unprintedIds(score: Score, answersHidden: boolean): Unprinted {
  const answering = answersHidden || score.answersHidden === true
  const found = score.measures.flatMap((measure) =>
    score.staves.flatMap((staff) =>
      (measure.staves[staff] ?? []).flatMap((voice, v) =>
        voice.events.flatMap((event): Unprinted[] => {
          const layer = layerNumber(voice, v)
          const hidden = (event.marks?.hidden ?? []).map((kind) =>
            markId(staff, event.tick, layer, kind),
          )
          const ends = event.kind === 'notes' ? event.ends : undefined
          const ending = ends
            ? [
                ...(ends.marks.hidden ?? []),
                ...(answering
                  ? (ends.marks.answers ?? []).filter((kind) => kind !== NOTES && kind !== LYRICS)
                  : []),
              ].map((kind) => markId(staff, ends.tick, layer, kind))
            : []
          return [
            { ids: [...hidden, ...ending], events: [] },
            ...(answering && event.kind === 'notes' ? [answerIds(staff, event, layer)] : []),
          ]
        }),
      ),
    ),
  )
  const spanned = (score.spans ?? []).flatMap((span) =>
    span.hidden || (answering && span.answer)
      ? markIdsAt(span.staff, span.from, span.kind, { to: span.to })
      : [],
  )
  const opens = score.measures[0]?.startTick ?? 0
  const resolving = (score.suspensions ?? []).flatMap(
    ({ staff, from, to, voice, hidden, answer }) =>
      hidden || (answering && answer)
        ? [resolutionId({ staff, from, to, voice: voiceOf({ voice }) }, from < opens)]
        : [],
  )
  const chords = answering
    ? score.measures.flatMap((measure) =>
        measure.chords.flatMap((chord) => (chord.look === 'answer' ? [harmId(chord.tick)] : [])),
      )
    : []
  const tempos = score.measures.flatMap((measure, index) =>
    (measure.tempoChanges ?? []).flatMap(({ hidden }, nth) =>
      hidden ? [barMarkId(index, 'tempo', nth)] : [],
    ),
  )
  return {
    ids: [...found.flatMap((each) => each.ids), ...spanned, ...resolving, ...chords, ...tempos],
    events: found.flatMap((each) => each.events),
  }
}

const isDrawnEvent = (element: Element): boolean =>
  element.classList.contains('note') || element.classList.contains('chord')

function drawnParts(element: Element): Element[] {
  return [...element.children].flatMap((child) =>
    child.classList.contains('verse')
      ? []
      : child.classList.contains('note')
        ? drawnParts(child)
        : [child],
  )
}

function beamParts(svg: Element, blank: ReadonlySet<Element>): Element[] {
  return [...svg.querySelectorAll('g.beam')].flatMap((beam) => {
    const drawn = [...beam.children].filter(isDrawnEvent)
    return drawn.length > 0 && drawn.every((each) => blank.has(each))
      ? [...beam.children].filter((child) => !isDrawnEvent(child) && child.tagName !== 'g')
      : []
  })
}

interface Unprinting {
  readonly shown: boolean
  readonly answers: boolean
}

export function markHidden(svg: Element, score: Score, { shown, answers }: Unprinting): () => void {
  const { ids, events } = unprintedIds(score, answers)
  const pieces = piecesById(svg)
  const blank = new Set(events.flatMap((id) => pieces.get(id) ?? []))
  const marked = [
    ...ids.flatMap((id) => pieces.get(id) ?? []),
    ...[...blank].flatMap(drawnParts),
    ...beamParts(svg, blank),
  ]
  const name = shown ? 'hidden-mark' : 'mark-not-printed'
  for (const element of marked) element.classList.add(name)
  return () => {
    for (const element of marked) element.classList.remove(name)
  }
}
