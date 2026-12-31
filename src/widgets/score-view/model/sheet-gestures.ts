import { createContext, use } from 'react'
import {
  barAt,
  fullLayout,
  isHandLayer,
  staffLayer,
  type Draft,
  type Layer,
  type NoteLayer,
} from '@/entities/piece'
import {
  caretLine,
  markOffsetOf,
  movedClef,
  movedLayout,
  movedSyllable,
  moveMark,
  moveSection,
  movesChordAlone,
  notesAt,
  notesOf,
  nudgeable,
  placesIn,
  slurEndKey,
  stemTickAt,
  stretchedEnding,
  stretchMark,
  tapsIn,
  tieEndKey,
  type MarkEnd,
  type MarkRef,
  type ScoreEditorValue,
  type SheetField,
} from '@/features/edit-score'
import type { Sound } from '@/shared/lib/schedule'
import {
  midi,
  NO_OFFSET,
  type CurveSide,
  type Midi,
  type Offset,
  type StemSide,
  type Tick,
} from '@piano/music'
import { chordRef, staffPlace, SYMBOL, type MoveTarget, type StaffId } from '@piano/music/notation'

export interface PlaceGestures {
  readonly placesOf: (layer: Layer) => readonly Tick[]
  readonly tapsOf: (layer: Layer) => readonly Tick[]
  readonly onPlace: (tick: Tick, layer: Layer, extend: boolean, key?: Midi, grace?: boolean) => void
  readonly onReach: (tick: Tick) => void
  readonly onDeselect: () => void
  readonly onWrite: (tick: Tick, layer: Layer, key: Midi) => void
  readonly onCopyTo: (tick: Tick, layer: NoteLayer) => void
}

export interface FieldGestures {
  readonly onAnchor: (anchor: HTMLDivElement | null) => void
  readonly onOpen: (field: SheetField, tick: Tick, layer: Layer) => void
}

export interface NoteGestures {
  readonly onDrag: (steps: number, joins: boolean) => void
  readonly onLengthen: (steps: number, joins: boolean) => void
  readonly onSwap: (direction: -1 | 1, joins: boolean) => void
  readonly onCross: (to: 'above' | 'below', joins: boolean) => void
}

export interface StemGestures {
  readonly onBeam: (layer: NoteLayer, from: Tick, to: Tick | null) => void
  readonly onEighths: (layer: NoteLayer, first: Tick, last: Tick) => void
  readonly onStem: (layer: NoteLayer, at: Tick, side: StemSide, last?: Tick) => void
  readonly onStemLength: (layer: NoteLayer, at: Tick, by: number) => void
  readonly onBeamEnd: (layer: NoteLayer, first: Tick, end: MarkEnd, by: number) => void
}

export interface ChordGestures {
  readonly placesOf: () => readonly Tick[]
  readonly takes: (from: Tick, to: Tick) => boolean
  readonly onChoose: (at: Tick) => void
  readonly onEdit: (at: Tick) => void
  readonly onMove: (at: Tick, offset: Offset, joins: boolean) => boolean
  readonly onPlace: (from: Tick, to: Tick, offset: Offset, joins: boolean) => boolean
}

export interface MarkGestures {
  readonly onChoose: (mark: MarkRef, more: boolean) => void
  readonly onOpen: FieldGestures['onOpen']
  readonly onMove: (from: MarkRef, to: Tick, layer: NoteLayer, joins: boolean) => boolean
  readonly onStretch: (from: MarkRef, end: MarkEnd, to: Tick, joins: boolean) => boolean
  readonly placeOf: (mark: MarkRef) => { readonly along: number; readonly by: number } | null
  readonly onPlace: (along: number, by: number, joins: boolean) => boolean
  readonly onFlip: () => void
  readonly archOf: () => Offset
  readonly onArch: (to: Offset, joins: boolean) => boolean
  readonly slurEndOf: (end: MarkEnd) => Offset
  readonly onSlurEnd: (end: MarkEnd, to: Offset, joins: boolean) => boolean
  readonly onCopy: (tick: Tick, layer: NoteLayer) => void
  readonly onRemove: () => void
  readonly onWedge: (layer: NoteLayer, from: Tick, to: Tick, wedge: 'cresc' | 'dim') => void
}

export interface SheetGestures {
  readonly places: PlaceGestures
  readonly fields: FieldGestures
  readonly notes: NoteGestures
  readonly stems: StemGestures
  readonly chords: ChordGestures
  readonly marks: MarkGestures
  readonly onArc: (layer: NoteLayer, from: Tick, to: Tick, tie: boolean) => void
  readonly onAccidOff: (layer: NoteLayer, at: Tick, key: Midi) => void
  readonly onTupletSide: (layer: NoteLayer, at: Tick, side: CurveSide) => void
  readonly onSyllableMove: (verse: number, from: Tick, to: Tick, joins: boolean) => boolean
  readonly onClefMove: (staff: StaffId, from: number, to: number, joins: boolean) => boolean
  readonly onEndingStretch: (bar: number, to: number, joins: boolean) => boolean
  readonly onSectionMove: (section: number, to: number, joins: boolean) => boolean
  readonly onItemMove: (target: MoveTarget, offset: Offset, joins: boolean) => boolean
  readonly onSpace: (spaces: number, joins: boolean) => void
  readonly onSystemMove: (bar: number, room: number, joins: boolean) => void
  readonly onLineEnd: (move: 'push' | 'pull', tick: Tick, end: Tick) => void
}

const HEARD = { duration: 0.35, velocity: 0.15 } as const

export const printsWritten = (draft: Draft): boolean =>
  fullLayout(draft.layouts.score).pitch === 'written'

export function writtenShift(draft: Draft, layer: Layer): number {
  if (layer === 'chords' || isHandLayer(layer) || !printsWritten(draft)) return 0
  return draft.staves[staffPlace(layer)]?.transposition ?? 0
}

export function sheetGestures({
  store,
  dispatch,
  run,
  openField,
  onAnchor,
  play,
}: Pick<ScoreEditorValue, 'store'> &
  Pick<ScoreEditorValue['actions'], 'dispatch' | 'run'> &
  Pick<ScoreEditorValue['view'], 'openField'> & {
    readonly onAnchor: FieldGestures['onAnchor']
    readonly play: (sounds: readonly Sound[]) => unknown
  }): SheetGestures {
  const drafted = () => store.getState().draft
  const soundingKey = (layer: Layer, shown: Midi) => midi(shown - writtenShift(drafted(), layer))
  const place = (tick: Tick, layer: Layer, extend = false) =>
    dispatch({ type: 'place', tick, layer, extend })
  const placeOver = (layer: Layer, from: Tick, to: Tick) => {
    place(from, layer)
    place(to, layer, true)
  }
  const onOpen = (field: SheetField, tick: Tick, layer: Layer) => {
    dispatch({ type: 'place', tick, layer })
    openField(field)
  }
  const onCopyTo = (tick: Tick, layer: NoteLayer) => dispatch({ type: 'copyTo', tick, layer })
  const onItemMove = (target: MoveTarget, offset: Offset, joins: boolean) => {
    const layout = drafted().layouts.score ?? {}
    const next = movedLayout(layout, target.ref, target.part, offset)
    if (!joins && JSON.stringify(next) === JSON.stringify(layout)) return false
    dispatch({ type: 'layout', layout: next, joins })
    return true
  }
  return {
    places: {
      placesOf: (layer) => placesIn(store.getState(), layer),
      tapsOf: (layer) => tapsIn(store.getState(), layer),
      onPlace: (tick, layer, extend, key, grace) =>
        dispatch({
          type: 'place',
          tick,
          layer,
          extend,
          ...(key === undefined ? {} : { key: soundingKey(layer, key) }),
          ...(grace ? { grace: true } : {}),
        }),
      onReach: (start) => {
        const state = store.getState()
        const bar = barAt(state.draft, start)
        const end = bar.start + bar.bar.ticks
        const taps = tapsIn(state, state.layer).filter((tick) => tick >= bar.start && tick < end)
        const from = state.selection?.anchor.from ?? state.caret
        const tick = start > from ? taps.at(-1) : taps[0]
        place(tick ?? start, state.layer, true)
      },
      onDeselect: () => dispatch({ type: 'deselect' }),
      onWrite: (tick, layer, key) => {
        dispatch({ type: 'place', tick, layer })
        dispatch({ type: 'key', key: soundingKey(layer, key), time: performance.now() })
      },
      onCopyTo,
    },
    fields: { onAnchor, onOpen },
    notes: {
      onDrag: (steps, joins) => {
        dispatch({ type: 'step', steps, joins })
        const state = store.getState()
        if (state.layer === 'chords') return
        const here = notesAt(state.draft, state.layer, state.caret)
        const moved = state.grace ? here.flatMap((n) => n.marks?.grace ?? []) : here
        play(moved.map((n) => ({ kind: 'note' as const, midi: n.midi, at: 0, ...HEARD })))
      },
      onLengthen: (steps, joins) => dispatch({ type: 'lengthen', steps, joins }),
      onSwap: (direction, joins) => dispatch({ type: 'swap', direction, joins }),
      onCross: (to, joins) => dispatch({ type: 'cross', to, joins }),
    },
    stems: {
      onBeam: (layer, from, last) => {
        const first = stemTickAt(drafted(), layer, from)
        const second = last === null ? first : stemTickAt(drafted(), layer, last)
        place(first, layer)
        if (second !== first) place(second, layer, true)
        dispatch({ type: 'beam', beam: last === null ? 'break' : 'join' })
      },
      onEighths: (layer, first, last) => dispatch({ type: 'beamAsEighths', layer, first, last }),
      onStem: (layer, at, side, last) => {
        place(at, layer)
        if (last !== undefined) place(last, layer, true)
        dispatch({ type: 'stem', side })
      },
      onStemLength: (layer, at, by) => {
        place(at, layer)
        dispatch({ type: 'stemLength', by })
      },
      onBeamEnd: (layer, first, end, by) => {
        const kind = end === 'start' ? 'beamHead' : 'beamTail'
        const was = markOffsetOf(drafted(), { layer, tick: first, kind }).y
        dispatch({ type: 'beamEnd', layer, tick: first, end, by: was + by })
      },
    },
    chords: {
      placesOf: () => placesIn(store.getState(), 'chords'),
      takes: (from, to) => movesChordAlone(drafted(), from, to),
      onChoose: (at) => place(at, 'chords'),
      onEdit: (at) => onOpen({ kind: 'chord' }, at, 'chords'),
      onMove: (at, offset, joins) => onItemMove({ ref: chordRef(at), part: SYMBOL }, offset, joins),
      onPlace: (from, to, offset, joins) => {
        const draft = drafted()
        if (to !== from && !movesChordAlone(draft, from, to)) return false
        if (to !== from) dispatch({ type: 'moveChord', from, to, joins })
        const cleared = movedLayout(draft.layouts.score, chordRef(from), SYMBOL, null)
        dispatch({
          type: 'layout',
          layout: movedLayout(cleared, chordRef(to), SYMBOL, offset),
          joins: true,
        })
        return true
      },
    },
    marks: markGestures({ store, dispatch, run, onOpen, onCopy: onCopyTo, placeOver }),
    onArc: (layer, from, last, tie) => {
      if (tie) {
        place(from, layer)
        dispatch({ type: 'tie' })
        return
      }
      placeOver(layer, from, last)
      dispatch({ type: 'line', line: 'slur' })
    },
    onAccidOff: (layer, at, shown) => {
      const key = soundingKey(layer, shown)
      const held = notesOf(drafted(), layer).find((n) => n.startTick === at && n.midi === key)
      if (!held) return
      dispatch({ type: 'place', tick: at, layer, key, extend: false })
      dispatch(
        held.courtesy
          ? { type: 'courtesy', look: held.courtesy }
          : { type: 'accidental', accidental: held.spelled.accidental },
      )
    },
    onTupletSide: (layer, at, side) => {
      place(at, layer)
      dispatch({ type: 'tupletSide', side })
    },
    onSyllableMove: (verse, from, to, joins) => {
      const { draft, layer, voice } = store.getState()
      if (!joins && !movedSyllable(draft, verse, from, to, caretLine(draft, layer, voice)))
        return false
      dispatch({ type: 'moveSyllable', verse, from, to, joins })
      return true
    },
    onClefMove: (staff, from, to, joins) => {
      const layer = staffLayer(staff)
      if (!joins && !movedClef(drafted(), layer, from, to)) return false
      dispatch({ type: 'moveClef', staff: layer, from, to, joins })
      return true
    },
    onEndingStretch: (bar, to, joins) => {
      if (!joins && !stretchedEnding(drafted(), bar, to)) return false
      dispatch({ type: 'stretchEnding', bar, to, joins })
      return true
    },
    onSectionMove: (section, to, joins) => {
      const draft = drafted()
      if (!joins && moveSection(draft, section, to) === draft) return false
      dispatch({ type: 'moveSection', section, to, joins })
      return true
    },
    onItemMove,
    onSpace: (staffSpace, joins) =>
      dispatch({ type: 'layout', layout: { ...drafted().layouts.score, staffSpace }, joins }),
    onSystemMove: (bar, room, joins) => dispatch({ type: 'moveSystem', bar, room, joins }),
    onLineEnd: (move, tick, end) =>
      dispatch({
        type: 'systemEnd',
        move,
        from: barAt(drafted(), tick).index,
        next: barAt(drafted(), end).index,
      }),
  }
}

function markGestures({
  store,
  dispatch,
  run,
  onOpen,
  onCopy,
  placeOver,
}: Pick<ScoreEditorValue, 'store'> &
  Pick<ScoreEditorValue['actions'], 'dispatch' | 'run'> &
  Pick<MarkGestures, 'onOpen' | 'onCopy'> & {
    readonly placeOver: (layer: Layer, from: Tick, to: Tick) => void
  }): MarkGestures {
  return {
    onChoose: (mark, more) => dispatch({ type: 'chooseMark', mark, more }),
    onOpen,
    onMove: (from, to, layer, joins) => {
      const { draft, mark } = store.getState()
      if (!mark || (!joins && moveMark(draft, from, to, layer) === draft)) return false
      dispatch({
        type: 'moveMark',
        from: from.tick,
        to,
        layers: { from: from.layer, to: layer },
        joins,
      })
      return true
    },
    onStretch: (from, end, to, joins) => {
      const { draft, mark } = store.getState()
      if (!mark || (!joins && stretchMark(draft, from, end, to).draft === draft)) return false
      dispatch({
        type: 'stretchMark',
        from: from.tick,
        ...(from.to === undefined ? {} : { until: from.to }),
        end,
        to,
        joins,
      })
      return true
    },
    placeOf: (mark) => {
      if (!nudgeable(mark)) return null
      const { x, y } = markOffsetOf(store.getState().draft, mark)
      return { along: x, by: y }
    },
    onPlace: (along, by, joins) => {
      if (!store.getState().mark) return false
      dispatch({ type: 'placeMark', along, by, joins })
      return true
    },
    onFlip: () => {
      run('score/flip', 'pointer')
    },
    archOf: () => {
      const { draft, mark } = store.getState()
      return mark ? markOffsetOf(draft, { ...mark, kind: 'arch' }) : NO_OFFSET
    },
    onArch: (to, joins) => {
      if (!store.getState().mark) return false
      dispatch({ type: 'arch', to, joins })
      return true
    },
    slurEndOf: (end) => {
      const { draft, mark } = store.getState()
      if (!mark) return NO_OFFSET
      const key = mark.kind.startsWith('tie') ? tieEndKey(draft, mark, end) : slurEndKey(mark, end)
      return key ? markOffsetOf(draft, key) : NO_OFFSET
    },
    onSlurEnd: (end, to, joins) => {
      if (!store.getState().mark) return false
      dispatch({ type: 'slurEnd', end, to, joins })
      return true
    },
    onCopy,
    onRemove: () => {
      if (store.getState().mark) run('score/delete', 'pointer')
    },
    onWedge: (layer, from, last, wedge) => {
      placeOver(layer, from, last)
      dispatch({ type: 'line', line: wedge })
    },
  }
}

export const SheetGesturesGiven = createContext<SheetGestures | null>(null)

export function useSheetGestures(): SheetGestures {
  const gestures = use(SheetGesturesGiven)
  if (!gestures) throw new Error('useSheetGestures was called outside <EditorSheet>')
  return gestures
}
