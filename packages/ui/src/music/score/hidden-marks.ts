import { voiceOf } from '@piano/music'
import {
  barMarkId,
  eventId,
  graceId,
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
import { ledgersOf } from './verovio/svg-ledgers'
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
    events: notes
      ? [
          eventId(staff, event, layer),
          ...(event.marks?.grace ?? []).map((_, i) => graceId(staff, event.tick, layer, i)),
        ]
      : [],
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
          const ends = event.kind === 'notes' && event.ends ? [event.ends] : []
          const ending = [...ends, ...(event.within ?? [])].flatMap(
            ({ tick, marks, voice = layer }) =>
              [
                ...(marks.hidden ?? []),
                ...(answering
                  ? (marks.answers ?? []).filter((kind) => kind !== NOTES && kind !== LYRICS)
                  : []),
              ].map((kind) => markId(staff, tick, voice, kind)),
          )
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

const notesIn = (drawn: Element): Element[] =>
  drawn.classList.contains('note') ? [drawn] : [...drawn.querySelectorAll('g.note')]

function ledgerLines(blank: ReadonlySet<Element>): Element[] {
  const gone = new Set([...blank].flatMap(notesIn))
  const measures = new Set([...gone].map((note) => note.closest('g.measure')))
  const kept = new Set(
    [...measures].flatMap((measure) =>
      [...(measure?.querySelectorAll('g.note') ?? [])]
        .filter((note) => !gone.has(note))
        .flatMap(ledgersOf),
    ),
  )
  return [...gone].flatMap(ledgersOf).filter((dash) => !kept.has(dash))
}

const LOOKS = { shown: 'hidden-mark', blank: 'mark-not-printed' } as const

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
    ...ledgerLines(blank),
  ]
  const clear = () => {
    for (const name of Object.values(LOOKS))
      for (const element of svg.querySelectorAll(`.${name}`)) element.classList.remove(name)
  }
  clear()
  const name = shown ? LOOKS.shown : LOOKS.blank
  for (const element of marked) element.classList.add(name)
  return clear
}
