import { Fragment, useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  movesAlong,
  sameMark,
  staffLayer,
  stretches,
  type Layer,
  type MarkEnd,
  type MarkRef,
  type NoteLayer,
} from '@/features/score-editor'
import { followPointer, hasFinePointer, useLatestCallback } from '@/shared/lib'
import { ARTICULATIONS, barNumber, type Tick } from '@/shared/lib/music'
import { isStaffId, type StaffId } from '@/shared/lib/notation'
import { spaceOf, type Marked, type ScoreLayout } from '@/shared/ui/score'
import type { SheetField } from '../model/field-place'
import type { EditPrinted } from '../model/printed'
import type { SheetLineBars } from '../model/line-music'
import { HairpinGrip, type Wedge } from './HairpinGrip'
import { around, reaching, ScoreTarget } from './ScoreTarget'
import { useTouchTarget } from './use-touch-target'

export interface SheetMarks {
  readonly chosen: readonly MarkRef[]
  readonly onChoose: (mark: MarkRef, more: boolean) => void
  readonly onMove: (from: MarkRef, to: Tick, layer: NoteLayer, joins: boolean) => boolean
  readonly onStretch: (from: Tick, end: MarkEnd, to: Tick, joins: boolean) => boolean
  readonly placeOf: (mark: MarkRef) => { readonly along: number; readonly by: number } | null
  readonly onPlace: (along: number, by: number, joins: boolean) => boolean
  readonly onFlip: () => void
  readonly onArch: (depth: number, joins: boolean) => boolean
  readonly onCopy: (tick: Tick, layer: NoteLayer) => void
  readonly onRemove: () => void
}

const REACH = 6
const SLIP = 8
const GRIP = 44
const KNOB = 8

const curved = (kind: string) => kind.startsWith('tie') || kind === 'slur'

const centre = (box: { readonly left: number; readonly right: number }) =>
  (box.left + box.right) / 2

const articulationOf = (kind: string) => ARTICULATIONS.find((each) => each === kind)

const staffOf = (name: string, fallback: StaffId): StaffId => (isStaffId(name) ? name : fallback)

export function MarkTargets({
  layout,
  line,
  marks,
  edit,
  onField,
  onWedge,
}: {
  edit: EditPrinted
  layout: ScoreLayout
  line: SheetLineBars
  marks: SheetMarks
  onField?: ((field: SheetField, tick: Tick, layer: Layer) => void) | undefined
  onWedge?: ((layer: NoteLayer, from: Tick, to: Tick, wedge: Wedge) => void) | undefined
}) {
  const { t } = useTranslation('editor')
  const least = useTouchTarget()
  const [touch] = useState(() => !hasFinePointer())
  const nameOf = (kind: string) => {
    const articulation = articulationOf(kind)
    if (articulation) return t(`marks.${articulation}`)
    if (kind.startsWith('finger')) return t('printed.mark.fingering')
    if (kind.startsWith('tie')) return t('printed.mark.tie')
    switch (kind) {
      case 'dynamic':
      case 'expression':
      case 'swing':
      case 'tempo':
      case 'numeral':
      case 'nashville':
      case 'text':
      case 'figures':
      case 'ornament':
      case 'arpeggio':
      case 'glissando':
      case 'octave':
      case 'bracket':
      case 'slur':
      case 'hairpin':
      case 'pedal':
        return t(`printed.mark.${kind}`)
      default:
        return kind
    }
  }
  const barOf = (tick: Tick) => {
    const at = line.start + tick
    const placed = line.bars.find((each) => at >= each.start && at < each.start + each.bar.ticks)
    const index = placed?.index ?? line.bars[0]?.index ?? 0
    return line.numbers[index] ?? barNumber(index, line.pickup)
  }
  const refOf = (mark: Marked, tick: Tick): MarkRef => ({
    layer: staffLayer(mark.staff),
    tick: line.start + tick,
    kind: mark.kind,
    ...(mark.curve ? { curve: mark.curve } : {}),
  })
  const nearest = (mark: Marked, x: number, staff: StaffId = mark.staff): Tick | undefined =>
    (layout.columns ?? [])
      .filter((column) => column.staff === staff)
      .sort((a, b) => Math.abs(centre(a) - x) - Math.abs(centre(b) - x))[0]?.tick
  const staffNear = (mark: Marked, y: number): StaffId => {
    if (mark.kind === 'pedal') return mark.staff
    const bands = Object.entries(layout.staves).flatMap(([staff, band]) =>
      band
        ? [{ staff, gap: y < band.top ? band.top - y : y > band.bottom ? y - band.bottom : 0 }]
        : [],
    )
    const own = bands.find((band) => band.staff === mark.staff)
    const best = bands.sort((a, b) => a.gap - b.gap)[0]
    return best && own && best.gap < own.gap ? staffOf(best.staff, mark.staff) : mark.staff
  }
  const staffNearNow = useLatestCallback(staffNear)
  const nearestNow = useLatestCallback(nearest)
  const moveNow = useLatestCallback(marks.onMove)
  const stretchNow = useLatestCallback(marks.onStretch)
  const placeNow = useLatestCallback(marks.onPlace)
  const flipNow = useLatestCallback(marks.onFlip)
  const archNow = useLatestCallback(marks.onArch)
  const copyNow = useLatestCallback(marks.onCopy)
  const removeNow = useLatestCallback(marks.onRemove)
  const zoomOf = (element: HTMLElement) => {
    const box = element.getBoundingClientRect()
    const laid = element.offsetWidth
    return laid > 0 && box.width > 0 ? box.width / laid : 1
  }
  const down = (mark: Marked) => (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    if (mark.kind.startsWith('finger')) {
      onField?.({ kind: 'fingering' }, line.start + mark.tick, staffLayer(mark.staff))
      return
    }
    const more = event.metaKey || event.ctrlKey
    marks.onChoose(refOf(mark, mark.tick), more)
    if (more) return
    const from = refOf(mark, mark.tick)
    const x = event.clientX
    const y = event.clientY
    const zoom = zoomOf(event.currentTarget)
    if (event.altKey && mark.kind !== 'pedal') {
      followPointer(
        () => undefined,
        (ended) => {
          const dx = (ended.clientX - x) / zoom
          const dy = (ended.clientY - y) / zoom
          if (Math.hypot(dx, dy) < SLIP) return
          const over = staffNearNow(mark, (mark.top + mark.bottom) / 2 + dy)
          const tick = nearestNow(mark, centre(mark) + dx, over)
          if (tick === undefined || (tick === mark.tick && over === mark.staff)) return
          copyNow(line.start + tick, staffLayer(over))
        },
      )
      return
    }
    const start = event.shiftKey ? null : marks.placeOf(from)
    if (start) {
      const half = spaceOf(layout) / 2
      let held = false
      let joined = false
      followPointer(
        (event) => {
          const dx = (event.clientX - x) / zoom
          const dy = (event.clientY - y) / zoom
          if (!held && Math.hypot(dx, dy) < SLIP) return
          held = true
          joined = placeNow(start.along + dx / half, start.by - dy / half, joined) || joined
        },
        () => undefined,
      )
      return
    }
    if (mark.kind.startsWith('tie') && mark.curve) {
      const across = (3 * spaceOf(layout)) / 2
      const side = mark.curve
      followPointer(
        () => undefined,
        (ended) => {
          const dy = (ended.clientY - y) / zoom
          if (side === 'above' ? dy > across : dy < -across) flipNow()
        },
      )
      return
    }
    if (!movesAlong(mark.kind)) return
    let at: Tick = mark.tick
    let staff = mark.staff
    let moved = false
    let joins = false
    followPointer(
      (event) => {
        const dx = (event.clientX - x) / zoom
        const dy = (event.clientY - y) / zoom
        if (!moved && Math.hypot(dx, dy) < SLIP) return
        moved = true
        const over = staffNearNow(mark, (mark.top + mark.bottom) / 2 + dy)
        const tick = nearestNow(mark, centre(mark) + dx, over)
        if (tick === undefined || (tick === at && over === staff)) return
        joins = moveNow(from, line.start + tick, staffLayer(over), joins) || joins
        at = tick
        staff = over
      },
      () => undefined,
    )
  }
  const edgeOf = (mark: Marked, end: MarkEnd) => (end === 'start' ? mark.left : mark.right)
  const grab = (mark: Marked, end: MarkEnd) => (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const from = line.start + mark.tick
    const x = event.clientX
    const zoom = zoomOf(event.currentTarget)
    let at = nearest(mark, edgeOf(mark, end))
    let joins = false
    followPointer(
      (event) => {
        const tick = nearestNow(mark, edgeOf(mark, end) + (event.clientX - x) / zoom)
        if (tick === undefined || tick === at) return
        joins = stretchNow(from, end, line.start + tick, joins) || joins
        at = tick
      },
      (event) => {
        const other = edgeOf(mark, end === 'start' ? 'end' : 'start')
        const dropped = edgeOf(mark, end) + (event.clientX - x) / zoom
        if (
          end === 'start' ? dropped >= other - spaceOf(layout) : dropped <= other + spaceOf(layout)
        )
          removeNow()
      },
    )
  }
  const apexOf = (mark: Marked) => (mark.curve === 'below' ? mark.bottom : mark.top)
  const bend = (mark: Marked) => (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const y = event.clientY
    const zoom = zoomOf(event.currentTarget)
    const half = spaceOf(layout) / 2
    const chord = mark.ends ? (mark.ends.start + mark.ends.end) / 2 : (mark.top + mark.bottom) / 2
    const depth = Math.abs(apexOf(mark) - chord)
    const sign = mark.curve === 'below' ? 1 : -1
    let at = Math.round(depth / half)
    let joins = false
    followPointer(
      (event) => {
        const next = Math.round((depth + (sign * (event.clientY - y)) / zoom) / half)
        if (next === at || next < 1) return
        joins = archNow(next, joins) || joins
        at = next
      },
      () => undefined,
    )
  }
  const openText = (mark: Marked) => () => {
    if (mark.kind === 'text' || mark.kind === 'figures' || mark.kind === 'dynamic')
      onField?.({ kind: mark.kind }, line.start + mark.tick, staffLayer(mark.staff))
  }
  return (layout.marks ?? []).map((mark) => {
    const ref = refOf(mark, mark.tick)
    const chosen = marks.chosen.some((each) => sameMark(each, ref))
    const name = t('printed.markAt', { mark: nameOf(mark.kind), bar: barOf(mark.tick) })
    const target = (
      <ScoreTarget
        name={name}
        box={
          touch && !curved(mark.kind) ? reaching(around(mark, REACH), least) : around(mark, REACH)
        }
        drags
        aria-pressed={chosen}
        data-slot="mark-target"
        onPointerDown={down(mark)}
        onClick={(event) => event.stopPropagation()}
        onDoubleClick={openText(mark)}
      />
    )
    const grips =
      chosen && marks.chosen.length === 1 && stretches(mark.kind)
        ? (['start', 'end'] as const).map((end) => {
            const label = t(end === 'start' ? 'printed.markStart' : 'printed.markEnd', {
              mark: nameOf(mark.kind),
            })
            return (
              <span
                key={end}
                role="presentation"
                title={label}
                aria-label={label}
                data-slot="mark-end"
                onPointerDown={grab(mark, end)}
                onClick={(event) => event.stopPropagation()}
                className="group/end absolute z-40 grid cursor-ew-resize touch-none place-items-center"
                style={{
                  left: edgeOf(mark, end) - GRIP / 2,
                  top: (mark.ends?.[end] ?? (mark.top + mark.bottom) / 2) - GRIP / 2,
                  width: GRIP,
                  height: GRIP,
                }}
              >
                <span
                  aria-hidden
                  className="rounded-pill border-[1.5px] border-ring bg-background group-active/end:bg-ring"
                  style={{ width: KNOB, height: KNOB }}
                />
              </span>
            )
          })
        : null
    const archLabel = t('printed.markArch', { mark: nameOf(mark.kind) })
    const arch =
      chosen && marks.chosen.length === 1 && mark.kind === 'slur' ? (
        <span
          role="presentation"
          title={archLabel}
          aria-label={archLabel}
          data-slot="mark-arch"
          onPointerDown={bend(mark)}
          onClick={(event) => event.stopPropagation()}
          className="group/end absolute z-40 grid cursor-ns-resize touch-none place-items-center"
          style={{
            left: (mark.left + mark.right) / 2 - GRIP / 2,
            top: apexOf(mark) - GRIP / 2,
            width: GRIP,
            height: GRIP,
          }}
        >
          <span
            aria-hidden
            className="rounded-pill border-[1.5px] border-ring bg-background group-active/end:bg-ring"
            style={{ width: KNOB, height: KNOB }}
          />
        </span>
      ) : null
    return (
      <Fragment key={mark.id}>
        {mark.kind === 'tempo' ? edit({ kind: 'tempoChange' }, target) : target}
        {arch}
        {grips}
        {chosen && marks.chosen.length === 1 && mark.kind === 'dynamic' && onWedge ? (
          <HairpinGrip layout={layout} line={line} dynamic={mark} onWedge={onWedge} />
        ) : null}
      </Fragment>
    )
  })
}
