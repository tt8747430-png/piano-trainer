import type { PlacedNote } from '@piano/music/arrangement'
import { type BeamMark, type NoteMarks } from '@piano/music'
import {
  beamPlan,
  notate,
  singleStaff,
  type BeamGrouping,
  type ScoreEvent,
} from '@piano/music/notation'
import type { Draft } from '@/entities/piece'
import { draftMusic } from './draft-music'

type Beams = readonly (readonly number[])[]

const withoutBeam = ({ beam: _beam, ...marks }: NoteMarks): NoteMarks => marks

const unmarked = (event: ScoreEvent): ScoreEvent =>
  event.kind === 'notes' && event.marks?.beam
    ? { ...event, marks: withoutBeam(event.marks) }
    : event

const same = (a: Beams, b: Beams) =>
  a.length === b.length && a.every((beam, at) => beam.join() === b[at]?.join())

const placeOf = (staff: string, voice: number | undefined, tick: number) =>
  `${staff} ${voice ?? 1} ${tick}`

function neededBeams(draft: Draft, grouping: BeamGrouping): ReadonlyMap<string, BeamMark> {
  const score = notate(draftMusic(draft))
  const needed = new Map<string, BeamMark>()
  for (const measure of score.measures)
    for (const [staff, voices] of Object.entries(measure.staves))
      for (const { events, voice } of voices ?? []) {
        if (!events.some((event) => event.kind === 'notes' && event.marks?.beam)) continue
        const beams = (each: readonly ScoreEvent[], by: BeamGrouping): Beams =>
          beamPlan(each, measure, score.meter, by).beams
        const written = beams(events, 'timeSignature')
        const plain = events.map(unmarked)
        if (same(beams(plain, grouping), written)) continue
        const kept = events.reduce<readonly ScoreEvent[]>((left, event, at) => {
          const fewer = left.with(at, unmarked(event))
          return same(beams(fewer, grouping), written) ? fewer : left
        }, events)
        for (const event of kept)
          if (event.kind === 'notes' && event.marks?.beam)
            needed.set(placeOf(staff, voice, event.tick), event.marks.beam)
      }
  return needed
}

export function keepNeededBeams(draft: Draft): Draft {
  const notes = [...draft.hands.rh, ...draft.hands.lh, ...draft.staves.flatMap((s) => s.notes)]
  if (!notes.some((n) => n.marks?.beam)) return draft
  const usual = neededBeams(draft, 'timeSignature')
  const byBeat = usual.size > 0 ? neededBeams(draft, 'beat') : usual
  const grouped = byBeat.size * 2 < usual.size
  const needed = grouped ? byBeat : usual
  const kept = (staff: string, on: readonly PlacedNote[]): readonly PlacedNote[] =>
    on.map((n) => {
      if (!n.marks?.beam || needed.has(placeOf(staff, n.voice, n.startTick))) return n
      const { marks, ...rest } = n
      const left = withoutBeam(marks)
      return Object.keys(left).length > 0 ? { ...rest, marks: left } : rest
    })
  return {
    ...draft,
    ...(grouped ? { notation: { ...draft.notation, beams: 'beat' } } : {}),
    hands: { rh: kept('treble', draft.hands.rh), lh: kept('bass', draft.hands.lh) },
    staves: draft.staves.map((staff, at) => ({
      ...staff,
      notes: kept(singleStaff(at), staff.notes),
    })),
  }
}
