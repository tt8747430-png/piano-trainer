import { use, useState, type PointerEvent as Press } from 'react'
import { isHandLayer, staffLayer, type Layer } from '@/entities/piece'
import { doneTick, stepTick, zoomOf } from '@piano/ui/lib'
import type { Midi } from '@piano/music'
import { staffClefAt, type StaffId, type TimedMusic } from '@piano/music/notation'
import { spaceOf, xAtTick, type ScoreLayout } from '@piano/ui/score'
import { AddOnDragShown } from '../model/add-on-drag'
import { writingX, type LineCaret } from '../model/line-caret'
import { LongPressOver } from '../model/long-press-over'
import { shadowAt } from '../model/shadow-note'
import type { NoteGestures, PlaceGestures } from '../model/sheet-gestures'
import { noteAtStaffY, stepsDragged } from '../model/staff-pitch'
import { barHolding, lineTicks } from '../model/system-bars'
import type { StaffBox, SystemBars } from '../model/system-music'
import { tapThrough } from '../model/tap-through'
import { useScoreDrag } from '../model/use-score-drag'
import { NoteGrip } from './NoteGrip'
import { ShadowNote } from './ShadowNote'
import { TouchLoupe, type LoupeAt } from './TouchLoupe'

const AXIS_SLIP = 6

type Finger = Pick<PointerEvent, 'clientX' | 'clientY' | 'pointerType'>

const otherStaff = (staff: StaffId): StaffId => (staff === 'treble' ? 'bass' : 'treble')

function heightOn(sheet: HTMLElement, { clientY }: Finger): number {
  const box = sheet.getBoundingClientRect()
  return (clientY - box.top) / zoomOf(sheet, box)
}

function placesAway(xs: readonly number[], from: number, dx: number): number {
  const x = (xs[from] ?? 0) + dx
  const off = (at: number) => Math.abs((xs[at] ?? Infinity) - x)
  return xs.reduce((best, _, at) => (off(at) < off(best) ? at : best), from) - from
}

export function NoteDrag({
  layout,
  system,
  music,
  staff,
  caret,
  onHeads,
  gestures: { swapPlacesOf, onDrag, onSwap, onCross },
  keyAt,
  onWrite,
}: {
  layout: ScoreLayout
  system: SystemBars
  music: TimedMusic
  staff: StaffBox
  caret: LineCaret
  onHeads: boolean
  gestures: NoteGestures
  keyAt: PlaceGestures['keyAt']
  onWrite: PlaceGestures['onWrite']
}) {
  const addsOnDrag = use(AddOnDragShown)
  const endLongPress = use(LongPressOver)
  const drag = useScoreDrag()
  const [crossTo, setCrossTo] = useState<StaffId | null>(null)
  const [loupe, setLoupe] = useState<Omit<LoupeAt, 'x'> | null>(null)
  const layer: Layer = staffLayer(staff.staff)
  const space = spaceOf(layout)
  const x = xAtTick(layout, caret.tick)
  const noteUnder = (y: number): Midi | null => {
    const placed = barHolding(system, system.start + caret.tick)
    const index = placed ? system.bars.indexOf(placed) : -1
    if (index < 0) return null
    const clef = staffClefAt(music, index, staff.staff)
    return noteAtStaffY(clef, y, staff, keyAt(system.start + caret.tick, layer)).midi
  }
  const showLoupe = (sheet: HTMLElement, finger: Finger, adds: boolean) => {
    if (finger.pointerType !== 'touch') return
    const y = heightOn(sheet, finger)
    setLoupe({
      sheet,
      y,
      finger: { x: finger.clientX, y: finger.clientY },
      shadow: adds ? shadowAt(staff, writingX(layout, caret, staff.staff) ?? x, y) : null,
    })
  }
  const staffCrossedAt = (y: number): StaffId | null => {
    const other = otherStaff(staff.staff)
    const lines = isHandLayer(layer) ? layout.staves[other] : undefined
    return lines && y >= lines.top - space && y <= lines.bottom + space ? other : null
  }
  const letGo = () => {
    setCrossTo(null)
    setLoupe(null)
  }
  const add = (press: Press<HTMLDivElement>, sheet: HTMLElement) => {
    let key = noteUnder(heightOn(sheet, press))
    endLongPress()
    showLoupe(sheet, press, true)
    drag(press, {
      move: ({ event }) => {
        const under = noteUnder(heightOn(sheet, event))
        if (under !== key) stepTick()
        key = under
        showLoupe(sheet, event, true)
      },
      finish: letGo,
      drop: () => {
        if (key === null) return
        onWrite(system.start + caret.tick, layer, key)
        doneTick()
      },
    })
  }
  const moveNote = (press: Press<HTMLDivElement>, sheet: HTMLElement) => {
    let axis: 'pitch' | 'time' | null = null
    let applied = 0
    let stepped = false
    let crossing: StaffId | null = null
    const end = system.start + lineTicks(system)
    const places = swapPlacesOf().filter((tick) => tick >= system.start && tick < end)
    const from = places.indexOf(system.start + caret.tick)
    const xs = places.map((tick) => xAtTick(layout, tick - system.start))
    const pull = (event: PointerEvent, dy: number) => {
      showLoupe(sheet, event, false)
      crossing = staffCrossedAt(heightOn(sheet, event))
      setCrossTo(crossing)
      const steps = crossing ? 0 : stepsDragged(dy, staff)
      if (steps === applied) return
      if (!onDrag(steps - applied, stepped)) return
      applied = steps
      stepped = true
      if (!crossing) stepTick()
    }
    const slide = (event: PointerEvent, dx: number) => {
      showLoupe(sheet, event, false)
      const steps = placesAway(xs, from, dx)
      if (from < 0 || steps === applied) return
      const direction = steps > applied ? 1 : -1
      while (applied !== steps && onSwap(direction, stepped)) {
        applied += direction
        stepped = true
      }
      stepTick()
    }
    drag(press, {
      slip: AXIS_SLIP,
      move: ({ event, dx, dy }) => {
        axis ??= Math.abs(dx) > Math.abs(dy) ? 'time' : 'pitch'
        if (axis === 'pitch') pull(event, dy)
        else slide(event, dx)
      },
      finish: letGo,
      drop: ({ event }) => {
        if (axis === null) tapThrough(event)
        if (crossing) onCross(crossing === 'bass' ? 'below' : 'above', stepped)
        if (stepped) doneTick()
      },
    })
  }
  const down = (press: Press<HTMLDivElement>) => {
    if (press.button !== 0) return
    const sheet = press.currentTarget.offsetParent
    if (!(sheet instanceof HTMLElement)) return
    if (addsOnDrag && press.pointerType === 'touch') add(press, sheet)
    else if (caret.onNote) moveNote(press, sheet)
  }
  const crossed = crossTo ? layout.staves[crossTo] : undefined
  return (
    <>
      {loupe?.shadow ? <ShadowNote at={loupe.shadow} /> : null}
      {crossed ? (
        <div
          aria-hidden
          data-slot="cross-to"
          className="pointer-events-none absolute inset-x-0 z-score-zone rounded-control bg-chosen-edge/10"
          style={{ top: crossed.top - space, height: crossed.bottom - crossed.top + 2 * space }}
        />
      ) : null}
      <NoteGrip
        layout={layout}
        caret={caret.tick}
        staff={staff.staff}
        onHeads={onHeads}
        onPointerDown={down}
      />
      {loupe ? <TouchLoupe at={{ ...loupe, x }} /> : null}
    </>
  )
}
