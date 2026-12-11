import { fullLayout, notationStyleOf } from '@/entities/piece'
import {
  MusicFontShown,
  NotationStyleShown,
  ChordPrintStyle,
  HiddenMarksShown,
  NoteRangesShown,
  LabelShiftsShown,
  ChordsBetween,
  TempoLookShown,
  TranslatedVerses,
} from '@/shared/ui/score'
import { selectPractice, selectScoreView, useSettings } from '@/entities/settings'
import { noteRanges } from '../model/instruments'
import { useCallback, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  barAt,
  isHandLayer,
  movedChord,
  movesChordAlone,
  movedClef,
  movedSyllable,
  moveMark,
  nudgeable,
  offsetOf,
  tieEndKey,
  markShiftOf,
  moveSection,
  staffLayer,
  stretchMark,
  stretchedEnding,
  notesAt,
  placesIn,
  selectionSpan,
  tapsIn,
  type Layer,
  type MarkEnd,
  type MarkRef,
  type NoteLayer,
  notesOf,
} from '@/features/score-editor'
import { midi, type CurveSide, type Midi, type StemSide, type Tick } from '@/shared/lib/music'
import {
  chordKey,
  singleStaff,
  staffPlace,
  type LabelShifts,
  type NoteRanges,
  type StaffId,
} from '@/shared/lib/notation'

const NO_SHIFTS: LabelShifts = {}
import { usePlay } from '@/shared/lib/services'
import {
  ScoreSheet,
  type EditPrinted,
  type SheetField,
  SheetCommentsShown,
  AddOnDragShown,
  type SheetComments,
  type SheetMarks,
} from '@/widgets/score-sheet'
import { useCommentForm } from '../model/comment-form'
import { useComments } from '../model/use-comments'
import { PageTextStyle, say, type TitlePlace } from '@/shared/ui'
import { shiftedLayout } from '../model/shifted-layout'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { useGestureList } from '../model/use-gesture-list'
import { useHeardPlayhead } from '../model/use-heard-playhead'
import { PrintedEdit } from './PrintedEdit'
import { ScoreMenu } from './ScoreMenu'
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
    store,
    heard,
    actions: { dispatch },
    view,
  } = useScoreEditorContext()
  const playhead = useHeardPlayhead(heard)
  const draft = useEditorState((state) => state.draft)
  const { t } = useTranslation('editor')
  const caret = useEditorState((state) => state.caret)
  const addOnDrag = useEditorState((state) => state.addOnDrag)
  const layer = useEditorState((state) => state.layer)
  const selection = useEditorState((state) => state.selection)
  const chordNote = useEditorState((state) => state.chordNote)
  const grace = useEditorState((state) => state.grace)
  const mark = useEditorState((state) => state.mark)
  const moreMarks = useEditorState((state) => state.moreMarks)
  const chosen = useMemo(() => (selection ? selectionSpan(selection) : null), [selection])
  const rangesShown = useSettings((state) => selectScoreView(state).outOfRange)
  const transposing = useSettings((state) => selectScoreView(state).transposing)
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
      dispatch({ type: 'key', key, time: performance.now() })
    },
    [dispatch],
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
      dispatch({ type: 'layout', layout: { ...draft.layout, staffSpace }, joins }),
    [dispatch, draft.layout],
  )
  const onChordMove = useCallback(
    (from: Tick, to: Tick, joins: boolean) => {
      if (!joins && !movedChord(draft, from, to)) return false
      dispatch({ type: 'moveChord', from, to, joins })
      return true
    },
    [dispatch, draft],
  )
  const canChordPlace = useCallback(
    (from: Tick, to: Tick) => movesChordAlone(draft, from, to),
    [draft],
  )
  const onChordPlace = useCallback(
    (from: Tick, to: Tick, x: number, y: number, joins: boolean) => {
      if (to !== from && !movesChordAlone(draft, from, to)) return false
      if (to !== from) dispatch({ type: 'moveChord', from, to, joins })
      const cleared = shiftedLayout(draft.layout ?? {}, chordKey(from), 0, 0)
      dispatch({ type: 'layout', layout: shiftedLayout(cleared, chordKey(to), x, y), joins: true })
      return true
    },
    [dispatch, draft],
  )
  const onSyllableMove = useCallback(
    (verse: number, from: Tick, to: Tick, joins: boolean) => {
      if (!joins && !movedSyllable(draft, verse, from, to)) return false
      dispatch({ type: 'moveSyllable', verse, from, to, joins })
      return true
    },
    [dispatch, draft],
  )
  const onSectionMove = useCallback(
    (section: number, to: number, joins: boolean) => {
      if (!joins && moveSection(draft, section, to) === draft) return false
      dispatch({ type: 'moveSection', section, to, joins })
      return true
    },
    [dispatch, draft],
  )
  const onLabelShift = useCallback(
    (key: string, x: number, y: number, joins: boolean) => {
      const layout = draft.layout ?? {}
      const next = shiftedLayout(layout, key, x, y)
      if (!joins && JSON.stringify(next) === JSON.stringify(layout)) return false
      dispatch({ type: 'layout', layout: next, joins })
      return true
    },
    [dispatch, draft],
  )
  const onClefMove = useCallback(
    (staff: StaffId, from: number, to: number, joins: boolean) => {
      const hand = staffLayer(staff)
      if (!isHandLayer(hand)) return false
      if (!joins && !movedClef(draft, hand, from, to)) return false
      dispatch({ type: 'moveClef', hand, from, to, joins })
      return true
    },
    [dispatch, draft],
  )
  const onEndingStretch = useCallback(
    (bar: number, to: number, joins: boolean) => {
      if (!joins && !stretchedEnding(draft, bar, to)) return false
      dispatch({ type: 'stretchEnding', bar, to, joins })
      return true
    },
    [dispatch, draft],
  )
  const onBeam = useCallback(
    (to: NoteLayer, from: Tick, last: Tick | null) => {
      if (last !== null && !notesOf(draft, to).some((n) => n.startTick === last)) {
        say(t('beamTiedHalf'))
        return
      }
      dispatch({ type: 'place', tick: from, layer: to, extend: false })
      if (last !== null) dispatch({ type: 'place', tick: last, layer: to, extend: true })
      dispatch({ type: 'beam', beam: last === null ? 'break' : 'join' })
    },
    [dispatch, draft, t],
  )
  const onAccidOff = useCallback(
    (layer: NoteLayer, at: Tick, key: Midi) => {
      const held = notesOf(draft, layer).find((n) => n.startTick === at && n.midi === key)
      if (!held) return
      dispatch({ type: 'place', tick: at, layer, key, extend: false })
      dispatch(
        held.courtesy
          ? { type: 'courtesy' }
          : { type: 'accidental', accidental: held.spelled.accidental },
      )
    },
    [dispatch, draft],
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
          offsetOf(draft, {
            layer: to,
            tick: first,
            kind: end === 'start' ? 'beamHead' : 'beamTail',
          }) + by,
      }),
    [dispatch, draft],
  )
  const onCross = useCallback(
    (to: 'upper' | 'lower', joins: boolean) => dispatch({ type: 'cross', to, joins }),
    [dispatch],
  )
  const onLineEnd = useCallback(
    (move: 'push' | 'pull', tick: Tick, end: Tick) => {
      const { draft: now } = store.getState()
      dispatch({
        type: 'lineEnd',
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
        if (!joins && moveMark(draft, from, to, layer) === draft) return false
        dispatch({
          type: 'moveMark',
          from: from.tick,
          to,
          layers: { from: from.layer, to: layer },
          joins,
        })
        return true
      },
      placeOf: (ref: MarkRef) =>
        nudgeable(ref) ? { along: markShiftOf(draft, ref), by: offsetOf(draft, ref) } : null,
      onPlace: (along: number, by: number, joins: boolean) => {
        if (!mark) return false
        dispatch({ type: 'placeMark', along, by, joins })
        return true
      },
      onFlip: () => dispatch({ type: 'flip' }),
      onRemove: () => {
        if (mark) dispatch({ type: 'delete' })
      },
      onCopy: (tick: Tick, layer: NoteLayer) => dispatch({ type: 'copyTo', tick, layer }),
      onArch: (depth: number, joins: boolean) => {
        if (!mark) return false
        dispatch({ type: 'arch', depth, joins })
        return true
      },
      slurEndOf: (end: MarkEnd) => {
        if (!mark) return 0
        if (!mark.kind.startsWith('tie'))
          return offsetOf(draft, { ...mark, kind: end === 'start' ? 'slurHead' : 'slurTail' })
        const key = tieEndKey(draft, mark, end)
        return key ? offsetOf(draft, key) : 0
      },
      onSlurEnd: (end: MarkEnd, by: number, joins: boolean) => {
        if (!mark) return false
        dispatch({ type: 'slurEnd', end, by, joins })
        return true
      },
      onStretch: (from: Tick, end: MarkEnd, to: Tick, joins: boolean) => {
        if (!mark) return false
        if (!joins && stretchMark(draft, { ...mark, tick: from }, end, to).draft === draft)
          return false
        dispatch({ type: 'stretchMark', from, end, to, joins })
        return true
      },
    }),
    [mark, moreMarks, dispatch, draft],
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
        <PageTextStyle value={fullLayout(draft.layout).text}>
          <MusicFontShown value={fullLayout(draft.layout).font}>
            <NotationStyleShown value={notationStyleOf(draft.layout)}>
              <ChordPrintStyle value={fullLayout(draft.layout).chordPrint}>
                <LabelShiftsShown value={draft.layout?.labelShifts ?? NO_SHIFTS}>
                  <ChordsBetween value={fullLayout(draft.layout).chordPlace === 'between'}>
                    <TempoLookShown value={fullLayout(draft.layout).tempoLook}>
                      <TranslatedVerses value={fullLayout(draft.layout).translations}>
                        <AddOnDragShown value={addOnDrag}>
                          <SheetCommentsShown value={sheetComments}>
                            <ScoreMenu>
                              <ScoreSheet
                                touchRoom={addOnDrag}
                                draft={draft}
                                caret={caret}
                                playhead={playhead}
                                chordNote={
                                  chordNote === null ? null : midi(chordNote + shiftOf(layer))
                                }
                                grace={grace}
                                layer={layer}
                                selection={chosen}
                                onPlace={onPlace}
                                onReach={onReach}
                                onDeselect={onDeselect}
                                placesOf={placesOf}
                                tapsOf={tapsOf}
                                chordNames={view.chordNames}
                                fingers={view.fingers}
                                names={named}
                                lyrics={view.lyrics}
                                transposing={transposing}
                                edit={editPrinted}
                                view={view.layout}
                                hidden={view.hidden}
                                title={titleAt}
                                covered={covered}
                                onWrite={onWrite}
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
                                onLabelShift={onLabelShift}
                                onCopyTo={onCopyTo}
                                onBeam={onBeam}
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
                        </AddOnDragShown>
                      </TranslatedVerses>
                    </TempoLookShown>
                  </ChordsBetween>
                </LabelShiftsShown>
              </ChordPrintStyle>
            </NotationStyleShown>
          </MusicFontShown>
        </PageTextStyle>
      </HiddenMarksShown>
    </NoteRangesShown>
  )
}
