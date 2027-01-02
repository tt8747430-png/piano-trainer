import {
  barAt,
  barsOf,
  forcesOf,
  keyText,
  TEMPO_TEXT_MAX,
  tempoUpTo,
  withEveryStaff,
  type Draft,
  type DraftSection,
  keptTempo,
} from '@/entities/piece'
import { keyMoved, notesMoved, type KeyMove } from '@piano/music/arrangement'
import {
  transposeChord,
  beatUnit,
  onThePiano,
  sameKey,
  tempoOfMark,
  TICKS_PER_BEAT,
  transposedKey,
  type Key,
  type SpelledNote,
  type TempoUnit,
} from '@piano/music'
import { doublesJoined } from './notes'

function transposedTo(draft: Draft, key: Key): Draft {
  const from = draft.key
  if (keyText(from) === keyText(key)) return draft
  if (key.open || from.open) return { ...draft, key }
  const opening: KeyMove = { from: from.tonic, to: key.tonic }
  const moves = forcesOf(draft).map((force) =>
    sameKey(force.key, from) ? opening : keyMoved(force.key, opening).move,
  )
  const moveIn = (index: number): KeyMove => moves[index] ?? opening
  const moveOf = new Map(barsOf(draft).map(({ bar, index }) => [bar, moveIn(index)]))
  return withEveryStaff(
    {
      ...draft,
      key,
      sections: draft.sections.map((section) => ({
        ...section,
        systems: section.systems.map((system) =>
          system.map((bar) => {
            const move = moveOf.get(bar) ?? opening
            return {
              ...bar,
              ...(bar.keyChange ? { keyChange: keyMoved(bar.keyChange, opening).key } : {}),
              chords: bar.chords.map((placed) => ({
                ...placed,
                chord: transposeChord(placed.chord, move.from, move.to),
              })),
            }
          }),
        ),
      })),
    },
    (notes) =>
      doublesJoined(
        notesMoved(notes, (tick) => moveIn(barAt(draft, tick).index)).map((n) => ({
          ...n,
          midi: onThePiano(n.midi),
        })),
      ),
  )
}

export interface TransposeApplies {
  readonly key: boolean
  readonly chords: boolean
}

const keepingFrom = (
  to: readonly DraftSection[],
  from: readonly DraftSection[],
  applies: TransposeApplies,
): DraftSection[] =>
  to.map((section, s) => {
    const was = from[s]
    if (!was) return section
    return {
      mark: section.mark,
      systems: section.systems.map((system, l) =>
        system.map((bar, b) => {
          const before = was.systems[l]?.[b]
          const { keyChange: _moved, ...rest } = bar
          const kept =
            applies.key || !before
              ? bar
              : { ...rest, ...(before.keyChange ? { keyChange: before.keyChange } : {}) }
          return applies.chords ? kept : { ...kept, chords: before?.chords ?? bar.chords }
        }),
      ),
    }
  })

export function transpose(
  draft: Draft,
  semitones: number,
  applies: TransposeApplies,
  chosen?: SpelledNote,
): Draft {
  const moved = transposedTo(draft, transposedKey(draft.key, semitones, chosen))
  if (moved === draft) return draft
  if (applies.key && applies.chords) return moved
  return {
    ...moved,
    key: applies.key ? moved.key : draft.key,
    sections: keepingFrom(moved.sections, draft.sections, applies),
  }
}

export function withTempo(draft: Draft, tempo: number, tempoTo: number | undefined): Draft {
  const { tempoTo: _was, ...rest } = draft
  return { ...rest, tempo, ...(tempoTo === undefined ? {} : { tempoTo }) }
}

export function setTempoMark(
  draft: Draft,
  mark: number,
  unit: TempoUnit,
  text?: string | null,
  to?: number | null,
): Draft {
  const beats = Math.round(tempoOfMark(mark, unit, draft.meter) * TICKS_PER_BEAT) / TICKS_PER_BEAT
  const tempo = keptTempo(beats)
  const { tempoUnit: _was, tempoText: _said, ...rest } = draft
  const words = text === undefined ? draft.tempoText : (text?.trim().slice(0, TEMPO_TEXT_MAX) ?? '')
  const upTo = tempoUpTo(
    tempo,
    to === undefined ? draft.tempoTo : to === null ? null : tempoOfMark(to, unit, draft.meter),
  )
  const next: Draft = withTempo(
    {
      ...rest,
      ...(unit === beatUnit(draft.meter) ? {} : { tempoUnit: unit }),
      ...(words ? { tempoText: words } : {}),
    },
    tempo,
    upTo,
  )
  return next.tempo === draft.tempo &&
    next.tempoTo === draft.tempoTo &&
    next.tempoUnit === draft.tempoUnit &&
    next.tempoText === draft.tempoText
    ? draft
    : next
}
