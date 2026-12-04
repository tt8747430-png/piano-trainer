import { LETTERS, ON_THE_NOTE, topLineStep, writtenShift, type StemSide } from '@/shared/lib/music'
import { spellNotes } from './chosen'
import { clefAt } from './clefs'
import { isHandLayer, type Draft, type DraftNote, type NoteLayer } from './draft'
import { isAt, notesOf, withNotes, type Where } from './notes'
import type { EditorState } from './state'
import { barAt } from './timeline'

const staffStep = (n: DraftNote): number => {
  const midi = n.midi + writtenShift(n.marks)
  const octave = Math.floor((midi - n.spelled.accidental) / 12) - 1
  return octave * 7 + LETTERS.indexOf(n.spelled.letter)
}

function drawnStem(draft: Draft, layer: NoteLayer, group: readonly DraftNote[]): StemSide {
  const first = group[0]
  if (!first) return 'up'
  if (first.voice === 2) return 'down'
  const bar = barAt(draft, first.startTick)
  const end = bar.start + bar.bar.ticks
  if (
    isHandLayer(layer) &&
    draft.hands[layer].some((n) => n.voice === 2 && n.startTick >= bar.start && n.startTick < end)
  )
    return 'up'
  const middle = topLineStep(clefAt(draft, bar.index, layer)) - 4
  const steps = group.map(staffStep)
  return Math.max(...steps) - middle >= middle - Math.min(...steps) ? 'down' : 'up'
}

const voiceOf = (n: DraftNote): string => `${n.startTick} ${n.voice ?? 1}`

export function flipStems(draft: Draft, layer: NoteLayer, where: Where): Draft {
  const notes = notesOf(draft, layer)
  const taken = notes.filter(isAt(where))
  if (taken.length === 0) return draft
  const flipped = new Map<string, StemSide | null>()
  for (const place of new Set(taken.map(voiceOf))) {
    const group = taken.filter((n) => voiceOf(n) === place)
    const set = group.find((n) => n.marks?.stem)?.marks?.stem
    flipped.set(place, set ? null : drawnStem(draft, layer, group) === 'up' ? 'down' : 'up')
  }
  return withNotes(
    draft,
    layer,
    notes.map((n) => {
      if (!taken.includes(n)) return n
      const stem = flipped.get(voiceOf(n))
      const { stem: _was, ...rest } = n.marks ?? {}
      const marks = stem ? { ...rest, stem } : rest
      const { marks: _old, ...plain } = n
      return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
    }),
  )
}

export function flippable(state: EditorState): boolean {
  const { mark } = state
  if (mark)
    return (
      mark.curve !== undefined &&
      (mark.kind === 'slur' ||
        /^tie\d+$/.test(mark.kind) ||
        ON_THE_NOTE.some((each) => each === mark.kind))
    )
  return spellNotes(state).length > 0
}
