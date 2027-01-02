import { singleStaff } from '@piano/music/notation'
import { fermataOf, type Fermata, type FermataHold, type NoteVoice, type Tick } from '@piano/music'
import { barAt, HAND_IDS, type Draft, type NoteLayer } from '@/entities/piece'
import { markNotes } from './marks'
import { notesOf } from './notes'
import { printedRestAt } from './printed-rest'
import { holdFermatas } from './stems'

const scoreLayers = (draft: Draft): NoteLayer[] => [
  ...draft.staves.map((_, place) => singleStaff(place)),
  ...(draft.leadSheet ? [] : HAND_IDS),
]

const VOICES = [1, 2] as const satisfies readonly NoteVoice[]

interface Place {
  readonly layer: NoteLayer
  readonly tick: Tick
  readonly voice: NoteVoice
}

function placesAt(draft: Draft, layer: NoteLayer, { layer: own, tick }: Place): Place[] {
  const sounding = notesOf(draft, layer).filter(
    (n) => n.startTick <= tick && tick < n.startTick + n.durationTicks,
  )
  const starts = VOICES.flatMap((voice) => {
    const starting = sounding.filter((n) => (n.voice ?? 1) === voice).map((n) => n.startTick)
    return starting.length > 0 ? [{ layer, tick: Math.max(...starting), voice }] : []
  })
  if (starts.length > 0 || layer === own) return starts
  const { start } = barAt(draft, tick)
  return [{ layer, tick: Math.max(start, printedRestAt(draft, layer, tick)), voice: 1 }]
}

interface Held {
  readonly fermata: Fermata | null
  readonly hold: FermataHold | null
}

interface HeldEvent extends Place, Held {
  readonly end: Tick
}

const NOT_HELD: Held = { fermata: null, hold: null }

const heldEvents = (draft: Draft): HeldEvent[] =>
  scoreLayers(draft).flatMap((layer) =>
    [...notesOf(draft, layer), ...draft.rests.filter((rest) => rest.layer === layer)].flatMap(
      ({ startTick, durationTicks, marks, voice: other }) => {
        const voice: NoteVoice = other ?? 1
        const fermata = fermataOf(marks?.articulations)
        const hold = marks?.fermataHold ?? null
        const end = startTick + durationTicks
        return fermata ? [{ layer, tick: startTick, end, voice, fermata, hold }] : []
      },
    ),
  )

const sameBeat = (a: Place, b: Place): boolean => a.layer === b.layer && a.tick === b.tick

const together = (a: HeldEvent, b: HeldEvent): boolean =>
  !sameBeat(a, b) && a.tick < b.end && b.tick < a.end

function heldAs(draft: Draft, { layer, tick, voice }: Place, { fermata, hold }: Held): Draft {
  const was = heldEvents(draft).find((each) => sameBeat(each, { layer, tick, voice }))?.fermata
  const articulation = fermata ?? was
  if (!articulation) return draft
  const mark = { kind: 'articulation', articulation } as const
  const marked = markNotes(draft, layer, tick, mark, fermata !== null, voice)
  return fermata === null ? marked : holdFermatas(marked, layer, tick, hold)
}

export function withFermatasEverywhere(before: Draft, after: Draft): Draft {
  if (before === after) return after
  const [were, are] = [heldEvents(before), heldEvents(after)]
  const now = (event: HeldEvent) => are.find((each) => sameBeat(each, event))
  const changed = were.flatMap((event) => {
    const next = now(event) ?? NOT_HELD
    if (next.fermata === event.fermata && next.hold === event.hold) return []
    return were
      .filter((each) => together(each, event))
      .filter(
        (each) =>
          next.fermata || !are.some((kept) => together(kept, each) && !together(kept, event)),
      )
      .map((place) => ({ place, held: next }))
  })
  const added = are
    .filter((event) => !were.some((each) => sameBeat(each, event)))
    .flatMap((event) =>
      scoreLayers(after)
        .flatMap((layer) => placesAt(after, layer, event))
        .map((place) => ({ place, held: event })),
    )
  return [...changed, ...added].reduce(
    (draft, { place, held }) => heldAs(draft, place, held),
    after,
  )
}
