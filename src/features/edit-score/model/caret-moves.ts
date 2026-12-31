import type { Midi, Tick } from '@piano/music'
import { ticksOf } from '@piano/music/notation'
import { caretPlaces, itemAt, nextCaret, snapToChord, tapPlaces } from './caret'
import { type Draft, type Layer, type NoteLayer, barAt, barsOf, totalTicks } from '@/entities/piece'
import { notesAt } from './notes'
import type { CaretMove, EditorState, Selection, TickSpan } from './state'

export function placed(draft: Draft, layer: Layer, caret: Tick): Tick {
  const kept = Math.max(0, Math.min(caret, totalTicks(draft)))
  return layer === 'chords' ? snapToChord(draft, kept) : kept
}

export const startOf = (draft: Draft, index: number): Tick => {
  const bars = barsOf(draft)
  return (bars[Math.min(index, bars.length - 1)] ?? bars[0])?.start ?? 0
}

export const stepOf = ({ value, draft }: EditorState): Tick => ticksOf(value, draft.meter)

const gridOf = ({ grid }: EditorState): Tick => grid

export const placesIn = (state: EditorState, layer: Layer): Tick[] =>
  caretPlaces(state.draft, layer, gridOf(state))

export const tapsIn = (state: EditorState, layer: Layer): Tick[] => tapPlaces(state.draft, layer)

export const selectionSpan = ({ anchor, head }: Selection): TickSpan => ({
  from: Math.min(anchor.from, head.from),
  to: Math.max(anchor.to, head.to),
})

const extendedTo = (state: EditorState, next: Tick, layer: Layer): Selection => ({
  anchor: state.selection?.anchor ?? itemAt(state.draft, state.layer, state.caret),
  head: itemAt(state.draft, layer, next),
  ...(reachesStaff(state, layer) ? { staffHead: layer } : {}),
})

const reachesStaff = (state: EditorState, layer: Layer): layer is NoteLayer =>
  layer !== 'chords' && state.layer !== 'chords' && layer !== state.layer

export function placeCaret(
  state: EditorState,
  tick: Tick,
  layer: Layer,
  extend: boolean,
  key?: Midi,
): EditorState {
  const next = placed(state.draft, layer, tick)
  const selection = extend ? extendedTo(state, next, layer) : null
  const chord = layer === 'chords' || extend ? [] : notesAt(state.draft, layer, next)
  const chordNote =
    key !== undefined && chord.length > 1 && chord.some((n) => n.midi === key) ? key : null
  const from = extend && reachesStaff(state, layer) ? state.layer : layer
  return { ...state, layer: from, caret: next, selection, chordNote, struck: null }
}

function placesOfBar(draft: Draft, layer: Layer, index: number): Tick[] {
  const bar = barsOf(draft)[index]
  if (!bar) return []
  const end = bar.start + bar.bar.ticks
  return tapPlaces(draft, layer).filter((tick) => tick >= bar.start && tick < end)
}

function barReach(state: EditorState, direction: -1 | 1): Tick {
  const { draft, layer } = state
  const head = state.selection?.head ?? itemAt(draft, layer, state.caret)
  const bar = barAt(draft, head.from)
  if (direction > 0) {
    const last = placesOfBar(draft, layer, bar.index).at(-1)
    if (last !== undefined && last > head.from) return last
    return placesOfBar(draft, layer, bar.index + 1).at(-1) ?? head.from
  }
  if (head.from > bar.start) return bar.start
  return placesOfBar(draft, layer, bar.index - 1)[0] ?? head.from
}

function systemStart(bars: ReturnType<typeof barsOf>, caret: Tick, direction: -1 | 1): Tick {
  const starts = bars
    .filter((bar, i) => {
      const before = bars[i - 1]
      return !before || before.section !== bar.section || before.system !== bar.system
    })
    .map((bar) => bar.start)
  if (direction > 0) return starts.find((start) => start > caret) ?? caret
  return starts.findLast((start) => start < caret) ?? 0
}

export function moveCaret(
  state: EditorState,
  by: CaretMove,
  direction: -1 | 1,
  extend: boolean,
): EditorState {
  const { draft, layer, caret } = state
  if (extend && by !== 'system') {
    const target =
      by === 'bar'
        ? barReach(state, direction)
        : by === 'end'
          ? direction < 0
            ? 0
            : (tapPlaces(draft, layer).at(-1) ?? caret)
          : nextCaret(draft, layer, caret, gridOf(state), direction)
    return placeCaret(state, target, state.selection?.staffHead ?? layer, true)
  }
  const bars = barsOf(draft)
  let target: Tick
  if (by === 'step') {
    target = nextCaret(draft, layer, caret, gridOf(state), direction)
  } else if (by === 'end') {
    target = direction < 0 ? 0 : totalTicks(draft)
  } else if (by === 'system') {
    target = systemStart(bars, caret, direction)
  } else {
    const here = barAt(draft, caret)
    target =
      direction > 0
        ? (bars[here.index + 1]?.start ?? (layer === 'chords' ? caret : totalTicks(draft)))
        : caret > here.start
          ? here.start
          : (bars[here.index - 1]?.start ?? 0)
  }
  return placeCaret(state, target, layer, false)
}

export function insertPlace({
  selection,
  caret,
}: Pick<EditorState, 'selection' | 'caret'>): Tick | null {
  const at = selection ? selectionSpan(selection).from : caret
  return at > 0 ? at : null
}
