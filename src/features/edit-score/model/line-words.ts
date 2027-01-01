import type { PlacedNote } from '@piano/music/arrangement'
import type { LineWordsPlace, Tick } from '@piano/music'
import type { Draft, NoteLayer } from '@/entities/piece'
import { lineSpan } from './lines'
import { spanRun } from './mark-edits'
import { notesOf, withNotes } from './notes'
import { remarked } from './note-marks'
import type { EditorState } from './state'

interface WordedLine {
  readonly layer: NoteLayer
  readonly tick: Tick
  readonly words?: string
  readonly at?: LineWordsPlace
}

const drawsLine = (n: PlacedNote) =>
  n.marks?.bracket !== undefined && n.marks.bracket !== 'trill-line'

function startOfLine(notes: readonly PlacedNote[], tick: Tick): Tick | null {
  if (!notes.some((n) => n.startTick === tick && drawsLine(n))) return null
  const before = [...new Set(notes.map((n) => n.startTick))]
    .filter((at) => at < tick)
    .sort((a, b) => b - a)
  let start = tick
  for (const at of before) {
    if (!spanRun(notes, at, 'bracket').has(start)) break
    if (!notes.some((n) => n.startTick === at && drawsLine(n))) break
    start = at
  }
  return start
}

export function chosenLine(state: EditorState): WordedLine | null {
  const { draft, mark } = state
  if (mark && mark.kind !== 'bracket') return null
  const layer = mark?.layer ?? state.layer
  if (layer === 'chords') return null
  const notes = notesOf(draft, layer)
  const { from, to } = mark ? { from: mark.tick, to: mark.tick + 1 } : lineSpan(state)
  const first =
    state.selection || mark
      ? notes.find((n) => n.startTick >= from && n.startTick < to && drawsLine(n))?.startTick
      : state.caret
  const tick = first === undefined ? null : startOfLine(notes, first)
  if (tick === null) return null
  const marks = notes.find((n) => n.startTick === tick && drawsLine(n))?.marks
  return {
    layer,
    tick,
    ...(marks?.lineWords ? { words: marks.lineWords } : {}),
    ...(marks?.lineWordsAt ? { at: marks.lineWordsAt } : {}),
  }
}

export function lineWorded(
  draft: Draft,
  { layer, tick }: Pick<WordedLine, 'layer' | 'tick'>,
  words: string,
  at?: LineWordsPlace,
): Draft {
  return withNotes(
    draft,
    layer,
    notesOf(draft, layer).map((n) =>
      n.startTick === tick && drawsLine(n)
        ? remarked(n, (marks) => {
            delete marks.lineWords
            delete marks.lineWordsAt
            if (words === '') return
            marks.lineWords = words
            if (at) marks.lineWordsAt = at
          })
        : n,
    ),
  )
}
