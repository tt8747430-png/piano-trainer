import type { PlacedNote } from '@piano/music/arrangement'
import type { NoteMarks, Tick } from '@piano/music'
import { noteRows } from './chord-note'
import { type Draft, type NoteLayer } from '@/entities/piece'
import { notesOf, withNotes } from './notes'

interface DynamicParts {
  readonly dynamic?: NoteMarks['dynamic']
  readonly dynamicQualifier?: NoteMarks['dynamicQualifier']
  readonly dynamicWords?: NoteMarks['dynamicWords']
  readonly dynamicWordsFirst?: NoteMarks['dynamicWordsFirst']
  readonly dynamicEditorial?: NoteMarks['dynamicEditorial']
}

const dynamicOf = (marks: NoteMarks | undefined): DynamicParts => ({
  ...(marks?.dynamic !== undefined && { dynamic: marks.dynamic }),
  ...(marks?.dynamicQualifier !== undefined && { dynamicQualifier: marks.dynamicQualifier }),
  ...(marks?.dynamicWords !== undefined && { dynamicWords: marks.dynamicWords }),
  ...(marks?.dynamicWordsFirst && { dynamicWordsFirst: marks.dynamicWordsFirst }),
  ...(marks?.dynamicEditorial && { dynamicEditorial: marks.dynamicEditorial }),
})

const sameDynamic = (a: DynamicParts, b: DynamicParts): boolean =>
  a.dynamic === b.dynamic &&
  a.dynamicQualifier === b.dynamicQualifier &&
  a.dynamicWords === b.dynamicWords &&
  a.dynamicWordsFirst === b.dynamicWordsFirst &&
  a.dynamicEditorial === b.dynamicEditorial

function linkedDynamics(notes: readonly PlacedNote[]): Map<Tick, DynamicParts> {
  const at = new Map<Tick, DynamicParts>()
  for (const n of notes) {
    if (!n.marks?.dynamicLinked) continue
    const own = dynamicOf(n.marks)
    if (!at.has(n.startTick) || own.dynamic !== undefined) at.set(n.startTick, own)
  }
  return at
}

function given(n: PlacedNote, parts: DynamicParts): PlacedNote {
  const {
    dynamic: _d,
    dynamicQualifier: _q,
    dynamicWords: _w,
    dynamicWordsFirst: _f,
    dynamicEditorial: _e,
    ...rest
  } = n.marks ?? {}
  return { ...n, marks: { ...rest, ...parts } }
}

const startsOf = (notes: readonly PlacedNote[]): string =>
  [...new Set(notes.map((n) => n.startTick))].join(' ')

export function withLinkedDynamics(before: Draft, after: Draft): Draft {
  if (before === after) return after
  const rows = noteRows(after)
  const found = rows.flatMap((layer) => {
    const then = notesOf(before, layer)
    const now = notesOf(after, layer)
    if (startsOf(then) !== startsOf(now)) return []
    const was = linkedDynamics(then)
    return [...linkedDynamics(now)].flatMap(([tick, parts]) => {
      const old = was.get(tick)
      return old && sameDynamic(old, parts) ? [] : [{ layer, tick, parts }]
    })
  })
  const changes = found.filter(
    (change, i) => found.findIndex(({ tick }) => tick === change.tick) === i,
  )
  return changes.reduce(
    (draft, { layer, tick, parts }) =>
      rows
        .filter((row): row is NoteLayer => row !== layer)
        .reduce(
          (now, row) =>
            withNotes(
              now,
              row,
              notesOf(now, row).map((n) =>
                n.startTick === tick &&
                n.marks?.dynamicLinked &&
                !sameDynamic(dynamicOf(n.marks), parts)
                  ? given(n, parts)
                  : n,
              ),
            ),
          draft,
        ),
    after,
  )
}
