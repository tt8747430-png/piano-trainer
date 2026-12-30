import type { Dynamic, Tick, TypedDynamicLine } from '@piano/music'
import type { Draft } from '@/entities/piece'
import { lineOver } from './lines'
import { lineEnds, markTick } from './mark-place'
import { markNotes } from './marks'
import { changedSpan, spanStarting, withSpanFlag } from './spans'
import { notesOf } from './notes'
import type { EditorState } from './state'

export function dynamicLineWritten(state: EditorState, line: TypedDynamicLine): Draft {
  const { draft, layer, selection, voice } = state
  const at = selection ? null : markTick(state)
  const reached = lineEnds(state)
  if (layer === 'chords' || !reached) return draft
  const first = at ?? reached.first
  const single = line.niente.length === 1
  const own = at === null ? undefined : spanStarting(draft, layer, 'hairpin', at)
  const last = (single ? own?.to : undefined) ?? reached.last

  const levelAt = (next: Draft, tick: Tick, dynamic: Dynamic | null) => {
    const there = notesOf(next, layer).find((n) => n.startTick === tick)?.marks
    return dynamic === null || (there?.dynamic === dynamic && !there.dynamicQualifier)
      ? next
      : markNotes(next, layer, tick, { kind: 'dynamic', dynamic }, true, voice)
  }
  if (first === last) return levelAt(draft, first, line.from)

  const drawn = lineOver(draft, layer, { from: first, to: last + 1 }, line.hairpin, true)
  const turn = single ? undefined : spanStarting(drawn, layer, 'hairpin', first)?.to
  const starts = turn === undefined ? [first] : [first, turn]
  const flagged = starts.reduce((next, from, index) => {
    const span = spanStarting(next, layer, 'hairpin', from)
    return span
      ? changedSpan(next, span, (each) =>
          withSpanFlag(
            withSpanFlag(each, 'words', line.words),
            'niente',
            line.niente[index] === true,
          ),
        )
      : next
  }, drawn)
  const begun = levelAt(flagged, first, line.from)
  const turned = turn === undefined ? begun : levelAt(begun, turn, line.peak)
  return levelAt(turned, last, line.to)
}
