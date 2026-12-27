import { HiddenMarksShown, NoteRangesShown } from '@/shared/ui/score'
import { selectPractice, selectScoreView, useSettings } from '@/entities/settings'
import {
  noteRanges,
  caretLine,
  movedChord,
  movesChordAlone,
  movedClef,
  movedSyllable,
  moveMark,
  nudgeable,
  markOffsetOf,
  slurEndKey,
  tieEndKey,
  moveSection,
  stretchMark,
  stretchedEnding,
  notesAt,
  placesIn,
  selectedStaves,
  selectionSpan,
  tapsIn,
  type MarkEnd,
  type MarkRef,
  notesOf,
  type SheetField,
  useCommentForm,
  useComments,
  movedLayout,
  useEditorState,
  useScoreEditorContext,
  stemTickAt,
} from '@/features/edit-score'
import { useCallback, useMemo } from 'react'
import {
  barAt,
  fullLayout,
  isHandLayer,
  staffLayer,
  type Layer,
  type NoteLayer,
} from '@/entities/piece'
import {
  midi,
  type CurveSide,
  type Midi,
  type StemSide,
  type Tick,
  type Offset,
  NO_OFFSET,
} from '@/shared/lib/music'
import {
  chordRef,
  SYMBOL,
  type MoveTarget,
  singleStaff,
  staffPlace,
  type NoteRanges,
  type StaffId,
} from '@/shared/lib/notation'
import { usePlay } from '@/shared/lib/services'
import { ScoreSheet } from './ScoreSheet'
import { type EditPrinted } from '../model/printed'
import { SheetCommentsShown, type SheetComments } from '../model/sheet-comments'
import { AddOnDragShown } from '../model/add-on-drag'
import { CaretShown } from '../model/caret-shown'
import { type SheetMarks } from './MarkTargets'
import { HiddenTitle, type TitlePlace } from '@/shared/ui'
import { useGestureList } from '../model/use-gesture-list'
import { useHeardPlayhead } from '../model/use-heard-playhead'
import { PrintedEdit } from './PrintedEdit'
import { ScoreMenu } from './ScoreMenu'
import { ScoreLayoutShown } from './ScoreLayoutShown'
import { TitleField } from './TitleField'

const titleAt = (place: TitlePlace) => <TitleField place={place} />
const editPrinted: EditPrinted = (printed, trigger) => (
  <PrintedEdit printed={printed} trigger={trigger} />
)

const HEARD = { duration: 0.35, velocity: 0.15 } as const

const NO_RANGES: NoteRanges = {}

const writtenRanges = (ranges: NoteRanges, shifts: readonly number[]): NoteRanges =>
  shifts.every((shift) => shift === 0)
    ? ranges
    : {
        ...ranges,
        ...Object.fromEntries(
          shifts.flatMap((shift, place) => {
            const range = ranges[singleStaff(place)]
            if (shift === 0 || !range) return []
            const moved = ([low, high]: readonly [number, number]): readonly [number, number] => [
              low + shift,
              high + shift,
            ]
            return [
              [
                singleStaff(place),
                { comfortable: moved(range.comfortable), professional: moved(range.professional) },
              ],
            ]
          }),
        ),
      }

export function EditorSheet({
  onAnchor,
  covered,
}: {
  covered?: { readonly right?: number; readonly bottom?: number } | undefined
  onAnchor: (anchor: HTMLDivElement | null) => void
}) {
  useGestureList()
  const {
    meta,
    store,
    heard,
    actions: { dispatch, run },
    view,
  } = useScoreEditorContext()
  const playhead = useHeardPlayhead(heard)
  const draft = useEditorState((state) => state.draft)
  const caret = useEditorState((state) => state.caret)
  const addOnDrag = useEditorState((state) => state.addOnDrag)
  const caretShown = useEditorState((state) => state.caretShown)
  const writes = useEditorState((state) => state.caretShown)
  const layer = useEditorState((state) => state.layer)
  const selection = useEditorState((state) => state.selection)
  const chordNote = useEditorState((state) => state.chordNote)
  const grace = useEditorState((state) => state.grace)
  const mark = useEditorState((state) => state.mark)
  const moreMarks = useEditorState((state) => state.moreMarks)
  const chosen = useMemo(
    () =>
      selection
        ? { ...selectionSpan(selection), staves: selectedStaves(draft, layer, selection) }
        : null,
    [selection, draft, layer],
  )
  const rangesShown = useSettings((state) => selectScoreView(state).outOfRange)
  const transposing = fullLayout(draft.layouts.score).pitch === 'written'
  const named = useSettings((state) => selectPractice(state).namedNotes)
  const shifts = useMemo(
    () => (transposing ? draft.staves.map((staff) => staff.transposition ?? 0) : []),
    [transposing, draft.staves],
  )
  const ranges = useMemo(
    () => (rangesShown ? writtenRanges(noteRanges(draft), shifts) : NO_RANGES),
    [rangesShown, draft, shifts],
  )
  const shiftOf = useCallback(
    (at: Layer) => (at === 'chords' || isHandLayer(at) ? 0 : (shifts[staffPlace(at)] ?? 0)),
    [shifts],
  )
  const onPlace = useCallback(
    (tick: Tick, to: Layer, extend: boolean, key?: Midi, onGrace?: boolean) =>
      dispatch({
        type: 'place',
        tick,
        layer: to,
        extend,
        ...(key === undefined ? {} : { key: midi(key - shiftOf(to)) }),
        ...(onGrace ? { grace: true } : {}),
      }),
    [dispatch, shiftOf],
  )
  const onReach = useCallback(
    (start: Tick) => {
      const state = store.getState()
      const bar = barAt(state.draft, start)
      const end = bar.start + bar.bar.ticks
      const taps = tapsIn(state, state.layer).filter((tick) => tick >= bar.start && tick < end)
      const from = state.selection?.anchor.from ?? state.caret
      const tick = start > from ? taps.at(-1) : taps[0]
      dispatch({ type: 'place', tick: tick ?? start, layer: state.layer, extend: true })
    },
    [dispatch, store],
  )
  const onDeselect = useCallback(() => dispatch({ type: 'deselect' }), [dispatch])
  const { openField } = view
  const onField = useCallback(
    (field: SheetField, tick: Tick, to: Layer) => {
      dispatch({ type: 'place', tick, layer: to })
      openField(field)
    },
    [dispatch, openField],
  )
  const placesOf = useCallback((to: Layer) => placesIn(store.getState(), to), [store])
  const tapsOf = useCallback((to: Layer) => tapsIn(store.getState(), to), [store])
  const play = usePlay()
  const onWrite = useCallback(
    (tick: Tick, to: Layer, key: Midi) => {
      dispatch({ type: 'place', tick, layer: to })
      dispatch({ type: 'key', key: midi(key - shiftOf(to)), time: performance.now() })
    },
    [dispatch, shiftOf],
  )
  const onDrag = useCallback(
    (steps: number, joins: boolean) => {
      dispatch({ type: 'step', steps, joins })
      const state = store.getState()
      if (state.layer === 'chords') return
      const here = notesAt(state.draft, state.layer, state.caret)
      const moved = state.grace ? here.flatMap((n) => n.marks?.grace ?? []) : here
      play(
        moved.map((n) => ({
          kind: 'note' as const,
          midi: n.midi,
          at: 0,
          ...HEARD,
        })),
      )
    },
    [dispatch, store, play],
  )
  const onLengthen = useCallback(
    (steps: number, joins: boolean) => dispatch({ type: 'lengthen', steps, joins }),
    [dispatch],
  )
  const onSpace = useCallback(
    (staffSpace: number, joins: boolean) =>
      dispatch({
        type: 'layout',
        layout: { ...store.getState().draft.layouts.score, staffSpace },
        joins,
      }),
    [dispatch, store],
  )
  const onChordMove = useCallback(
    (from: Tick, to: Tick, joins: boolean) => {
      if (!joins && !movedChord(store.getState().draft, from, to)) return false
      dispatch({ type: 'moveChord', from, to, joins })
      return true
    },
    [dispatch, store],
  )
  const canChordPlace = useCallback(
    (from: Tick, to: Tick) => movesChordAlone(store.getState().draft, from, to),
    [store],
  )
  const onChordPlace = useCallback(
    (from: Tick, to: Tick, x: number, y: number, joins: boolean) => {
      const current = store.getState().draft
      if (to !== from && !movesChordAlone(current, from, to)) return false
      if (to !== from) dispatch({ type: 'moveChord', from, to, joins })
      const cleared = movedLayout(current.layouts.score, chordRef(from), SYMBOL, null)
      dispatch({
        type: 'layout',
        layout: movedLayout(cleared, chordRef(to), SYMBOL, { x, y }),
        joins: true,
      })
      return true
    },
    [dispatch, store],
  )
  const onSyllableMove = useCallback(
    (verse: number, from: Tick, to: Tick, joins: boolean) => {
      const { draft, layer, voice } = store.getState()
      if (!joins && !movedSyllable(draft, verse, from, to, caretLine(draft, layer, voice)))
        return false
      dispatch({ type: 'moveSyllable', verse, from, to, joins })
      return true
    },
    [dispatch, store],
  )
  const onSectionMove = useCallback(
    (section: number, to: number, joins: boolean) => {
      const current = store.getState().draft
      if (!joins && moveSection(current, section, to) === current) return false
      dispatch({ type: 'moveSection', section, to, joins })
      return true
    },
    [dispatch, store],
  )
  const onItemMove = useCallback(
    (target: MoveTarget, offset: Offset, joins: boolean) => {
      const layout = store.getState().draft.layouts.score ?? {}
      const next = movedLayout(layout, target.ref, target.part, offset)
      if (!joins && JSON.stringify(next) === JSON.stringify(layout)) return false
      dispatch({ type: 'layout', layout: next, joins })
      return true
    },
    [dispatch, store],
  )
  const onClefMove = useCallback(
    (staff: StaffId, from: number, to: number, joins: boolean) => {
      const hand = staffLayer(staff)
      if (!isHandLayer(hand)) return false
      if (!joins && !movedClef(store.getState().draft, hand, from, to)) return false
      dispatch({ type: 'moveClef', hand, from, to, joins })
      return true
    },
    [dispatch, store],
  )
  const onEndingStretch = useCallback(
    (bar: number, to: number, joins: boolean) => {
      if (!joins && !stretchedEnding(store.getState().draft, bar, to)) return false
      dispatch({ type: 'stretchEnding', bar, to, joins })
      return true
    },
    [dispatch, store],
  )
  const onBeam = useCallback(
    (to: NoteLayer, from: Tick, last: Tick | null) => {
      const { draft } = store.getState()
      const first = stemTickAt(draft, to, from)
      const second = last === null ? first : stemTickAt(draft, to, last)
      dispatch({ type: 'place', tick: first, layer: to, extend: false })
      if (second !== first) dispatch({ type: 'place', tick: second, layer: to, extend: true })
      dispatch({ type: 'beam', beam: last === null ? 'break' : 'join' })
    },
    [dispatch, store],
  )
  const onEighths = useCallback(
    (to: NoteLayer, first: Tick, last: Tick) =>
      dispatch({ type: 'beamAsEighths', layer: to, first, last }),
    [dispatch],
  )
  const onAccidOff = useCallback(
    (layer: NoteLayer, at: Tick, shown: Midi) => {
      const key = midi(shown - shiftOf(layer))
      const held = notesOf(store.getState().draft, layer).find(
        (n) => n.startTick === at && n.midi === key,
      )
      if (!held) return
      dispatch({ type: 'place', tick: at, layer, key, extend: false })
      dispatch(
        held.courtesy
          ? { type: 'courtesy' }
          : { type: 'accidental', accidental: held.spelled.accidental },
      )
    },
    [dispatch, store, shiftOf],
  )
  const onArc = useCallback(
    (to: NoteLayer, from: Tick, last: Tick, tie: boolean) => {
      dispatch({ type: 'place', tick: from, layer: to, extend: false })
      if (tie) {
        dispatch({ type: 'tie' })
        return
      }
      dispatch({ type: 'place', tick: last, layer: to, extend: true })
      dispatch({ type: 'line', line: 'slur' })
    },
    [dispatch],
  )
  const onSwap = useCallback(
    (direction: -1 | 1, joins: boolean) => dispatch({ type: 'swap', direction, joins }),
    [dispatch],
  )
  const onStem = useCallback(
    (to: NoteLayer, at: Tick, side: StemSide, last?: Tick) => {
      dispatch({ type: 'place', tick: at, layer: to, extend: false })
      if (last !== undefined) dispatch({ type: 'place', tick: last, layer: to, extend: true })
      dispatch({ type: 'stem', side })
    },
    [dispatch],
  )
  const onStemLength = useCallback(
    (to: NoteLayer, at: Tick, by: number) => {
      dispatch({ type: 'place', tick: at, layer: to, extend: false })
      dispatch({ type: 'stemLength', by })
    },
    [dispatch],
  )
  const onBeamEnd = useCallback(
    (to: NoteLayer, first: Tick, end: 'start' | 'end', by: number) =>
      dispatch({
        type: 'beamEnd',
        layer: to,
        tick: first,
        end,
        by:
          markOffsetOf(store.getState().draft, {
            layer: to,
            tick: first,
            kind: end === 'start' ? 'beamHead' : 'beamTail',
          }).y + by,
      }),
    [dispatch, store],
  )
  const onCross = useCallback(
    (to: 'above' | 'below', joins: boolean) => dispatch({ type: 'cross', to, joins }),
    [dispatch],
  )
  const onLineEnd = useCallback(
    (move: 'push' | 'pull', tick: Tick, end: Tick) => {
      const { draft: now } = store.getState()
      dispatch({
        type: 'systemEnd',
        move,
        from: barAt(now, tick).index,
        next: barAt(now, end).index,
      })
    },
    [dispatch, store],
  )
  const onTupletSide = useCallback(
    (to: NoteLayer, at: Tick, side: CurveSide) => {
      dispatch({ type: 'place', tick: at, layer: to, extend: false })
      dispatch({ type: 'tupletSide', side })
    },
    [dispatch],
  )
  const onWedge = useCallback(
    (to: NoteLayer, from: Tick, last: Tick, wedge: 'cresc' | 'dim') => {
      dispatch({ type: 'place', tick: from, layer: to, extend: false })
      dispatch({ type: 'place', tick: last, layer: to, extend: true })
      dispatch({ type: 'line', line: wedge })
    },
    [dispatch],
  )
  const onCopyTo = useCallback(
    (tick: Tick, to: NoteLayer) => dispatch({ type: 'copyTo', tick, layer: to }),
    [dispatch],
  )
  const marks = useMemo<SheetMarks>(
    () => ({
      chosen: mark ? [mark, ...moreMarks] : [],
      onChoose: (chosen: MarkRef, more: boolean) =>
        dispatch({ type: 'chooseMark', mark: chosen, more }),
      onMove: (from: MarkRef, to: Tick, layer: NoteLayer, joins: boolean) => {
        if (!mark) return false
        const current = store.getState().draft
        if (!joins && moveMark(current, from, to, layer) === current) return false
        dispatch({
          type: 'moveMark',
          from: from.tick,
          to,
          layers: { from: from.layer, to: layer },
          joins,
        })
        return true
      },
      placeOf: (ref: MarkRef) => {
        const current = store.getState().draft
        return nudgeable(ref)
          ? { along: markOffsetOf(current, ref).x, by: markOffsetOf(current, ref).y }
          : null
      },
      onPlace: (along: number, by: number, joins: boolean) => {
        if (!mark) return false
        dispatch({ type: 'placeMark', along, by, joins })
        return true
      },
      onFlip: () => {
        run('score/flip', 'pointer')
      },
      onRemove: () => {
        if (mark) run('score/delete', 'pointer')
      },
      onCopy: (tick: Tick, layer: NoteLayer) => dispatch({ type: 'copyTo', tick, layer }),
      archOf: () =>
        mark ? markOffsetOf(store.getState().draft, { ...mark, kind: 'arch' }) : NO_OFFSET,
      onArch: (to: Offset, joins: boolean) => {
        if (!mark) return false
        dispatch({ type: 'arch', to, joins })
        return true
      },
      slurEndOf: (end: MarkEnd) => {
        if (!mark) return NO_OFFSET
        const current = store.getState().draft
        const key = mark.kind.startsWith('tie')
          ? tieEndKey(current, mark, end)
          : slurEndKey(mark, end)
        return key ? markOffsetOf(current, key) : NO_OFFSET
      },
      onSlurEnd: (end: MarkEnd, to: Offset, joins: boolean) => {
        if (!mark) return false
        dispatch({ type: 'slurEnd', end, to, joins })
        return true
      },
      onStretch: (from: MarkRef, end: MarkEnd, to: Tick, joins: boolean) => {
        if (!mark) return false
        const current = store.getState().draft
        if (!joins && stretchMark(current, from, end, to).draft === current) return false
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
    }),
    [mark, moreMarks, dispatch, run, store],
  )
  const comments = useComments()
  const chosenComment = useCommentForm((state) => state.chosen)
  const chooseComment = useCommentForm((state) => state.choose)
  const sheetComments = useMemo<SheetComments>(
    () => ({
      list: comments,
      chosen: chosenComment,
      onChoose: (id) => {
        chooseComment(id)
        const comment = comments.find((each) => each.id === id)
        if (comment) dispatch({ type: 'place', tick: comment.at, layer: staffLayer(comment.staff) })
      },
    }),
    [comments, chosenComment, chooseComment, dispatch],
  )
  return (
    <NoteRangesShown value={ranges}>
      <HiddenMarksShown value>
        <ScoreLayoutShown
          layout={draft.layouts.score}
          notation={draft.notation}
          styles={draft.styles}
        >
          <AddOnDragShown value={addOnDrag && writes}>
            <CaretShown value={caretShown}>
              <SheetCommentsShown value={sheetComments}>
                {view.layout === 'panorama' && meta.title ? (
                  <HiddenTitle title={meta.title} />
                ) : null}
                <ScoreMenu>
                  <ScoreSheet
                    touchRoom={addOnDrag}
                    draft={draft}
                    caret={caret}
                    playhead={playhead}
                    chordNote={chordNote === null ? null : midi(chordNote + shiftOf(layer))}
                    grace={grace}
                    layer={layer}
                    selection={chosen}
                    onPlace={onPlace}
                    onReach={onReach}
                    onDeselect={onDeselect}
                    placesOf={placesOf}
                    tapsOf={tapsOf}
                    chordSymbols={view.chordSymbols}
                    fingers={view.fingers}
                    names={named}
                    lyrics={view.lyrics}
                    transposing={transposing}
                    edit={editPrinted}
                    view={view.layout}
                    hidden={view.hidden}
                    cues={view.cues}
                    title={titleAt}
                    covered={covered}
                    onWrite={writes ? onWrite : undefined}
                    onDrag={onDrag}
                    onLengthen={onLengthen}
                    onSpace={onSpace}
                    onChordMove={onChordMove}
                    onChordPlace={onChordPlace}
                    canChordPlace={canChordPlace}
                    onSyllableMove={onSyllableMove}
                    onClefMove={onClefMove}
                    onEndingStretch={onEndingStretch}
                    onSectionMove={onSectionMove}
                    onItemMove={onItemMove}
                    onCopyTo={onCopyTo}
                    onBeam={onBeam}
                    onEighths={onEighths}
                    onArc={onArc}
                    onAccidOff={onAccidOff}
                    onSwap={onSwap}
                    onStem={onStem}
                    onStemLength={onStemLength}
                    onBeamEnd={onBeamEnd}
                    onTupletSide={onTupletSide}
                    onCross={onCross}
                    onLineEnd={onLineEnd}
                    onWedge={onWedge}
                    field={view.field}
                    fieldAnchor={onAnchor}
                    onField={onField}
                    marks={marks}
                  />
                </ScoreMenu>
              </SheetCommentsShown>
            </CaretShown>
          </AddOnDragShown>
        </ScoreLayoutShown>
      </HiddenMarksShown>
    </NoteRangesShown>
  )
}
