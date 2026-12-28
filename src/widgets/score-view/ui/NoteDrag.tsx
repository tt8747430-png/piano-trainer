import { use, useRef, useState, type PointerEvent } from 'react'
import { isHandLayer, staffLayer, type Layer } from '@/entities/piece'
import { doneTick, stepTick, zoomOf } from '@piano/ui/lib'
import type { Midi, Tick } from '@piano/music'
import { staffClefAt, type StaffId, type TimedMusic } from '@piano/music/notation'
import { spaceOf, xAtTick, type ScoreLayout } from '@piano/ui/score'
import { AddOnDragShown } from '../model/add-on-drag'
import { writingX, type LineCaret } from '../model/line-caret'
import { LongPressOver } from '../model/long-press-over'
import { shadowAt } from '../model/shadow-note'
import type { NoteGestures, PlaceGestures } from '../model/sheet-gestures'
import { noteAtStaffY, stepsDragged } from '../model/staff-pitch'
import { barHolding } from '../model/system-bars'
import type { StaffBox, SystemBars } from '../model/system-music'
import { tapThrough } from '../model/tap-through'
import { NoteGrip } from './NoteGrip'
import { ShadowNote } from './ShadowNote'
import { TouchLoupe, type LoupeAt } from './TouchLoupe'

const AXIS_SLIP = 6

type Press = PointerEvent<HTMLDivElement>

interface Adding {
  readonly kind: 'adding'
  readonly key: Midi | null
}

interface Moving {
  readonly kind: 'moving'
  readonly x: number
  readonly y: number
  readonly axis: 'pitch' | 'time' | null
  readonly applied: number
  readonly stepped: boolean
  readonly crossing: 'above' | 'below' | null
}

const otherStaff = (staff: StaffId): StaffId => (staff === 'treble' ? 'bass' : 'treble')

function onSheet(event: Press): { readonly sheet: HTMLElement; readonly y: number } | null {
  const sheet = event.currentTarget.offsetParent
  if (!(sheet instanceof HTMLElement)) return null
  const box = sheet.getBoundingClientRect()
  return { sheet, y: (event.clientY - box.top) / zoomOf(sheet, box) }
}

function columnsAway(layout: ScoreLayout, staff: StaffId, caret: Tick, dx: number): number | null {
  const onsets = (layout.columns ?? [])
    .filter((column) => column.staff === staff)
    .map((column) => xAtTick(layout, column.tick))
    .toSorted((a, b) => a - b)
  const from = onsets.findIndex((x) => Math.abs(x - xAtTick(layout, caret)) < 1)
  const start = onsets[from]
  if (start === undefined) return null
  const off = (x: number) => Math.abs(x - (start + dx))
  const want = onsets.reduce((best, x, at) => (off(x) < off(onsets[best] ?? 0) ? at : best), from)
  return want - from
}

export function NoteDrag({
  layout,
  system,
  music,
  staff,
  caret,
  onHeads,
  gestures: { onDrag, onSwap, onCross },
  onWrite,
}: {
  layout: ScoreLayout
  system: SystemBars
  music: TimedMusic
  staff: StaffBox
  caret: LineCaret
  onHeads: boolean
  gestures: NoteGestures
  onWrite: PlaceGestures['onWrite']
}) {
  const addsOnDrag = use(AddOnDragShown)
  const endLongPress = use(LongPressOver)
  const held = useRef<Adding | Moving | null>(null)
  const [crossTo, setCrossTo] = useState<StaffId | null>(null)
  const [loupe, setLoupe] = useState<Omit<LoupeAt, 'x'> | null>(null)
  const layer: Layer = staffLayer(staff.staff)
  const space = spaceOf(layout)
  const x = xAtTick(layout, caret.tick)
  const noteUnder = (event: Press): Midi | null => {
    const at = onSheet(event)
    const placed = barHolding(system, system.start + caret.tick)
    const index = placed ? system.bars.indexOf(placed) : -1
    if (!at || index < 0) return null
    const clef = staffClefAt(music, index, staff.staff)
    return noteAtStaffY(clef, at.y, staff, music.bars[index]?.key ?? music.key).midi
  }
  const showLoupe = (event: Press, adds: boolean) => {
    const at = onSheet(event)
    if (event.pointerType !== 'touch' || !at) return
    setLoupe({
      ...at,
      finger: { x: event.clientX, y: event.clientY },
      shadow: adds ? shadowAt(staff, writingX(layout, caret, staff.staff) ?? x, at.y) : null,
    })
  }
  const crossingTo = (event: Press): StaffId | null => {
    const at = isHandLayer(layer) ? onSheet(event) : null
    const other = otherStaff(staff.staff)
    const lines = layout.staves[other]
    if (!at || !lines || at.y < lines.top - space || at.y > lines.bottom + space) return null
    return other
  }
  const letGo = () => {
    setCrossTo(null)
    setLoupe(null)
    held.current = null
  }
  const pull = (event: Press, from: Moving, dy: number) => {
    const across = crossingTo(event)
    if (across) {
      if (from.applied !== 0) onDrag(-from.applied, true)
      setCrossTo(across)
      const crossing = across === 'bass' ? 'below' : 'above'
      held.current = { ...from, axis: 'pitch', applied: 0, crossing }
      return
    }
    if (from.crossing) setCrossTo(null)
    const steps = stepsDragged(dy, staff)
    const by = steps - from.applied
    if (by === 0 && from.axis) {
      held.current = { ...from, crossing: null }
      return
    }
    if (by !== 0) {
      onDrag(by, from.stepped)
      stepTick()
    }
    showLoupe(event, false)
    held.current = {
      ...from,
      axis: 'pitch',
      applied: steps,
      crossing: null,
      stepped: from.stepped || by !== 0,
    }
  }
  const slide = (event: Press, from: Moving, dx: number) => {
    const steps = columnsAway(layout, staff.staff, caret.tick, dx)
    if (steps === null) return
    if (steps === from.applied) {
      held.current = { ...from, axis: 'time' }
      return
    }
    const direction = steps > from.applied ? 1 : -1
    onSwap(direction, from.applied !== 0)
    stepTick()
    showLoupe(event, false)
    held.current = { ...from, axis: 'time', applied: from.applied + direction }
  }
  const down = (event: Press) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    if (addsOnDrag && event.pointerType === 'touch') {
      held.current = { kind: 'adding', key: noteUnder(event) }
      endLongPress()
      showLoupe(event, true)
      return
    }
    held.current = caret.onNote
      ? {
          kind: 'moving',
          x: event.clientX,
          y: event.clientY,
          axis: null,
          applied: 0,
          stepped: false,
          crossing: null,
        }
      : null
  }
  const move = (event: Press) => {
    const from = held.current
    if (!from) return
    if (from.kind === 'adding') {
      const key = noteUnder(event)
      if (key !== from.key) stepTick()
      held.current = { ...from, key }
      showLoupe(event, true)
      return
    }
    const zoom = zoomOf(event.currentTarget, event.currentTarget.getBoundingClientRect())
    const dx = (event.clientX - from.x) / zoom
    const dy = (event.clientY - from.y) / zoom
    if (!from.axis && Math.hypot(dx, dy) < AXIS_SLIP) return
    endLongPress()
    if ((from.axis ?? (Math.abs(dx) > Math.abs(dy) ? 'time' : 'pitch')) === 'pitch')
      pull(event, from, dy)
    else slide(event, from, dx)
  }
  const up = (event: Press) => {
    const from = held.current
    if (from?.kind === 'adding' && from.key !== null) {
      onWrite(system.start + caret.tick, layer, from.key)
      doneTick()
    }
    if (from?.kind === 'moving') {
      if (from.axis === null) tapThrough(event)
      if (from.crossing) onCross(from.crossing, from.stepped)
      if (from.stepped || from.applied !== 0) doneTick()
    }
    letGo()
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
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={letGo}
      />
      {loupe ? <TouchLoupe at={{ ...loupe, x }} /> : null}
    </>
  )
}
