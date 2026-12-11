import type { Tick } from '@/shared/lib/music'
import { isUsualTuplet, ratioWindow, type Tuplet } from '@/shared/lib/notation'
import type { Draft, DraftNote, NoteLayer } from './draft'
import { notesOf, withNotes } from './notes'
import type { ChosenValue } from './values'

const windowOf = (n: DraftNote, draft: Draft) =>
  n.marks?.ratio ? ratioWindow(n.marks.ratio, draft.meter) : null

export function ratioAt(draft: Draft, layer: NoteLayer, at: Tick): Tuplet | null {
  for (const n of notesOf(draft, layer)) {
    const window = windowOf(n, draft)
    if (window && n.startTick <= at && at < n.startTick + window.ticks) return window.tuplet
  }
  return null
}

const sameTuplet = (a: Tuplet, b: Tuplet) => a.num === b.num && a.numbase === b.numbase

export function withRatio(
  draft: Draft,
  layer: NoteLayer,
  onsets: readonly Tick[],
  value: ChosenValue,
): Draft {
  const { tuplet } = value
  const taken = new Set(onsets)
  const kept = notesOf(draft, layer).map((n) => {
    if (!taken.has(n.startTick) || !n.marks?.ratio) return n
    const { ratio: _ratio, ...marks } = n.marks
    return Object.keys(marks).length > 0 ? { ...n, marks } : withoutMarks(n)
  })
  if (!tuplet || isUsualTuplet(tuplet, draft.meter)) return withNotes(draft, layer, kept)
  const ratio = { num: tuplet.num, numbase: tuplet.numbase, unit: value.value }
  const marked = [...taken]
    .sort((a, b) => a - b)
    .reduce<readonly DraftNote[]>((notes, at) => {
      const open = notes.some((n) => {
        const window = windowOf(n, draft)
        return (
          window !== null &&
          sameTuplet(window.tuplet, tuplet) &&
          n.startTick < at &&
          at < n.startTick + window.ticks
        )
      })
      return open
        ? notes
        : notes.map((n) => (n.startTick === at ? { ...n, marks: { ...n.marks, ratio } } : n))
    }, kept)
  return withNotes(draft, layer, marked)
}

function withoutMarks(n: DraftNote): DraftNote {
  const { marks: _marks, ...plain } = n
  return plain
}
