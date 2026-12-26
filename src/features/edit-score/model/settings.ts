import {
  keyText,
  PIECE_TEMPO,
  tempoUpTo,
  withEveryStaff,
  type Draft,
  type DraftNote,
  type DraftSection,
} from '@/entities/piece'
import { transposeChord, transposeNotes } from '@/shared/lib/arrangement'
import {
  beatUnit,
  midi,
  tempoOfMark,
  TICKS_PER_BEAT,
  PIANO,
  transposedKey,
  transposeNote,
  writtenKey,
  type Key,
  type SpelledNote,
  type TempoUnit,
} from '@/shared/lib/music'

function moved(notes: readonly DraftNote[], from: Key, to: Key): DraftNote[] {
  return transposeNotes(notes, from.tonic, to.tonic).map((n) => {
    const kept = n.midi < PIANO.from ? n.midi + 12 : n.midi > PIANO.to ? n.midi - 12 : n.midi
    return kept === n.midi ? n : { ...n, midi: midi(kept) }
  })
}

export function setKey(draft: Draft, key: Key): Draft {
  const from = draft.key
  if (keyText(from) === keyText(key)) return draft
  if (key.open || from.open) return { ...draft, key }
  const barKey = (own: Key): Key =>
    own.open ? own : writtenKey({ ...own, tonic: transposeNote(own.tonic, from.tonic, key.tonic) })
  return withEveryStaff(
    {
      ...draft,
      key,
      sections: draft.sections.map((section) => ({
        ...section,
        systems: section.systems.map((system) =>
          system.map((bar) => ({
            ...bar,
            ...(bar.keyChange ? { keyChange: barKey(bar.keyChange) } : {}),
            chords: bar.chords.map((placed) => ({
              ...placed,
              chord: transposeChord(placed.chord, from.tonic, key.tonic),
            })),
          })),
        ),
      })),
    },
    (notes) => moved(notes, from, key),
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
  const moved = setKey(draft, transposedKey(draft.key, semitones, chosen))
  if (moved === draft) return draft
  if (applies.key && applies.chords) return moved
  return {
    ...moved,
    key: applies.key ? moved.key : draft.key,
    sections: keepingFrom(moved.sections, draft.sections, applies),
  }
}

export const keptTempo = (tempo: number): number =>
  Math.min(PIECE_TEMPO.max, Math.max(PIECE_TEMPO.min, tempo))

export function withTempo(draft: Draft, tempo: number, tempoTo: number | undefined): Draft {
  const { tempoTo: _was, ...rest } = draft
  return { ...rest, tempo, ...(tempoTo === undefined ? {} : { tempoTo }) }
}

export function setTempo(draft: Draft, tempo: number): Draft {
  const kept = keptTempo(Math.round(tempo))
  return kept === draft.tempo ? draft : withTempo(draft, kept, tempoUpTo(kept, draft.tempoTo))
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
  const words = text === undefined ? draft.tempoText : (text?.trim().slice(0, 40) ?? '')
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
