import { createContext, use } from 'react'
import { barAt, keyAt, staffLayer, type Layer, type NoteLayer } from '@/entities/piece'
import {
  caretLine,
  markOffsetOf,
  openFormat,
  movedClef,
  movedLayout,
  movedSyllable,
  moveMark,
  moveSection,
  movesChordAlone,
  notesAt,
  notesOf,
  nudgeable,
  sameMark,
  placesIn,
  slurEndKey,
  stemTickAt,
  stretchedEnding,
  stretchMark,
  swapPlaces,
  tapsIn,
  tieEndKey,
  type EditorAction,
  type MarkEnd,
  type MarkRef,
  type ScoreEditorValue,
  type SheetField,
  type VoicePlace,
  writtenPitchAt,
  writtenShift,
} from '@/features/edit-score'
import type { Sound } from '@/shared/lib/schedule'
import {
  midi,
  NO_OFFSET,
  type CurveSide,
  type Key,
  type Midi,
  type NoteVoice,
  type Offset,
  type StemSide,
  type Tick,
} from '@piano/music'
import type { Picked } from '@piano/ui/score'
import { chordRef, SYMBOL, type MoveTarget, type StaffId } from '@piano/music/notation'

type PressedNote = Pick<Picked, 'voice' | 'midi' | 'grace'>

export interface PlaceGestures {
  readonly placesOf: (layer: Layer) => readonly Tick[]
  readonly tapsOf: (layer: Layer) => readonly Tick[]
  readonly keyAt: (tick: Tick, layer: Layer) => Key
  readonly onPlace: (tick: Tick, layer: Layer, extend: boolean, pressed?: PressedNote) => void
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
  readonly swapPlacesOf: () => readonly Tick[]
  readonly onDrag: (steps: number, joins: boolean) => boolean
  readonly onLengthen: (steps: number, joins: boolean) => boolean
  readonly onSwap: (direction: -1 | 1, joins: boolean) => boolean
  readonly onCross: (to: 'above' | 'below', joins: boolean) => void
}

export interface StemGestures {
  readonly onBeam: (on: VoicePlace, from: Tick, to: Tick | null) => void
  readonly onEighths: (on: VoicePlace, first: Tick, last: Tick) => void
  readonly onStem: (on: VoicePlace, at: Tick, side: StemSide, last?: Tick) => void
  readonly onStemLength: (on: VoicePlace, at: Tick, by: number) => void
  readonly onBeamEnd: (on: VoicePlace, first: Tick, end: MarkEnd, by: number) => void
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
  readonly onHold: (mark: MarkRef) => boolean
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
  readonly onArc: (on: VoicePlace, from: Tick, to: Tick, tie: boolean) => void
  readonly onAccidOff: (layer: NoteLayer, at: Tick, key: Midi) => void
  readonly onTupletSide: (on: VoicePlace, at: Tick, side: CurveSide) => void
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

export const voicePlaceOf = ({
  staff,
  voice,
}: {
  readonly staff: StaffId
  readonly voice: NoteVoice
}): VoicePlace => ({ layer: staffLayer(staff), voice })

export function sheetGestures({
  store,
  dispatch,
  run,
  openField,
  onAnchor,
  play,
  transposing,
  hidden,
}: Pick<ScoreEditorValue, 'store'> &
  Pick<ScoreEditorValue['actions'], 'dispatch' | 'run'> &
  Pick<ScoreEditorValue['view'], 'openField' | 'transposing' | 'hidden'> & {
    readonly onAnchor: FieldGestures['onAnchor']
    readonly play: (sounds: readonly Sound[]) => unknown
  }): SheetGestures {
  const drafted = () => store.getState().draft
  const soundingKey = (layer: Layer, shown: Midi) =>
    midi(shown - writtenShift(drafted(), layer, { transposing, hidden }))
  const place = (tick: Tick, layer: Layer, extend = false) =>
    dispatch({ type: 'place', tick, layer, extend })
  const placeIn = ({ layer, voice }: VoicePlace, from: Tick, to = from) => {
    dispatch({ type: 'place', tick: from, layer, voice })
    if (to !== from) place(to, layer, true)
  }
  const changes = (edit: EditorAction): boolean => {
    const was = drafted()
    dispatch(edit)
    return drafted() !== was
  }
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
    const layout = openFormat(store.getState()) ?? {}
    const next = movedLayout(layout, target.ref, target.part, offset)
    if (!joins && JSON.stringify(next) === JSON.stringify(layout)) return false
    dispatch({ type: 'layout', layout: next, joins })
    return true
  }
  return {
    places: {
      placesOf: (layer) => placesIn(store.getState(), layer),
      tapsOf: (layer) => tapsIn(store.getState(), layer),
      keyAt: (tick, layer) =>
        writtenPitchAt(drafted(), tick, layer, { transposing, hidden }).keyOf(
          keyAt(drafted(), tick),
        ),
      onPlace: (tick, layer, extend, { voice, midi: key, grace } = {}) =>
        dispatch({
          type: 'place',
          tick,
          layer,
          extend,
          ...(key === undefined ? {} : { key: soundingKey(layer, key) }),
          ...(grace ? { grace: true } : {}),
          ...(voice === undefined || extend ? {} : { voice }),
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
      swapPlacesOf: () => swapPlaces(store.getState()),
      onDrag: (steps, joins) => {
        if (!changes({ type: 'step', steps, joins })) return false
        const state = store.getState()
        if (state.layer === 'chords') return true
        const here = notesAt(state.draft, state.layer, state.caret)
        const moved = state.grace ? here.flatMap((n) => n.marks?.grace ?? []) : here
        play(moved.map((n) => ({ kind: 'note' as const, midi: n.midi, at: 0, ...HEARD })))
        return true
      },
      onLengthen: (steps, joins) => changes({ type: 'lengthen', steps, joins }),
      onSwap: (direction, joins) => changes({ type: 'swap', direction, joins }),
      onCross: (to, joins) => dispatch({ type: 'cross', to, joins }),
    },
    stems: {
      onBeam: (on, from, last) => {
        const first = stemTickAt(drafted(), on, from)
        placeIn(on, first, last === null ? first : stemTickAt(drafted(), on, last))
        dispatch({ type: 'beam', beam: last === null ? 'break' : 'join' })
      },
      onEighths: ({ layer, voice }, first, last) =>
        dispatch({ type: 'beamAsEighths', layer, voice, first, last }),
      onStem: (on, at, side, last) => {
        placeIn(on, at, last)
        dispatch({ type: 'stem', side })
      },
      onStemLength: (on, at, by) => {
        placeIn(on, at)
        dispatch({ type: 'stemLength', by })
      },
      onBeamEnd: (on, first, end, by) => {
        const { layer, voice } = on
        const kind = end === 'start' ? 'beamHead' : 'beamTail'
        const was = markOffsetOf(
          drafted(),
          { layer, tick: first, kind, voice },
          store.getState().layoutRef,
        ).y
        placeIn(on, first)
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
        if (!movesChordAlone(drafted(), from, to)) return false
        dispatch({ type: 'moveChord', from, to, joins })
        const cleared = movedLayout(openFormat(store.getState()), chordRef(from), SYMBOL, null)
        dispatch({
          type: 'layout',
          layout: movedLayout(cleared, chordRef(to), SYMBOL, offset),
          joins: true,
        })
        return true
      },
    },
    marks: markGestures({ store, dispatch, run, onOpen, onCopy: onCopyTo, placeOver }),
    onArc: (on, from, last, tie) => {
      if (tie) {
        placeIn(on, from)
        dispatch({ type: 'tie' })
        return
      }
      placeIn(on, from, last)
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
    onTupletSide: (on, at, side) => {
      placeIn(on, at)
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
      dispatch({ type: 'layout', layout: { ...openFormat(store.getState()), staffSpace }, joins }),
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
    onHold: (held) => {
      const { mark, moreMarks } = store.getState()
      if (!mark || moreMarks.length === 0) return false
      if (![mark, ...moreMarks].some((each) => sameMark(each, held))) return false
      dispatch({ type: 'holdMark', mark: held })
      return true
    },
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
      const { draft, layoutRef } = store.getState()
      const { x, y } = markOffsetOf(draft, mark, layoutRef)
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
      const { draft, mark, layoutRef } = store.getState()
      return mark ? markOffsetOf(draft, { ...mark, kind: 'arch' }, layoutRef) : NO_OFFSET
    },
    onArch: (to, joins) => {
      if (!store.getState().mark) return false
      dispatch({ type: 'arch', to, joins })
      return true
    },
    slurEndOf: (end) => {
      const { draft, mark, layoutRef } = store.getState()
      if (!mark) return NO_OFFSET
      const key = mark.kind.startsWith('tie') ? tieEndKey(draft, mark, end) : slurEndKey(mark, end)
      return key ? markOffsetOf(draft, key, layoutRef) : NO_OFFSET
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
