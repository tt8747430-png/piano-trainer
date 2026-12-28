import { useTextScale } from '@piano/ui/music'
import type { SheetGestures } from '../model/gestures'
import type { SheetPlayhead } from '../model/use-heard-playhead'
import {
  Fragment,
  use,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
  type RefObject,
} from 'react'
import { MessageSquare } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { SheetCommentsShown } from '../model/sheet-comments'
import { AddOnDragShown } from '../model/add-on-drag'
import { LongPressOver } from '../model/long-press-over'
import { NoteGrip } from './NoteGrip'
import { PointerShadow, ShadowNote, type PointerShadowHandle } from './ShadowNote'
import { shadowAt } from '../model/shadow-note'
import { TouchLoupe, type LoupeAt } from './TouchLoupe'
import { STAFF_SPACE, isHandLayer, staffLayer, type Layer } from '@/entities/piece'
import {
  TUPLET_WORDS,
  type SheetField,
  lassoTarget,
  nearestInBar,
  noteDropTarget,
} from '@/features/edit-score'
import { cn, doneTick, GRIP_HOOK, stepTick, zoomOf } from '@piano/ui/lib'
import { hasFinePointer } from '@/shared/lib'
import { useBarName } from '@/shared/i18n'
import {
  printedBarNumber,
  keySignature,
  printedChord,
  TICKS_PER_BEAT,
  type Barline,
  type Midi,
  type Tick,
} from '@piano/music'
import {
  barRef,
  CHORD_ROW_REF,
  chordRef,
  moveOf,
  noteRef,
  REST,
  ROW,
  SYMBOL,
  TEXT,
  verseRef,
  type MoveTarget,
  staffClefAt,
  type BeatMark,
  type StaffId,
  type TimedMusic,
} from '@piano/music/notation'
import {
  MARK,
  pickAt,
  Playhead,
  rowChords,
  useChordLift,
  ScoreMark,
  MovesShown,
  spaceOf,
  ChordsBetween,
  HiddenMarksShown,
  staffGapMiddle,
  useSheetChoice,
  leftAt,
  xAtTick,
  type ScoreLayout,
  type SheetPoint,
} from '@piano/ui/score'
import {
  layerAt,
  layerOfNote,
  staffOfLayer,
  stavesSpan,
  type SystemBars,
} from '../model/system-music'
import { chordRow, chosenBand } from '../model/chosen-band'
import {
  chordFieldBox,
  chordRowTick,
  fingeringFieldBox,
  syllableBox,
  lyricsFieldBox,
  type FieldBox,
} from '../model/field-place'
import { nearestPlace, roomAt } from '../model/nearest'
import { atCaret } from '../model/at-caret'
import { noteAtStaffY, stepsDragged } from '../model/staff-pitch'
import type { EditPrinted, Printed } from '../model/printed'
import { EditorCaret } from './EditorCaret'
import { AlongTargets } from './AlongTargets'
import { ChordBoxes } from './ChordBoxes'
import { StemTips } from './StemTips'
import { leftToScroll, tapThrough } from '../model/tap-through'
import { AccidGrips } from './AccidGrips'
import { ArcGrip } from './ArcGrip'
import { SystemLabels } from './SystemLabels'
import { MarkTargets, type SheetMarks } from './MarkTargets'
import { PrintedSigns } from './PrintedSigns'
import { StaffNames } from './StaffNames'
import { useDragAlong } from './use-drag-along'
import { ScoreTarget } from './ScoreTarget'
import { around, reaching } from '../model/target-box'
import { useTouchTarget } from './use-touch-target'
import { useMoveGrab } from './use-move-grab'
import { useScoreDrag } from '../model/use-score-drag'

const CHORD_REACH = 3.5
const LENGTH_STEP = 3
const GAP_GRIP = 12
const SHADOW_REACH = 6
const BAR_MARK_REACH = 6
const BARLINE_REACH = 10

type PrintedBarline = 'repeatStart' | 'repeatEnd' | Exclude<Barline, 'repeat'>
const AXIS_SLIP = 6

const PLACEABLE: ReadonlySet<string> = new Set([
  'rehearsal',
  'segno',
  'coda',
  'times',
  'fine',
  'toCoda',
  'jump',
])

export function SystemOverlay({
  layout,
  music,
  system: system,
  layer,
  caret,
  chordNote = null,
  playhead,
  nextLine,
  scroller,
  selection,
  onPlace,
  onReach,
  onDeselect,
  placesOf,
  tapsOf,
  chordSymbols,
  beats,
  row,
  labels,
  headings,
  edit,
  onWrite,
  onDrag,
  onLengthen,
  onSpace,
  onChordMove,
  onChordPlace,
  canChordPlace,
  onSyllableMove,
  onClefMove,
  onEndingStretch,
  onSectionMove,
  onItemMove,
  onCopyTo,
  onBeam,
  onEighths,
  onArc,
  onAccidOff,
  onSwap,
  onCross,
  onLineEnd,
  onStem,
  onStemLength,
  onBeamEnd,
  onTupletSide,
  onWedge,
  gap,
  field = null,
  fieldAnchor,
  onField,
  marks,
}: SheetGestures & {
  marks?: SheetMarks | undefined
  field?: SheetField | null | undefined
  row: number
  labels: number
  headings: readonly string[]
  gap: number
  layout: ScoreLayout
  music: TimedMusic
  system: SystemBars
  layer: Layer
  caret: Tick | null
  chordNote?: Midi | null
  playhead: SheetPlayhead | null
  nextLine: (() => HTMLElement | null) | undefined
  scroller?: RefObject<HTMLElement | null> | undefined
  selection: { readonly from: Tick; readonly to: Tick; readonly staves?: readonly Layer[] } | null
  chordSymbols: boolean
  beats: readonly BeatMark[]
  edit: EditPrinted
}) {
  const { t } = useTranslation('editor')
  const chosenBar = (bar: number) =>
    caret !== null &&
    system.bars.some(
      ({ index, start, bar: placed }) =>
        index === bar &&
        system.start + caret >= start &&
        system.start + caret < start + placed.ticks,
    )
  const chosenTick = (item: { readonly from: Tick }) =>
    caret !== null && item.from === system.start + caret
  const grabMark = useMoveGrab(layout, onItemMove)
  const moves = use(MovesShown)
  const rowY = moveOf(moves, CHORD_ROW_REF, ROW)?.y ?? 0
  const lifted = useRef(0)
  const liftLine = (target: MoveTarget, by: number, joins: boolean) => {
    if (!onItemMove) return false
    if (!joins) lifted.current = moveOf(moves, target.ref, target.part)?.y ?? 0
    const y = Math.round(lifted.current - by / (spaceOf(layout) / 2))
    return onItemMove(target, { x: 0, y }, joins)
  }
  const barName = useBarName()
  const least = useTouchTarget()
  const comments = use(SheetCommentsShown)
  const chordScale = useTextScale('chords')
  const middle = use(ChordsBetween) ? staffGapMiddle(layout) : null
  const chordLift = useChordLift(layout, { row, size: labels, labelled: true })
  const chordTop = (size: number) => (middle === null ? -chordLift(size) - size : middle - size / 2)
  const hiddenShown = use(HiddenMarksShown)
  const printed = chordSymbols
    ? rowChords(layout, music.chords, labels * chordScale, hiddenShown)
    : []
  const caretStaff = staffOfLayer(layout.staves, layer)
  const placeOf = (open: SheetField, at: Tick): FieldBox | null => {
    if (open.kind === 'chord') {
      if (layer !== 'chords' || !chordSymbols) return null
      const there = printed.find((chord) => chord.startTick === at)
      const half = spaceOf(layout) / 2
      const own = moveOf(moves, chordRef(system.start + at), SYMBOL)
      const size = there?.size ?? printed[0]?.size ?? row / 2
      const box = chordFieldBox(layout, printed, at, row)
      return {
        left: box.left + (own?.x ?? 0) * half,
        top: chordTop(size) - (rowY + (own?.y ?? 0)) * half,
        width: box.width,
        height: size,
      }
    }
    if (!caretStaff) return null
    return open.kind === 'lyrics'
      ? lyricsFieldBox(layout, caretStaff.staff, at, open.verse)
      : fingeringFieldBox(layout, caretStaff.staff, at, chordNote ?? undefined)
  }
  const fieldBox = field && caret !== null ? placeOf(field, caret) : null
  const end = system.start + system.bars.reduce((sum, placed) => sum + placed.bar.ticks, 0)
  const inLine = (tick: Tick) => tick >= system.start && tick < end
  const xOfTick = (tick: Tick) => xAtTick(layout, tick - system.start)
  const barAtTick = (tick: Tick) => {
    const placed = system.bars.find(
      (each) => tick >= each.start && tick < each.start + each.bar.ticks,
    )
    const index = placed?.index ?? system.bars[0]?.index ?? 0
    return system.numbers[index] ?? printedBarNumber([], index, system.pickup)
  }
  const chordItems = printed.map((chord, at) => {
    const reach = Math.max(CHORD_REACH * chord.size, least)
    const height = Math.max(row, reach)
    const before = printed[at - 1]
    const after = printed[at + 1]
    const from = before ? (before.x + before.width + chord.x) / 2 : 0
    const to = after ? (chord.x + chord.width + after.x) / 2 : layout.width
    const want = Math.max(chord.width, reach)
    const centre = chord.x + chord.width / 2
    const left = Math.max(from, Math.min(chord.x, centre - want / 2, to - want))
    const right = Math.min(to, Math.max(chord.x + chord.width, left + want))
    const half = spaceOf(layout) / 2
    const own = moveOf(moves, chordRef(system.start + chord.startTick), SYMBOL)
    return {
      key: String(chord.startTick),
      from: system.start + chord.startTick,
      x: chord.x,
      width: chord.width,
      size: chord.size,
      box: {
        left: left + (own?.x ?? 0) * half,
        top: chordTop(chord.size) + (chord.size - height) / 2 - (rowY + (own?.y ?? 0)) * half,
        width: right - left,
        height,
      },
      name: t('printed.markAt', {
        mark: chord.symbol,
        bar: barAtTick(system.start + chord.startTick),
      }),
    }
  })
  const chordChosen =
    layer === 'chords' &&
    caret !== null &&
    field?.kind !== 'chord' &&
    printed.some((chord) => chord.startTick === caret)
      ? system.start + caret
      : null
  const placeAt = (tick: Tick) => {
    const placed = system.bars.find(
      (each) => tick >= each.start && tick < each.start + each.bar.ticks,
    )
    const beat = Math.round(((tick - (placed?.start ?? tick)) / TICKS_PER_BEAT + 1) * 100) / 100
    return t('printed.placeAt', { bar: barAtTick(tick), beat })
  }
  const sungStaff = caretStaff?.staff
  const syllables = (layout.syllables ?? []).filter((syllable) => syllable.staff === sungStaff)
  const syllableItems = syllables.map((syllable) => ({
    key: `${syllable.verse} ${syllable.tick}`,
    from: system.start + syllable.tick,
    x: xAtTick(layout, syllable.tick),
    box: syllableBox(layout, syllable),
    name: t('printed.markAt', {
      mark: t('printed.mark.syllable'),
      bar: barAtTick(system.start + syllable.tick),
    }),
    verse: syllable.verse,
    staff: syllable.staff,
  }))
  const enters = onWrite !== undefined && selection === null && hasFinePointer()
  const underCaret = (rest: { staff: StaffId; tick: Tick }) =>
    enters && rest.tick === caret && staffLayer(rest.staff) === layer
  const rests = (layout.rests ?? []).filter((rest) => !underCaret(rest))
  const restItems = rests.map((rest) => ({
    key: `${rest.staff} ${system.start + rest.tick}`,
    target: { ref: noteRef(staffLayer(rest.staff), system.start + rest.tick), part: REST },
    from: system.start + rest.tick,
    x: rest.left,
    box: {
      left: rest.left - 4,
      top: rest.top - 4,
      width: rest.right - rest.left + 8,
      height: rest.bottom - rest.top + 8,
    },
    name: t('printed.markAt', {
      mark: t('printed.mark.rest'),
      bar: barAtTick(system.start + rest.tick),
    }),
    staff: rest.staff,
  }))
  const sungPlaces = (layout.columns ?? [])
    .filter((column) => column.staff === sungStaff)
    .map((column) => system.start + column.tick)
  const chosen = chosenBand(layout, system.start, selection, {
    row,
    staff: stavesSpan(
      (selection?.staves ?? [layer]).flatMap((each) => staffOfLayer(layout.staves, each) ?? []),
    ),
    beats,
  })
  const caretOnNote =
    caret !== null &&
    layer !== 'chords' &&
    music.notes.some((n) => layerOfNote(n) === layer && n.startTick === caret)
  const pointOf = (event: MouseEvent<HTMLButtonElement>, index: number): SheetPoint => {
    const measure = layout.measures[index]
    const box = event.currentTarget.getBoundingClientRect()
    const zoom = zoomOf(event.currentTarget, box)
    return {
      x: (measure?.x ?? 0) + (event.clientX - box.left) / zoom,
      y: (event.clientY - box.top) / zoom - row,
    }
  }
  const caretX =
    enters && caret !== null && caretStaff && !caretOnNote
      ? leftAt(layout, caret, [caretStaff.staff])
      : null
  const writeAt = (index: number, { x, y }: SheetPoint) => {
    const placed = system.bars[index]
    if (!placed) return null
    const target = layerAt(y, layout, chordSymbols)
    if (target === layer && caret !== null && atCaret(x, caretX, spaceOf(layout)))
      return { target, tick: system.start + caret, y }
    const end = placed.start + placed.bar.ticks
    const aims = hasFinePointer() ? placesOf : tapsOf
    const places = aims(target).filter((tick) => tick >= placed.start && tick < end)
    const tick = nearestPlace(places, x, (at) => xAtTick(layout, at - system.start))
    return { target, tick: tick ?? placed.start, y }
  }
  const enter = (index: number, point: { target: Layer; tick: Tick; y: number }) => {
    const lines = staffOfLayer(layout.staves, point.target)
    if (!lines || !onWrite) return
    const clef = staffClefAt(music, index, lines.staff)
    const { midi } = noteAtStaffY(clef, point.y, lines, music.bars[index]?.key ?? music.key)
    onWrite(point.tick, point.target, midi)
  }
  const chooseAt = (index: number, point: SheetPoint | null, extend: boolean, held: boolean) => {
    const placed = system.bars[index]
    const measure = layout.measures[index]
    if (!placed || !measure) return
    if (!point) {
      onPlace(placed.start, layer, extend)
      return
    }
    const target = layerAt(point.y, layout, chordSymbols)
    const end = placed.start + placed.bar.ticks
    const inBar = (tick: Tick) => tick >= placed.start && tick < end
    const xOf = (at: Tick) => xAtTick(layout, at - system.start)
    if (target === 'chords' && onField && !extend && !held) {
      const places = placesOf('chords')
        .filter(inBar)
        .map((tick) => tick - system.start)
      const tick = chordRowTick(printed, places, point.x, (at) => xAtTick(layout, at))
      onField({ kind: 'chord' }, tick === undefined ? placed.start : system.start + tick, 'chords')
      return
    }
    if (target === 'chords') {
      const tick = nearestPlace(tapsOf('chords').filter(inBar), point.x, xOf)
      onPlace(tick ?? placed.start, 'chords', extend)
      return
    }
    const picked = pickAt(layout, point.x, point.y)
    if (picked) {
      const key = picked.index === undefined ? undefined : picked.midi
      if (picked.grace)
        onPlace(system.start + picked.tick, staffLayer(picked.staff), extend, undefined, true)
      else onPlace(system.start + picked.tick, staffLayer(picked.staff), extend, key)
      return
    }
    const notes = music.notes.filter((n) => layerOfNote(n) === target)
    const places = tapsOf(target)
      .filter(inBar)
      .map((tick) => ({ tick, empty: !notes.some((n) => n.startTick === tick - system.start) }))
    const room = roomAt(places, point.x, xOf, {
      start: measure.x,
      end: measure.x + measure.width,
      lead: MARK.lead * spaceOf(layout),
    })
    const aimed = writeAt(index, point)
    if (
      enters &&
      !extend &&
      !held &&
      caret !== null &&
      target === layer &&
      aimed?.tick === system.start + caret
    ) {
      enter(index, aimed)
      return
    }
    if (room !== undefined) onPlace(room, target, extend)
    else if (!extend) onDeselect()
  }
  const pulled = useRef<{
    lines: { readonly top: number; readonly bottom: number }
    applied: number
    lengthened: number
  } | null>(null)
  const grab = (point: SheetPoint) => {
    pulled.current = null
    if (!onDrag) return false
    const picked = pickAt(layout, point.x, point.y)
    if (!picked || picked.grace) return false
    const target = staffLayer(picked.staff)
    const lines = staffOfLayer(layout.staves, target)
    if (!lines) return false
    const at = system.start + picked.tick
    const inChoice =
      selection !== null &&
      (selection.staves ?? [layer]).includes(target) &&
      at >= selection.from &&
      at < selection.to
    if (!inChoice) onPlace(at, target, false, picked.index === undefined ? undefined : picked.midi)
    pulled.current = { lines, applied: 0, lengthened: 0 }
    return true
  }
  const stretch = (dx: number) => {
    const held = pulled.current
    if (!held || !onLengthen) return
    const steps = Math.trunc(dx / (LENGTH_STEP * spaceOf(layout)))
    if (steps === held.lengthened) return
    onLengthen(steps - held.lengthened, held.lengthened !== 0)
    pulled.current = { ...held, lengthened: steps }
  }
  const pull = (dy: number) => {
    const held = pulled.current
    if (!held || !onDrag) return
    const steps = stepsDragged(dy, held.lines)
    if (steps === held.applied) return
    onDrag(steps - held.applied, held.applied !== 0)
    pulled.current = { ...held, applied: steps }
  }
  const barEnds = system.bars.map((placed) => placed.index)
  const barEndX = (bar: number) => {
    const measure = layout.measures[barEnds.indexOf(bar)]
    return measure ? measure.x + measure.width : 0
  }
  const stretchEnding = useDragAlong<{ from: number; x: number }>({
    places: barEnds,
    xOf: barEndX,
    onMove: (item, to, joins) => onEndingStretch?.(item.from, to, joins) ?? false,
    chosen: (item) => chosenBar(item.from),
  })
  const choice = useSheetChoice({
    at: (start, point, extend, held) =>
      chooseAt(
        system.bars.findIndex((placed) => placed.start === start),
        point,
        extend,
        held,
      ),
    reach: onReach,
    copy: (start, point) => {
      if (!onCopyTo) return false
      const written = writeAt(
        system.bars.findIndex((placed) => placed.start === start),
        point,
      )
      if (!written || written.target === 'chords') return false
      onCopyTo(written.tick, written.target)
      return true
    },
    grab: (_start, point) => grab(point),
    pull,
    stretch: onLengthen ? stretch : undefined,
  })
  const write = (index: number) => (event: MouseEvent<HTMLButtonElement>) => {
    const at = pointOf(event, index)
    const head = pickAt(layout, at.x, at.y)
    if (head && head.index !== undefined && !head.grace) {
      onPlace(system.start + head.tick, staffLayer(head.staff), false)
      return
    }
    const point = writeAt(index, at)
    if (!point || point.target === 'chords') return
    if (!onWrite) {
      onPlace(point.tick, point.target, false)
      return
    }
    enter(index, point)
  }
  const shadow = useRef<PointerShadowHandle>(null)
  const hide = () => {
    shadow.current?.show(null)
  }
  const hover = (index: number) => (event: MouseEvent<HTMLButtonElement>) => {
    if (!onWrite || event.buttons !== 0 || !hasFinePointer()) return
    const point = writeAt(index, pointOf(event, index))
    const lines =
      point && point.target !== 'chords' ? staffOfLayer(layout.staves, point.target) : null
    if (!point || !lines) {
      hide()
      return
    }
    const tick = point.tick - system.start
    const left = caretX !== null && tick === caret ? caretX : xAtTick(layout, tick)
    shadow.current?.show(shadowAt(lines, left, point.y, SHADOW_REACH))
  }
  const drag = useRef<{
    x: number
    y: number
    applied: number
    axis: 'pitch' | 'time' | null
    stepped: boolean
    crossing: 'above' | 'below' | null
    adding?: Midi | null
  } | null>(null)
  const addOnDrag = use(AddOnDragShown)
  const followPress = useScoreDrag()
  const endLongPress = use(LongPressOver)
  const fingerNote = (event: PointerEvent<HTMLDivElement>): Midi | null => {
    const sheet = event.currentTarget.offsetParent
    if (caret === null || !caretStaff || !(sheet instanceof HTMLElement)) return null
    const at = system.start + caret
    const index = system.bars.findIndex(
      (placed) => at >= placed.start && at < placed.start + placed.bar.ticks,
    )
    if (index < 0) return null
    const box = sheet.getBoundingClientRect()
    const y = (event.clientY - box.top) / zoomOf(sheet, box)
    const clef = staffClefAt(music, index, caretStaff.staff)
    return noteAtStaffY(clef, y, caretStaff, music.bars[index]?.key ?? music.key).midi
  }
  const heldHeads =
    caretOnNote && !marks?.chosen.length
      ? (layout.heads ?? []).filter(
          (head) => head.tick === caret && head.staff === caretStaff?.staff,
        )
      : []
  const [crossTo, setCrossTo] = useState<StaffId | null>(null)
  const [loupe, setLoupe] = useState<Omit<LoupeAt, 'x'> | null>(null)
  const showLoupe = (event: PointerEvent<HTMLDivElement>, adds = false) => {
    const sheet = event.currentTarget.offsetParent
    if (event.pointerType !== 'touch' || caret === null || !(sheet instanceof HTMLElement)) return
    const box = sheet.getBoundingClientRect()
    const y = (event.clientY - box.top) / zoomOf(sheet, box)
    setLoupe({
      sheet,
      y,
      finger: { x: event.clientX, y: event.clientY },
      shadow: adds && caretStaff ? shadowAt(caretStaff, caretX ?? xAtTick(layout, caret), y) : null,
    })
  }
  const otherHand = (
    event: PointerEvent<HTMLDivElement>,
  ): { staff: StaffId; to: 'above' | 'below' } | null => {
    if (!onCross || !caretStaff || !isHandLayer(layer)) return null
    const sheet = event.currentTarget.offsetParent
    if (!(sheet instanceof HTMLElement)) return null
    const box = sheet.getBoundingClientRect()
    const y = (event.clientY - box.top) / zoomOf(sheet, box)
    const other: StaffId = caretStaff.staff === 'treble' ? 'bass' : 'treble'
    const lines = layout.staves[other]
    if (!lines || y < lines.top - spaceOf(layout) || y > lines.bottom + spaceOf(layout)) return null
    return { staff: other, to: other === 'bass' ? 'below' : 'above' }
  }
  const grip = {
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      event.currentTarget.setPointerCapture(event.pointerId)
      const adding =
        addOnDrag && event.pointerType === 'touch' && onWrite ? fingerNote(event) : undefined
      drag.current = {
        x: event.clientX,
        y: event.clientY,
        applied: 0,
        axis: null,
        stepped: false,
        crossing: null,
        ...(adding === undefined ? {} : { adding }),
      }
      if (adding === undefined && !caretOnNote) drag.current = null
      if (adding === undefined) return
      endLongPress()
      showLoupe(event, true)
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      const held = drag.current
      if (!held || !caretStaff || caret === null) return
      if (held.adding !== undefined) {
        const adding = fingerNote(event)
        if (adding !== held.adding) stepTick()
        drag.current = { ...held, adding }
        showLoupe(event, true)
        return
      }
      const zoom = zoomOf(event.currentTarget, event.currentTarget.getBoundingClientRect())
      const dx = (event.clientX - held.x) / zoom
      const dy = (event.clientY - held.y) / zoom
      const axis =
        held.axis ??
        (Math.hypot(dx, dy) < AXIS_SLIP ? null : Math.abs(dx) > Math.abs(dy) ? 'time' : 'pitch')
      if (axis === null) return
      endLongPress()
      if (axis === 'pitch') {
        if (!onDrag) return
        const across = otherHand(event)
        if (across) {
          if (held.applied !== 0) onDrag(-held.applied, true)
          setCrossTo(across.staff)
          drag.current = { ...held, axis, applied: 0, crossing: across.to }
          return
        }
        if (held.crossing) setCrossTo(null)
        const steps = stepsDragged(dy, caretStaff)
        if (steps === held.applied && held.axis) {
          if (held.crossing) drag.current = { ...held, crossing: null }
          return
        }
        if (steps !== held.applied) {
          onDrag(steps - held.applied, held.stepped)
          stepTick()
        }
        showLoupe(event)
        drag.current = {
          ...held,
          axis,
          applied: steps,
          crossing: null,
          stepped: held.stepped || steps !== held.applied,
        }
        return
      }
      if (!onSwap) return
      const onsets = (layout.columns ?? [])
        .filter((column) => column.staff === caretStaff.staff)
        .map((column) => xAtTick(layout, column.tick))
        .toSorted((a, b) => a - b)
      const from = onsets.findIndex((x) => Math.abs(x - xAtTick(layout, caret)) < 1)
      const start = onsets[from]
      if (from < 0 || start === undefined) return
      const want = onsets.reduce(
        (best, x, at) =>
          Math.abs(x - (start + dx)) < Math.abs((onsets[best] ?? 0) - (start + dx)) ? at : best,
        from,
      )
      const steps = want - from
      if (steps === held.applied) {
        if (!held.axis) drag.current = { ...held, axis }
        return
      }
      const direction = steps > held.applied ? 1 : -1
      onSwap(direction, held.applied !== 0)
      stepTick()
      showLoupe(event)
      drag.current = { ...held, axis, applied: held.applied + direction }
    },
    onPointerUp: (event: PointerEvent<HTMLDivElement>) => {
      const held = drag.current
      if (held?.adding !== undefined) {
        if (held.adding !== null && caret !== null && onWrite && layer !== 'chords') {
          onWrite(system.start + caret, layer, held.adding)
          doneTick()
        }
        setLoupe(null)
        drag.current = null
        return
      }
      if (held?.axis === null) tapThrough(event)
      if (held?.crossing) onCross?.(held.crossing, held.stepped)
      if (held && (held.stepped || held.applied !== 0)) doneTick()
      setCrossTo(null)
      setLoupe(null)
      drag.current = null
    },
    onPointerCancel: () => {
      setCrossTo(null)
      setLoupe(null)
      drag.current = null
    },
  }
  const stacked = Object.values(layout.staves)
    .flatMap((lines) => (lines ? [lines] : []))
    .sort((a, b) => a.top - b.top)
  const gaps = stacked.slice(1).map((lower, index) => {
    const above = stacked[index]?.bottom ?? lower.top
    const words = (layout.syllables ?? [])
      .filter((syllable) => syllable.top >= above && syllable.bottom <= lower.top)
      .reduce((lowest, syllable) => Math.max(lowest, syllable.bottom), above)
    return (words + lower.top - GAP_GRIP) / 2
  })
  const spaced = useRef<{
    y: number
    start: number
    shown: number
    moved: boolean
  } | null>(null)
  const gapGrip = {
    onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === 'touch') return
      event.currentTarget.setPointerCapture(event.pointerId)
      spaced.current = { y: event.clientY, start: gap, shown: gap, moved: false }
    },
    onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
      const held = spaced.current
      if (!held || !onSpace) return
      const zoom = zoomOf(event.currentTarget, event.currentTarget.getBoundingClientRect())
      const moved = (event.clientY - held.y) / zoom / spaceOf(layout)
      const stepped = held.start + Math.round(moved / STAFF_SPACE.step) * STAFF_SPACE.step
      const spaces = Math.min(STAFF_SPACE.max, Math.max(STAFF_SPACE.min, stepped))
      if (spaces === held.shown) return
      onSpace(spaces, held.moved)
      spaced.current = { ...held, shown: spaces, moved: true }
    },
    onPointerUp: () => {
      spaced.current = null
    },
    onPointerCancel: () => {
      spaced.current = null
    },
  }
  return (
    <>
      {chosen ? <ScoreMark slot="notes-chosen" kind="band" box={chosen} /> : null}
      <PointerShadow ref={shadow} />
      {loupe?.shadow ? <ShadowNote at={loupe.shadow} /> : null}
      {caret === null ? null : (
        <EditorCaret
          layout={layout}
          layer={layer}
          tick={caret}
          chords={chordRow(layout, row)}
          shown={
            !selection && chordChosen === null && field?.kind !== 'chord' && !marks?.chosen.length
          }
        />
      )}
      {playhead ? (
        <Playhead
          layout={layout}
          tick={playhead.tick - system.start}
          clock={() => {
            const at = playhead.clock()
            return at === null ? null : at - system.start
          }}
          scroller={scroller}
          playing={playhead.after !== null}
          nextLine={nextLine}
        />
      ) : null}
      <SystemLabels
        layout={layout}
        music={music}
        labels={system.labels}
        bars={system.bars.map((placed) => placed.index)}
        from={system.start}
        onSectionMove={onSectionMove}
        onItemMove={onItemMove}
        headings={headings}
        chordSymbols={chordSymbols}
        row={row}
        size={labels}
        edit={edit}
      />
      {fieldBox ? (
        <div
          ref={fieldAnchor}
          aria-hidden
          data-slot="field-anchor"
          className="pointer-events-none absolute"
          style={{ ...fieldBox }}
        />
      ) : null}
      {crossTo && layout.staves[crossTo] ? (
        <div
          aria-hidden
          data-slot="cross-to"
          className="pointer-events-none absolute inset-x-0 z-20 rounded-control bg-chosen-edge/10"
          style={{
            top: layout.staves[crossTo].top - spaceOf(layout),
            height:
              layout.staves[crossTo].bottom - layout.staves[crossTo].top + 2 * spaceOf(layout),
          }}
        />
      ) : null}
      {caret !== null && caretStaff && onDrag && (caretOnNote || addOnDrag) ? (
        <NoteGrip
          layout={layout}
          caret={caret}
          staff={caretStaff.staff}
          onHeads={caretOnNote && !marks?.chosen.length}
          {...grip}
        />
      ) : null}
      {loupe && caret !== null ? <TouchLoupe at={{ ...loupe, x: xAtTick(layout, caret) }} /> : null}
      {onLineEnd && stacked.length > 0 ? (
        <span
          aria-hidden
          title={t('printed.systemEnd')}
          data-slot="line-end"
          className={cn(
            'group absolute z-30 grid cursor-ew-resize place-items-center',
            caret !== null && 'touch-none',
          )}
          style={{
            left: layout.width - least / 2,
            top: (stacked[0]?.top ?? 0) - spaceOf(layout),
            width: least,
            height: (stacked.at(-1)?.bottom ?? 0) - (stacked[0]?.top ?? 0) + 2 * spaceOf(layout),
          }}
          onPointerDown={(event) => {
            if (event.button !== 0) return
            event.stopPropagation()
            if (leftToScroll(event, caret !== null)) return
            const x = event.clientX
            const zoom = zoomOf(event.currentTarget, event.currentTarget.getBoundingClientRect())
            followPress(
              event,
              () => undefined,
              (ended) => {
                const dx = (ended.clientX - x) / zoom
                if (dx > least) {
                  onLineEnd('pull', end, end)
                  return
                }
                let room = -dx
                let moved = 0
                for (const measure of layout.measures.toReversed()) {
                  if (room < measure.width / 2 || moved >= system.bars.length - 1) break
                  room -= measure.width
                  moved += 1
                }
                const first = system.bars[system.bars.length - moved]
                if (moved > 0 && first) onLineEnd('push', first.start, end)
              },
            )
          }}
        >
          <span
            aria-hidden
            className="h-8 w-1 rounded-control opacity-0 transition-opacity group-hover:opacity-100 bg-chosen-edge"
          />
        </span>
      ) : null}
      {onSpace
        ? gaps.map((top) => (
            <div
              key={top}
              aria-hidden
              data-slot="staff-gap"
              {...GRIP_HOOK.on()}
              title={t('sheet.staffGap')}
              className="absolute z-30 cursor-row-resize"
              style={{ left: 0, width: layout.width, top, height: GAP_GRIP }}
              {...gapGrip}
            />
          ))
        : null}
      <PrintedSigns
        layout={layout}
        bars={system.bars.map((placed) => placed.index)}
        numbers={system.numbers}
        pickup={system.pickup}
        keyless={keySignature(music.bars[0]?.key ?? music.key) === 0}
        edit={edit}
        onClefMove={onClefMove}
        chosenBar={chosenBar}
      />
      <StaffNames layout={layout} edit={edit} />
      {(layout.barMarks ?? []).map((sign) => {
        const placeable = PLACEABLE.has(sign.kind)
        const placed = system.bars[sign.measure]
        const bar = placed?.index ?? 0
        const printed: Printed =
          sign.kind === 'tempo'
            ? {
                kind: 'tempoChange',
                at: (placed?.start ?? 0) + (placed?.bar.tempoChanges?.[sign.nth ?? 0]?.at ?? 0),
              }
            : { kind: sign.kind === 'rehearsal' ? 'text' : 'repeats', bar }
        const name = t('printed.markAt', {
          mark: t(`printed.barMark.${sign.kind}`),
          bar: system.numbers[bar] ?? printedBarNumber([], bar, system.pickup),
        })
        return (
          <Fragment key={`${sign.measure} ${sign.kind} ${sign.nth ?? 0}`}>
            {edit(
              printed,
              <ScoreTarget
                name={name}
                box={around(sign, BAR_MARK_REACH)}
                data-slot="bar-mark-target"
                drags={placeable && grabMark !== undefined && chosenBar(bar)}
                onPointerDown={
                  placeable && grabMark
                    ? (event) =>
                        grabMark({ ref: barRef(bar), part: sign.kind }, event, chosenBar(bar))
                    : undefined
                }
              />,
            )}
            {sign.kind === 'ending' && onEndingStretch ? (
              <span
                role="presentation"
                title={t('printed.endingEnd')}
                aria-label={t('printed.endingEnd')}
                data-slot="ending-end"
                onPointerDown={stretchEnding({ from: bar, x: sign.right })}
                onClick={(event) => event.stopPropagation()}
                className={cn('absolute z-40 cursor-ew-resize', chosenBar(bar) && 'touch-none')}
                style={{
                  left: sign.right - least / 2,
                  top: sign.top - BAR_MARK_REACH,
                  width: least,
                  height: sign.bottom - sign.top + 2 * BAR_MARK_REACH,
                }}
              />
            ) : null}
          </Fragment>
        )
      })}
      {system.bars.flatMap((placed, index) => {
        const measure = layout.measures[index]
        if (!measure) return []
        const right = placed.bar.barline
        const ends: { readonly kind: PrintedBarline; readonly x: number }[] = [
          ...(placed.bar.repeatStart ? [{ kind: 'repeatStart' as const, x: measure.x }] : []),
          ...(right
            ? [
                {
                  kind: right === 'repeat' ? ('repeatEnd' as const) : right,
                  x: measure.x + measure.width,
                },
              ]
            : []),
        ]
        return ends.map((end) => {
          const name = t('printed.markAt', {
            mark: t(`barline.${end.kind}`),
            bar: system.numbers[placed.index] ?? printedBarNumber([], placed.index, system.pickup),
          })
          return (
            <Fragment key={`${placed.index} ${end.kind}`}>
              {edit(
                { kind: 'repeats', bar: placed.index },
                <ScoreTarget
                  name={name}
                  box={{
                    left: end.x - BARLINE_REACH,
                    top: layout.staffTop,
                    width: 2 * BARLINE_REACH,
                    height: layout.staffBottom - layout.staffTop,
                  }}
                  data-slot="barline-target"
                />,
              )}
            </Fragment>
          )
        })
      })}
      {(layout.tuplets ?? []).map((group) => {
        const name = t('printed.markAt', {
          mark: t(`tuplets.${TUPLET_WORDS[group.num]}`),
          bar: barAtTick(system.start + group.from),
        })
        const layer = staffLayer(group.staff)
        const chosenGroup =
          caret !== null &&
          caretStaff?.staff === group.staff &&
          caret >= group.from &&
          caret <= group.last
        return (
          <ScoreTarget
            key={`${group.staff} ${group.from}`}
            name={name}
            box={around(group, BAR_MARK_REACH)}
            data-slot="tuplet-target"
            drags={onTupletSide !== undefined && chosenGroup}
            onPointerDown={(event) => {
              event.stopPropagation()
              if (event.button !== 0 || !onTupletSide) return
              if (leftToScroll(event, chosenGroup)) return
              const heads = (layout.heads ?? []).filter(
                (head) =>
                  head.staff === group.staff && head.tick >= group.from && head.tick <= group.last,
              )
              if (heads.length === 0) return
              const above = group.bottom <= Math.min(...heads.map((head) => head.top))
              const lowest = Math.max(...heads.map((head) => head.bottom))
              const highest = Math.min(...heads.map((head) => head.top))
              const box = event.currentTarget.getBoundingClientRect()
              const zoom = zoomOf(event.currentTarget, box)
              const y = event.clientY
              const middle = (group.top + group.bottom) / 2
              followPress(
                event,
                () => undefined,
                (ended) => {
                  const end = middle + (ended.clientY - y) / zoom
                  if (above ? end > lowest : end < highest)
                    onTupletSide(layer, system.start + group.from, above ? 'below' : 'above')
                },
              )
            }}
            onClick={(event) => {
              event.stopPropagation()
              onPlace(system.start + group.from, layer, false)
              onPlace(system.start + group.last, layer, true)
            }}
          />
        )
      })}
      {onChordMove && chordSymbols ? (
        <ChordBoxes
          items={chordItems}
          chosen={chordChosen}
          held={heldHeads}
          places={placesOf('chords').filter(inLine)}
          xOf={xOfTick}
          half={spaceOf(layout) / 2}
          rowLift={-rowY * (spaceOf(layout) / 2)}
          topOf={chordTop}
          movedBy={(from) => moveOf(moves, chordRef(from), SYMBOL)}
          placeName={placeAt}
          takes={(from, to) => canChordPlace?.(from, to) ?? false}
          onPick={(item) => onPlace(item.from, 'chords', false)}
          onEdit={(item) => onField?.({ kind: 'chord' }, item.from, 'chords')}
          onMove={(from, offset, joins) =>
            onItemMove?.({ ref: chordRef(from), part: SYMBOL }, offset, joins) ?? false
          }
          onPlace={(from, to, x, y, joins) => onChordPlace?.(from, to, x, y, joins) ?? false}
        />
      ) : null}
      {onField ? (
        <AlongTargets
          slot="syllable-target"
          items={syllableItems}
          places={sungPlaces}
          xOf={xOfTick}
          onMove={(item, to, joins) => onSyllableMove?.(item.verse, item.from, to, joins) ?? false}
          onLift={
            onItemMove
              ? (item, by, joins) => liftLine({ ref: verseRef(item.verse), part: TEXT }, by, joins)
              : undefined
          }
          onTap={(item) =>
            onField({ kind: 'lyrics', verse: item.verse }, item.from, staffLayer(item.staff))
          }
          chosen={chosenTick}
        />
      ) : null}
      {onItemMove ? (
        <AlongTargets
          slot="rest-target"
          items={restItems}
          places={[]}
          xOf={xOfTick}
          onMove={() => false}
          onLift={(item, by, joins) => liftLine(item.target, by, joins)}
          onTap={(item) => onPlace(item.from, staffLayer(item.staff), false)}
          chosen={chosenTick}
        />
      ) : null}
      {comments?.list
        .filter((comment) => inLine(comment.at))
        .map((comment) => {
          const lines = staffOfLayer(layout.staves, staffLayer(comment.staff))
          if (!lines) return null
          const size = spaceOf(layout) * 2.5
          const mark = {
            left: xOfTick(comment.at) - size / 2,
            top: lines.top - size * 1.6,
            width: size,
            height: size,
          }
          const chosen = comments.chosen === comment.id
          return (
            <Fragment key={comment.id}>
              <span
                aria-hidden
                data-chosen={chosen || undefined}
                className="pointer-events-none absolute z-20 grid place-items-center rounded-inner bg-link/15 text-link data-chosen:bg-link data-chosen:text-background"
                style={mark}
              >
                <MessageSquare className="size-[70%]" />
              </span>
              <ScoreTarget
                name={t('comments.marker', { text: comment.text })}
                box={reaching(mark, least)}
                ring={mark}
                onClick={() => comments.onChoose(comment.id)}
              />
            </Fragment>
          )
        })}
      {marks ? (
        <MarkTargets
          layout={layout}
          system={system}
          marks={marks}
          held={heldHeads}
          onField={onField}
          onWedge={onWedge}
          placeName={placeAt}
        />
      ) : null}
      {onBeam && onStem ? (
        <StemTips
          layout={layout}
          system={system}
          onBeam={onBeam}
          onEighths={onEighths}
          onStem={onStem}
          onStemLength={onStemLength}
          onBeamEnd={onBeamEnd}
          chosen={
            caret !== null && caretStaff && caretOnNote && !marks?.chosen.length
              ? { tick: caret, staff: caretStaff.staff }
              : null
          }
        />
      ) : null}
      {onAccidOff && caret !== null && caretStaff && caretOnNote && !marks?.chosen.length ? (
        <AccidGrips
          layout={layout}
          system={system}
          caret={caret}
          staff={caretStaff.staff}
          onAccidOff={onAccidOff}
        />
      ) : null}
      {onArc && caret !== null && caretStaff && caretOnNote && !marks?.chosen.length ? (
        <ArcGrip
          layout={layout}
          system={system}
          caret={caret}
          staff={caretStaff.staff}
          onArc={onArc}
        />
      ) : null}
      {layout.measures.map((measure, index) => {
        const placed = system.bars[index]
        const written = placed?.index ?? 0
        const chosenBy = placed ? choice(placed.start, { x: measure.x, y: -row }) : {}
        const chords = (placed?.bar.chords ?? []).map((chord) => printedChord(chord.chord))
        return (
          <button
            key={index}
            type="button"
            tabIndex={-1}
            aria-label={barName(
              system.pickup && written === 0 ? null : (system.numbers[written] ?? null),
              chords.join(' '),
            )}
            ref={(element) => {
              noteDropTarget((x, y, target) => {
                const box = target.getBoundingClientRect()
                const zoom = zoomOf(target, box)
                const at = { x: measure.x + (x - box.left) / zoom, y: (y - box.top) / zoom - row }
                const picked =
                  pickAt(layout, at.x, at.y) ?? nearestInBar(layout, measure, at.x, at.y)
                if (!picked) return false
                onPlace(
                  system.start + picked.tick,
                  staffLayer(picked.staff),
                  false,
                  undefined,
                  picked.grace,
                )
                return true
              })(element)
              return lassoTarget((lassoed, target) => {
                const box = target.getBoundingClientRect()
                const zoom = zoomOf(target, box)
                const left = measure.x + (lassoed.left - box.left) / zoom
                const right = measure.x + (lassoed.right - box.left) / zoom
                const top = (lassoed.top - box.top) / zoom - row
                const bottom = (lassoed.bottom - box.top) / zoom - row
                const end = measure.startTick + measure.ticks
                return [...(layout.heads ?? []), ...(layout.rests ?? [])]
                  .filter(
                    (each) =>
                      each.tick >= measure.startTick &&
                      each.tick < end &&
                      each.right >= left &&
                      each.left <= right &&
                      each.bottom >= top &&
                      each.top <= bottom,
                  )
                  .map((each) => ({
                    tick: system.start + each.tick,
                    layer: staffLayer(each.staff),
                  }))
              })(element)
            }}
            onDoubleClick={write(index)}
            onMouseMove={hover(index)}
            onMouseLeave={hide}
            {...chosenBy}
            className="absolute bottom-0 z-20 cursor-text outline-none"
            style={{ left: measure.x, width: measure.width, top: -row }}
          />
        )
      })}
    </>
  )
}
