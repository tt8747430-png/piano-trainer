import { use, useRef, type MouseEvent } from 'react'
import { staffLayer, type Layer } from '@/entities/piece'
import { lassoTarget, nearestInBar, noteDropTarget, type LassoBox } from '@/features/edit-score'
import { useBarName } from '@/shared/i18n'
import { hasFinePointer } from '@/shared/lib'
import { zoomOf } from '@piano/ui/lib'
import { printedSymbol, type Tick } from '@piano/music'
import { staffClefAt, type TimedMusic } from '@piano/music/notation'
import {
  MARK,
  pickAt,
  spaceOf,
  useSheetChoice,
  xAtTick,
  type ScoreLayout,
  type SheetPoint,
} from '@piano/ui/score'
import { atCaret } from '../model/at-caret'
import { CaretShown } from '../model/caret-shown'
import type { Chosen } from '../model/chosen'
import { chordRowTick } from '../model/field-place'
import { writingX, type LineCaret } from '../model/line-caret'
import { nearestPlace, roomAt } from '../model/nearest'
import { shadowAt } from '../model/shadow-note'
import type { FieldGestures, NoteGestures, PlaceGestures } from '../model/sheet-gestures'
import { noteAtStaffY, stepsDragged } from '../model/staff-pitch'
import { placeXOf } from '../model/system-bars'
import {
  layerAt,
  layerOfNote,
  staffOfLayer,
  type StaffBox,
  type SystemBars,
} from '../model/system-music'
import { EditsTakenBack } from '../model/taken-back'
import { isTap } from '../model/tap-through'
import type { ChordRow } from '../model/use-chord-row'
import { PointerShadow, type PointerShadowHandle } from './ShadowNote'

const LENGTH_STEP = 3
const SHADOW_REACH = 6

type Measure = ScoreLayout['measures'][number]

interface Written {
  readonly layer: Layer
  readonly tick: Tick
  readonly y: number
}

const pointOn = (
  element: HTMLElement,
  { x }: Measure,
  room: number,
  at: { readonly clientX: number; readonly clientY: number },
): SheetPoint => {
  const box = element.getBoundingClientRect()
  const zoom = zoomOf(element, box)
  return { x: x + (at.clientX - box.left) / zoom, y: (at.clientY - box.top) / zoom - room }
}

export function BarTaps({
  layout,
  system,
  music,
  written: chords,
  room,
  chordRow,
  chosen: { layer, selection },
  staff,
  caret,
  gestures,
  notes,
  onOpen,
}: {
  layout: ScoreLayout
  system: SystemBars
  music: TimedMusic
  written: TimedMusic['chords']
  room: number
  chordRow: ChordRow | null
  chosen: Chosen
  staff: StaffBox | undefined
  caret: LineCaret | null
  gestures: PlaceGestures
  notes: NoteGestures
  onOpen: FieldGestures['onOpen']
}) {
  const barName = useBarName()
  const writes = use(CaretShown)
  const { onPlace, placesOf, tapsOf } = gestures
  const space = spaceOf(layout)
  const xOf = placeXOf(layout, system)
  const caretX = writingX(layout, caret, staff?.staff)
  const indexOf = (start: Tick) => system.bars.findIndex((placed) => placed.start === start)
  const layerOver = (y: number) => layerAt(y, layout, chordRow !== null)

  const writtenAt = (index: number, { x, y }: SheetPoint): Written | null => {
    const placed = system.bars[index]
    if (!placed) return null
    const over = layerOver(y)
    if (over === layer && caret && atCaret(x, caretX, space))
      return { layer, tick: system.start + caret.tick, y }
    const end = placed.start + placed.bar.ticks
    const places = (hasFinePointer() ? placesOf : tapsOf)(over)
    const inBar = places.filter((tick) => tick >= placed.start && tick < end)
    return { layer: over, tick: nearestPlace(inBar, x, xOf) ?? placed.start, y }
  }
  const clicked = useRef<{ clientX: number; clientY: number; wrote: boolean } | null>(null)
  const wroteAlready = (event: MouseEvent) =>
    event.detail > 1 && clicked.current?.wrote === true && isTap(clicked.current, event)
  const write = (index: number, at: Written) => {
    const lines = staffOfLayer(layout.staves, at.layer)
    if (!lines) return
    if (clicked.current) clicked.current.wrote = true
    const clef = staffClefAt(music, index, lines.staff)
    const key = gestures.keyAt(at.tick, at.layer)
    gestures.onWrite(at.tick, at.layer, noteAtStaffY(clef, at.y, lines, key).midi)
  }

  const choose = (index: number, point: SheetPoint | null, extend: boolean, held: boolean) => {
    const placed = system.bars[index]
    const measure = layout.measures[index]
    if (!placed || !measure) return
    if (!point) return onPlace(placed.start, layer, extend)
    const over = layerOver(point.y)
    const end = placed.start + placed.bar.ticks
    const inBar = (tick: Tick) => tick >= placed.start && tick < end
    if (over === 'chords') {
      if (extend || held)
        return onPlace(
          nearestPlace(tapsOf('chords').filter(inBar), point.x, xOf) ?? placed.start,
          'chords',
          extend,
        )
      const places = placesOf('chords')
        .filter(inBar)
        .map((tick) => tick - system.start)
      const tick = chordRowTick(chordRow?.printed ?? [], places, point.x, (at) =>
        xAtTick(layout, at),
      )
      return onOpen(
        { kind: 'chord' },
        tick === undefined ? placed.start : system.start + tick,
        'chords',
      )
    }
    const picked = pickAt(layout, point.x, point.y)
    if (picked) {
      return onPlace(system.start + picked.tick, staffLayer(picked.staff), extend, picked)
    }
    const sounding = music.notes.filter((n) => layerOfNote(n) === over)
    const places = tapsOf(over)
      .filter(inBar)
      .map((tick) => ({ tick, empty: !sounding.some((n) => n.startTick === tick - system.start) }))
    const at = writtenAt(index, point)
    if (
      caret?.writes &&
      !extend &&
      !held &&
      over === layer &&
      at?.tick === system.start + caret.tick
    )
      return write(index, at)
    const empty = roomAt(places, point.x, xOf, {
      start: measure.x,
      end: measure.x + measure.width,
      lead: MARK.lead * space,
    })
    if (empty !== undefined) onPlace(empty, over, extend)
    else if (!extend) gestures.onDeselect()
  }

  const fromHere = use(EditsTakenBack)
  const pulled = useRef<{
    readonly lines: StaffBox
    readonly applied: number
    readonly lengthened: number
    readonly stepped: boolean
    readonly takeBack: () => void
  } | null>(null)
  const grab = (point: SheetPoint) => {
    pulled.current = null
    const picked = pickAt(layout, point.x, point.y)
    if (!picked || picked.grace) return false
    const over = staffLayer(picked.staff)
    const lines = staffOfLayer(layout.staves, over)
    if (!lines) return false
    const at = system.start + picked.tick
    const inChoice =
      selection !== null &&
      (selection.staves ?? [layer]).includes(over) &&
      at >= selection.from &&
      at < selection.to
    if (!inChoice) onPlace(at, over, false, picked)
    pulled.current = { lines, applied: 0, lengthened: 0, stepped: false, takeBack: fromHere() }
    return true
  }
  const pull = (dy: number) => {
    const held = pulled.current
    if (!held) return
    const steps = stepsDragged(dy, held.lines)
    if (steps === held.applied) return
    if (!notes.onDrag(steps - held.applied, held.stepped)) return
    pulled.current = { ...held, applied: steps, stepped: true }
  }
  const stretch = (dx: number) => {
    const held = pulled.current
    if (!held) return
    const steps = Math.trunc(dx / (LENGTH_STEP * space))
    if (steps === held.lengthened) return
    if (!notes.onLengthen(steps - held.lengthened, held.stepped)) return
    pulled.current = { ...held, lengthened: steps, stepped: true }
  }
  const choice = useSheetChoice({
    at: (start, point, extend, held) => choose(indexOf(start), point, extend, held),
    reach: gestures.onReach,
    copy: (start, point) => {
      const at = writtenAt(indexOf(start), point)
      if (!at || at.layer === 'chords') return false
      gestures.onCopyTo(at.tick, at.layer)
      return true
    },
    grab: (_start, point) => grab(point),
    pull,
    stretch,
    callOff: () => pulled.current?.takeBack(),
  })

  const shadow = useRef<PointerShadowHandle>(null)
  const hide = () => {
    shadow.current?.show(null)
  }
  const hover = (index: number, measure: Measure) => (event: MouseEvent<HTMLButtonElement>) => {
    if (!writes || event.buttons !== 0 || !hasFinePointer()) return
    const at = writtenAt(index, pointOn(event.currentTarget, measure, room, event))
    const lines = at ? staffOfLayer(layout.staves, at.layer) : undefined
    if (!at || !lines) return hide()
    const onCaret = caretX !== null && at.tick - system.start === caret?.tick
    shadow.current?.show(shadowAt(lines, onCaret ? caretX : xOf(at.tick), at.y, SHADOW_REACH))
  }
  const writeHere = (index: number, measure: Measure) => (event: MouseEvent<HTMLButtonElement>) => {
    if (wroteAlready(event)) return
    const point = pointOn(event.currentTarget, measure, room, event)
    const head = pickAt(layout, point.x, point.y)
    if (head && head.index !== undefined && !head.grace)
      return onPlace(system.start + head.tick, staffLayer(head.staff), false, {
        voice: head.voice,
      })
    const at = writtenAt(index, point)
    if (!at || at.layer === 'chords') return
    if (writes) write(index, at)
    else onPlace(at.tick, at.layer, false)
  }
  const chooseDropped = (measure: Measure) =>
    noteDropTarget((clientX, clientY, target) => {
      const { x, y } = pointOn(target, measure, room, { clientX, clientY })
      const picked = pickAt(layout, x, y) ?? nearestInBar(layout, measure, x, y)
      if (!picked) return false
      const at = system.start + picked.tick
      onPlace(at, staffLayer(picked.staff), false, {
        ...(picked.voice ? { voice: picked.voice } : {}),
        ...(picked.grace ? { grace: true } : {}),
      })
      return true
    })
  const lassoed = (measure: Measure) =>
    lassoTarget((lasso: LassoBox, target) => {
      const from = pointOn(target, measure, room, { clientX: lasso.left, clientY: lasso.top })
      const to = pointOn(target, measure, room, { clientX: lasso.right, clientY: lasso.bottom })
      const end = measure.startTick + measure.ticks
      return [...(layout.heads ?? []), ...(layout.rests ?? [])]
        .filter(
          (each) =>
            each.tick >= measure.startTick &&
            each.tick < end &&
            each.right >= from.x &&
            each.left <= to.x &&
            each.bottom >= from.y &&
            each.top <= to.y,
        )
        .map((each) => ({ tick: system.start + each.tick, layer: staffLayer(each.staff) }))
    })
  return (
    <>
      <PointerShadow ref={shadow} />
      {layout.measures.map((measure, index) => {
        const placed = system.bars[index]
        const written = placed?.index ?? 0
        const press = placed ? choice(placed.start, { x: measure.x, y: -room }) : null
        const named = chords.filter(
          ({ startTick }) =>
            startTick >= measure.startTick && startTick < measure.startTick + measure.ticks,
        )
        return (
          <button
            key={index}
            type="button"
            tabIndex={-1}
            aria-label={barName(
              system.pickup && written === 0 ? null : (system.numbers[written] ?? null),
              named.map(({ symbol }) => printedSymbol(symbol)).join(' '),
            )}
            ref={(element) => {
              chooseDropped(measure)(element)
              return lassoed(measure)(element)
            }}
            onMouseMove={hover(index, measure)}
            onMouseLeave={hide}
            {...press}
            onClick={(event) => {
              if (wroteAlready(event)) return
              clicked.current = { clientX: event.clientX, clientY: event.clientY, wrote: false }
              press?.onClick(event)
            }}
            onDoubleClick={writeHere(index, measure)}
            className="absolute bottom-0 z-score-zone cursor-text outline-none"
            style={{ left: measure.x, width: measure.width, top: -room }}
          />
        )
      })}
    </>
  )
}
