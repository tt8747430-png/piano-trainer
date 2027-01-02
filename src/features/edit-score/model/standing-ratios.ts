import type { PlacedNote } from '@piano/music/arrangement'
import { voiceOf } from '@piano/music'
import { ratioWindow, singleStaff } from '@piano/music/notation'
import { type Draft, type DraftRest, type NoteLayer } from '@/entities/piece'
import { withNoteMark } from './note-marks'
import { notesOf, withNotes } from './notes'

type Owner = PlacedNote | DraftRest

const ownersOn = (draft: Draft, layer: NoteLayer): readonly Owner[] =>
  [...notesOf(draft, layer), ...draft.rests.filter((rest) => rest.layer === layer)].filter(
    (each) => each.marks?.ratio,
  )

const isWith = (owner: Owner) => (each: Owner) =>
  each.startTick === owner.startTick && voiceOf(each) === voiceOf(owner)

function inItsTuplet(draft: Draft, owner: Owner) {
  const window = owner.marks?.ratio ? ratioWindow(owner.marks.ratio, draft.meter) : null
  const end = owner.startTick + (window?.ticks ?? 0)
  return (n: PlacedNote) =>
    voiceOf(n) === voiceOf(owner) && n.startTick > owner.startTick && n.startTick < end
}

function withRatioStanding(before: Draft, after: Draft, layer: NoteLayer, owner: Owner): Draft {
  const ratio = owner.marks?.ratio
  const notes = notesOf(after, layer)
  const here = isWith(owner)
  if (!ratio || ownersOn(after, layer).some(here)) return after
  const was = notesOf(before, layer).filter(inItsTuplet(before, owner))
  const next = notes
    .filter(inItsTuplet(after, owner))
    .find((n) =>
      was.some((each) => each.startTick === n.startTick && each.durationTicks === n.durationTicks),
    )
  const held = notes.some(
    (n) =>
      voiceOf(n) === voiceOf(owner) &&
      n.startTick < owner.startTick &&
      owner.startTick < n.startTick + n.durationTicks,
  )
  if (!next || held) return after
  const struck = notes.find(here)
  if (struck) {
    const marked = withNoteMark(struck, 'ratio', ratio)
    return withNotes(
      after,
      layer,
      notes.map((n) => (n === struck ? marked : n)),
    )
  }
  const { startTick, voice } = owner
  const resting = after.rests.find((rest) => rest.layer === layer && here(rest))
  const rest: DraftRest = resting
    ? { ...resting, marks: { ...resting.marks, ratio } }
    : {
        layer,
        startTick,
        durationTicks: next.startTick - startTick,
        marks: { ratio },
        ...(voice ? { voice } : {}),
      }
  return { ...after, rests: [...after.rests.filter((each) => each !== resting), rest] }
}

function withoutEmptyTuplets(draft: Draft): Draft {
  const rests = draft.rests.flatMap((rest): DraftRest[] => {
    if (!rest.marks.ratio) return [rest]
    if (notesOf(draft, rest.layer).some(inItsTuplet(draft, rest))) return [rest]
    const { ratio: _ratio, ...marks } = rest.marks
    return Object.keys(marks).length > 0 ? [{ ...rest, marks }] : []
  })
  return rests.every((rest, i) => rest === draft.rests[i]) && rests.length === draft.rests.length
    ? draft
    : { ...draft, rests }
}

export function withStandingRatios(before: Draft, after: Draft): Draft {
  if (after === before || after.meter !== before.meter) return after
  const layers: readonly NoteLayer[] = [
    'rh',
    'lh',
    ...after.staves.map((_, place) => singleStaff(place)),
  ]
  const changed = layers.filter((layer) => notesOf(before, layer) !== notesOf(after, layer))
  if (changed.length === 0) return after
  return withoutEmptyTuplets(
    changed.reduce(
      (draft, layer) =>
        ownersOn(before, layer).reduce(
          (next, owner) => withRatioStanding(before, next, layer, owner),
          draft,
        ),
      after,
    ),
  )
}
