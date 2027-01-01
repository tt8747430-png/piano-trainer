import type { PlacedNote } from '@piano/music/arrangement'
import { sameNote, spellPassage, voiceOf, type PassageNote } from '@piano/music'
import { singleStaff } from '@piano/music/notation'
import { barsOf, forcesOf, HAND_IDS, type NoteLayer } from '@/entities/piece'
import { selectedStaves } from './chord-note'
import { spellSpan } from './chosen'
import { commit } from './history'
import { withNoteMark } from './note-marks'
import { isAt, notesOf, withNotes } from './notes'
import type { EditorState } from './state'

interface Head {
  readonly passage: PassageNote
  readonly of: PlacedNote
  readonly grace?: number
}

const hasOwnSign = ({ marks }: PlacedNote): boolean =>
  marks?.quarter !== undefined || marks?.microtone !== undefined || marks?.natural === true

function headsIn(
  { draft }: EditorState,
  isChosen: (n: PlacedNote, layer: NoteLayer) => boolean,
): Head[] {
  const forces = forcesOf(draft)
  const bars = barsOf(draft)
  const heldInto = bars.map((_, place) =>
    bars
      .slice(0, place)
      .findLast(({ bar }) => bar.chords.length > 0)
      ?.bar.chords.at(-1),
  )
  const layers: readonly NoteLayer[] = [
    ...HAND_IDS,
    ...draft.staves.map((_, place) => singleStaff(place)),
  ]
  const chosen = layers.flatMap((layer) => notesOf(draft, layer).filter((n) => isChosen(n, layer)))
  const placeOf = (n: PlacedNote) => bars.findLastIndex((bar) => bar.start <= n.startTick)
  const first = Math.min(...chosen.map(placeOf)) - 1
  const last = Math.max(...chosen.map(placeOf)) + 1
  return layers.flatMap((layer) =>
    notesOf(draft, layer).flatMap((n): Head[] => {
      const place = placeOf(n)
      const bar = bars[place]
      if (!bar || place < first || place > last) return []
      const common = {
        bar: place,
        line: `${layer} ${voiceOf(n)}`,
        key: forces[place]?.key ?? draft.key,
        chord: (
          bar.bar.chords.findLast(({ at }) => at <= n.startTick - bar.start) ?? heldInto[place]
        )?.chord,
      }
      const kept = !isChosen(n, layer)
      const grace = n.marks?.grace ?? []
      return [
        ...grace.map(({ midi, spelled }, index): Head => {
          const at = n.startTick - (grace.length - index) / (grace.length + 1)
          return {
            passage: { ...common, midi, spelled, at, until: at, fixed: kept },
            of: n,
            grace: index,
          }
        }),
        {
          passage: {
            ...common,
            midi: n.midi,
            spelled: n.spelled,
            at: n.startTick,
            until: n.startTick + n.durationTicks,
            fixed: kept || hasOwnSign(n),
            tied: n.marks?.tieIn === true,
          },
          of: n,
        },
      ]
    }),
  )
}

export function accidentalsSimplified(state: EditorState): EditorState {
  if (state.layer === 'chords') return state
  const { draft, selection } = state
  const staves = selectedStaves(draft, state.layer, selection)
  const taken = new Map(staves.map((layer) => [layer, isAt(spellSpan({ ...state, layer }))]))
  const heads = headsIn(state, (n, layer) => taken.get(layer)?.(n) === true)
  const spelled = spellPassage(heads.map((head) => head.passage))
  const changed = new Map<PlacedNote, PlacedNote>()
  heads.forEach(({ passage, of, grace }, index) => {
    const next = spelled[index]
    if (!next || sameNote(next, passage.spelled)) return
    const now = changed.get(of) ?? of
    changed.set(
      of,
      grace === undefined
        ? { ...now, spelled: next }
        : withNoteMark(
            now,
            'grace',
            (now.marks?.grace ?? []).map((g, i) => (i === grace ? { ...g, spelled: next } : g)),
          ),
    )
  })
  const respelt = staves.reduce(
    (each, layer) =>
      withNotes(
        each,
        layer,
        notesOf(each, layer).map((n) => changed.get(n) ?? n),
      ),
    draft,
  )
  return commit(state, respelt, { struck: null, selection })
}
