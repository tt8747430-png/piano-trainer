import { ScoreEditHandle } from '@piano/ui/music'
import { Fragment, useState, type MouseEvent, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  movesAlong,
  sameMark,
  stretches,
  type MarkEnd,
  type MarkRef,
  type SheetField,
  useMarkName,
} from '@/features/edit-score'
import { staffLayer, type Layer, type NoteLayer } from '@/entities/piece'
import { cn, useLatestCallback, zoomOf } from '@piano/ui/lib'
import { hasFinePointer } from '@/shared/lib'
import { printedBarNumber, type Offset, type Tick } from '@piano/music'
import { isStaffId, moveStepped, type StaffId } from '@piano/music/notation'
import { arcPoint, spaceOf, type Extent, type Marked, type ScoreLayout } from '@piano/ui/score'
import { fieldOfMark } from '../model/field-of-mark'
import { curveBand } from '../model/curve-band'
import { attachmentBox } from '../model/field-place'
import type { SystemBars } from '../model/system-music'
import { HairpinGrip, type Wedge } from './HairpinGrip'
import { ScoreTarget } from './ScoreTarget'
import { nearestMark, overlapsAny } from '../model/nearest-mark'
import { around, reaching } from '../model/target-box'
import { useHeldStaff } from '../model/use-held-staff'
import { useTouchTarget } from './use-touch-target'
import { leftToScroll } from '../model/tap-through'
import { useScoreDrag } from '../model/use-score-drag'

export interface SheetMarks {
  readonly chosen: readonly MarkRef[]
  readonly onChoose: (mark: MarkRef, more: boolean) => void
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
}

const REACH = 6
const TOUCH_REACH = 14
const SLIP = 8
const GRIP = 44

const SNAP = 6
const PAD = 3

const TEXT_MARKS: ReadonlySet<string> = new Set([
  'text',
  'expression',
  'swing',
  'figures',
  'numeral',
  'nashville',
])

interface Frame {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
}

interface TextGuides {
  readonly frame: Frame
  readonly xs: readonly number[]
  readonly ys: readonly number[]
  readonly place: string
}

const framed = (box: Frame): Frame => ({
  left: box.left - PAD,
  top: box.top - PAD,
  width: box.width + 2 * PAD,
  height: box.height + 2 * PAD,
})

function snapTo(edges: readonly number[], lines: readonly number[], within: number) {
  let best: { by: number; at: number } | null = null
  for (const edge of edges)
    for (const at of lines) {
      const by = at - edge
      if (Math.abs(by) < within && (!best || Math.abs(by) < Math.abs(best.by))) best = { by, at }
    }
  return best
}

function AttachmentLine({ mark, to }: { mark: Extent; to: Extent }) {
  const x2 = centre(to)
  const x1 = Math.min(mark.right, Math.max(mark.left, x2))
  const below = mark.top >= to.bottom
  const y1 = below ? mark.top : mark.bottom
  const y2 = below ? to.bottom : to.top
  const left = Math.min(x1, x2) - 1
  const top = Math.min(y1, y2) - 1
  return (
    <svg
      aria-hidden
      data-slot="attachment-line"
      className="pointer-events-none absolute z-20 overflow-visible text-ring"
      style={{ left, top, width: Math.abs(x2 - x1) + 2, height: Math.abs(y2 - y1) + 2 }}
    >
      <line
        x1={x1 - left}
        y1={y1 - top}
        x2={x2 - left}
        y2={y2 - top}
        stroke="currentColor"
        strokeWidth={1}
        strokeDasharray="3 2"
      />
      <rect x={x2 - left - 2} y={y2 - top - 2} width={4} height={4} fill="currentColor" />
    </svg>
  )
}

const curved = (kind: string) => kind.startsWith('tie') || kind === 'slur'

const attaches = (mark: Marked, event: PointerEvent): boolean =>
  stretches(mark.kind) && (event.shiftKey || event.pointerType === 'touch')

const centre = (box: { readonly left: number; readonly right: number }) =>
  (box.left + box.right) / 2

const staffOf = (name: string, fallback: StaffId): StaffId => (isStaffId(name) ? name : fallback)

export function MarkTargets({
  layout,
  system,
  marks,
  held,
  onField,
  onWedge,
  placeName,
}: {
  layout: ScoreLayout
  system: SystemBars
  marks: SheetMarks
  held: readonly Extent[]
  onField?: ((field: SheetField, tick: Tick, layer: Layer) => void) | undefined
  onWedge?: ((layer: NoteLayer, from: Tick, to: Tick, wedge: Wedge) => void) | undefined
  placeName: (tick: Tick) => string
}) {
  const { t } = useTranslation('editor')
  const drag = useScoreDrag()
  const [guides, setGuides] = useState<TextGuides | null>(null)
  const least = useTouchTarget()
  const { hold, release } = useHeldStaff(layout)
  const [touch] = useState(() => !hasFinePointer())
  const nameOf = useMarkName()
  const barOf = (tick: Tick) => {
    const at = system.start + tick
    const placed = system.bars.find((each) => at >= each.start && at < each.start + each.bar.ticks)
    const index = placed?.index ?? system.bars[0]?.index ?? 0
    return system.numbers[index] ?? printedBarNumber([], index, system.pickup)
  }
  const refOf = (mark: Marked, tick: Tick): MarkRef => ({
    layer: staffLayer(mark.staff),
    tick: system.start + tick,
    kind: mark.kind,
    ...(mark.to === undefined ? {} : { to: system.start + mark.to }),
    ...(mark.curve ? { curve: mark.curve } : {}),
  })
  const isChosen = (mark: Marked) =>
    marks.chosen.some((each) => sameMark(each, refOf(mark, mark.tick)))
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
  const slurEndNow = useLatestCallback(marks.onSlurEnd)
  const copyNow = useLatestCallback(marks.onCopy)
  const removeNow = useLatestCallback(marks.onRemove)
  const down = (mark: Marked) => (event: PointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const tap = () =>
      mark.kind.startsWith('finger')
        ? onField?.({ kind: 'fingering' }, system.start + mark.tick, staffLayer(mark.staff))
        : marks.onChoose(refOf(mark, mark.tick), false)
    if (leftToScroll(event, isChosen(mark), tap)) return
    if (mark.kind.startsWith('finger')) {
      tap()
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
      drag(
        event,
        () => undefined,
        (ended) => {
          const dx = (ended.clientX - x) / zoom
          const dy = (ended.clientY - y) / zoom
          if (Math.hypot(dx, dy) < SLIP) return
          const over = staffNearNow(mark, (mark.top + mark.bottom) / 2 + dy)
          const tick = nearestNow(mark, centre(mark) + dx, over)
          if (tick === undefined || (tick === mark.tick && over === mark.staff)) return
          copyNow(system.start + tick, staffLayer(over))
        },
      )
      return
    }
    const start = event.shiftKey ? null : marks.placeOf(from)
    if (start && TEXT_MARKS.has(mark.kind)) {
      const half = spaceOf(layout) / 2
      const snap = SNAP / zoom
      const width = mark.right - mark.left
      const height = mark.bottom - mark.top
      const others = (layout.marks ?? []).filter(
        (other) => other.id !== mark.id && TEXT_MARKS.has(other.kind),
      )
      const home = { left: mark.left - start.along * half, top: mark.top + start.by * half }
      const xLines = [home.left, ...others.flatMap((o) => [o.left, centre(o), o.right])]
      const yLines = [home.top, ...others.flatMap((o) => [o.top, (o.top + o.bottom) / 2, o.bottom])]
      const place = placeName(system.start + mark.tick)
      let held = false
      let joined = false
      drag(
        event,
        (event) => {
          let dx = (event.clientX - x) / zoom
          let dy = (event.clientY - y) / zoom
          if (!held && Math.hypot(dx, dy) < SLIP) return
          held = true
          const left = mark.left + dx
          const top = mark.top + dy
          const alongX = snapTo([left, left + width / 2, left + width], xLines, snap)
          const alongY = snapTo([top, top + height / 2, top + height], yLines, snap)
          dx += alongX?.by ?? 0
          dy += alongY?.by ?? 0
          joined = placeNow(start.along + dx / half, start.by - dy / half, joined) || joined
          setGuides({
            frame: { left: mark.left + dx, top: mark.top + dy, width, height },
            xs: alongX ? [alongX.at] : [],
            ys: alongY ? [alongY.at] : [],
            place,
          })
        },
        () => undefined,
        () => setGuides(null),
      )
      return
    }
    if (start) {
      const half = spaceOf(layout) / 2
      let held = false
      let joined = false
      hold(event.currentTarget, mark.staff, zoom)
      drag(
        event,
        (event) => {
          const dx = (event.clientX - x) / zoom
          const dy = (event.clientY - y) / zoom
          if (!held && Math.hypot(dx, dy) < SLIP) return
          held = true
          joined = placeNow(start.along + dx / half, start.by - dy / half, joined) || joined
        },
        () => undefined,
        release,
      )
      return
    }
    if (mark.kind.startsWith('tie') && mark.curve) {
      const across = (3 * spaceOf(layout)) / 2
      const side = mark.curve
      drag(
        event,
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
    drag(
      event,
      (event) => {
        const dx = (event.clientX - x) / zoom
        const dy = (event.clientY - y) / zoom
        if (!moved && Math.hypot(dx, dy) < SLIP) return
        moved = true
        const over = staffNearNow(mark, (mark.top + mark.bottom) / 2 + dy)
        const tick = nearestNow(mark, centre(mark) + dx, over)
        if (tick === undefined || (tick === at && over === staff)) return
        joins = moveNow(from, system.start + tick, staffLayer(over), joins) || joins
        at = tick
        staff = over
      },
      () => undefined,
    )
  }
  const edgeOf = (mark: Marked, end: MarkEnd) => (end === 'start' ? mark.left : mark.right)
  const endBox = (mark: Marked, end: MarkEnd) => {
    const inner = curved(mark.kind) ? GRIP / 2 : Math.min(GRIP / 2, (mark.right - mark.left) / 4)
    const spare = GRIP / 2 - inner
    const width = GRIP / 2 + inner
    return end === 'start'
      ? { left: mark.left - GRIP / 2, width, paddingLeft: spare }
      : { left: mark.right - inner, width, paddingRight: spare }
  }
  const grab = (mark: Marked, end: MarkEnd) => (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const from = refOf(mark, mark.tick)
    const x = event.clientX
    const y = event.clientY
    const zoom = zoomOf(event.currentTarget)
    const half = spaceOf(layout) / 2
    if (curved(mark.kind) && !attaches(mark, event)) {
      const start = marks.slurEndOf(end)
      let at = start
      let joins = false
      hold(event.currentTarget, mark.staff, zoom)
      drag(
        event,
        (event) => {
          const to = {
            x: moveStepped(start.x + (event.clientX - x) / zoom / half),
            y: moveStepped(start.y - (event.clientY - y) / zoom / half),
          }
          if (to.x === at.x && to.y === at.y) return
          joins = slurEndNow(end, to, joins) || joins
          at = to
        },
        () => undefined,
        release,
      )
      return
    }
    if (!stretches(mark.kind)) return
    const written = edgeOf(mark, end) - (marks.placeOf(from)?.along ?? 0) * half
    let at = nearest(mark, written)
    let joins = false
    drag(
      event,
      (event) => {
        const tick = nearestNow(mark, written + (event.clientX - x) / zoom)
        if (tick === undefined || tick === at) return
        joins = stretchNow(from, end, system.start + tick, joins) || joins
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
  const middleOf = (mark: Marked) =>
    mark.arc
      ? arcPoint(mark.arc, 0.5 + marks.archOf().x / 100)
      : { x: centre(mark), y: mark.curve === 'below' ? mark.bottom : mark.top }
  const bend = (mark: Marked) => (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const x = event.clientX
    const y = event.clientY
    const zoom = zoomOf(event.currentTarget)
    const half = spaceOf(layout) / 2
    const chord = mark.ends ? (mark.ends.start + mark.ends.end) / 2 : (mark.top + mark.bottom) / 2
    const start = marks.archOf()
    const depth = start.y || Math.abs(middleOf(mark).y - chord) / half
    const sign = mark.curve === 'below' ? 1 : -1
    const width = Math.max(1, mark.right - mark.left)
    let at: Offset = { x: start.x, y: moveStepped(depth) }
    let joins = false
    hold(event.currentTarget, mark.staff, zoom)
    drag(
      event,
      (event) => {
        const to = {
          x: Math.round(start.x + ((event.clientX - x) / zoom / width) * 100),
          y: Math.max(1, moveStepped(depth + (sign * (event.clientY - y)) / zoom / half)),
        }
        if (to.x === at.x && to.y === at.y) return
        joins = archNow(to, joins) || joins
        at = to
      },
      () => undefined,
      release,
    )
  }
  const openField = (mark: Marked) => () => {
    const field = fieldOfMark(mark)
    if (field) onField?.(field, system.start + mark.tick, staffLayer(mark.staff))
  }
  const shown = (layout.marks ?? []).map((mark) => {
    const chosen = isChosen(mark)
    const text = TEXT_MARKS.has(mark.kind)
    const name = t('printed.markAt', { mark: nameOf(mark.kind), bar: barOf(mark.tick) })
    const reach = touch && mark.arc ? TOUCH_REACH : REACH
    const box = around(mark, reach)
    const area = touch && !curved(mark.kind) ? reaching(box, least) : box
    const under = (event: MouseEvent<HTMLButtonElement>) => {
      const at = event.currentTarget.getBoundingClientRect()
      const zoom = zoomOf(event.currentTarget)
      return nearestMark(
        mark,
        layout.marks ?? [],
        area.left + (event.clientX - at.left) / zoom,
        area.top + (event.clientY - at.top) / zoom,
      )
    }
    const target = (
      <ScoreTarget
        name={name}
        box={area}
        band={mark.arc ? curveBand(mark.arc, box, reach) : undefined}
        drags={chosen || overlapsAny(area, held)}
        aria-pressed={chosen}
        className={cn(
          !curved(mark.kind) && 'z-50',
          (text || curved(mark.kind)) && 'hover:bg-transparent',
        )}
        data-slot="mark-target"
        onPointerDown={(event) => down(under(event))(event)}
        onClick={(event) => event.stopPropagation()}
        onDoubleClick={(event) => openField(under(event))()}
      />
    )
    const grips =
      chosen && marks.chosen.length === 1 && (stretches(mark.kind) || curved(mark.kind))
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
                className={cn(
                  'group/handle absolute z-60 grid touch-none place-items-center active:cursor-grabbing',
                  mark.kind === 'slur'
                    ? 'cursor-move'
                    : curved(mark.kind)
                      ? 'cursor-ns-resize'
                      : 'cursor-ew-resize',
                )}
                style={{
                  ...endBox(mark, end),
                  top: (mark.ends?.[end] ?? (mark.top + mark.bottom) / 2) - GRIP / 2,
                  height: GRIP,
                }}
              >
                <ScoreEditHandle kind={curved(mark.kind) ? 'end' : 'edge'} />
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
          className="group/handle absolute z-60 grid cursor-move touch-none place-items-center active:cursor-grabbing"
          style={{
            left: middleOf(mark).x - GRIP / 2,
            top: middleOf(mark).y - GRIP / 2,
            width: GRIP,
            height: GRIP,
          }}
        >
          <ScoreEditHandle kind="bend" />
        </span>
      ) : null
    const attached =
      chosen && movesAlong(mark.kind) ? attachmentBox(layout, mark.staff, mark.tick) : undefined
    return (
      <Fragment key={mark.id}>
        {target}
        {text && chosen && !guides ? (
          <span
            aria-hidden
            data-slot="text-chosen"
            className="pointer-events-none absolute z-20 rounded-inner ring-[1.5px] ring-ring"
            style={{
              ...framed({
                left: mark.left,
                top: mark.top,
                width: mark.right - mark.left,
                height: mark.bottom - mark.top,
              }),
            }}
          />
        ) : null}
        {arch}
        {grips}
        {attached ? <AttachmentLine mark={mark} to={attached} /> : null}
        {chosen && marks.chosen.length === 1 && mark.kind === 'dynamic' && onWedge ? (
          <HairpinGrip layout={layout} system={system} dynamic={mark} onWedge={onWedge} />
        ) : null}
      </Fragment>
    )
  })
  return (
    <>
      {shown}
      {guides ? (
        <>
          {guides.ys.map((at) => (
            <span
              key={`y${at}`}
              aria-hidden
              data-slot="text-guide"
              className="pointer-events-none absolute inset-x-0 z-20 border-t border-dashed border-ring"
              style={{ top: at }}
            />
          ))}
          {guides.xs.map((at) => (
            <span
              key={`x${at}`}
              aria-hidden
              data-slot="text-guide"
              className="pointer-events-none absolute z-20 border-l border-dashed border-ring"
              style={{
                left: at,
                top: guides.frame.top - 4 * SNAP,
                height: guides.frame.height + 8 * SNAP,
              }}
            />
          ))}
          <span
            aria-hidden
            data-slot="text-chosen"
            className="pointer-events-none absolute z-20 rounded-inner ring-[1.5px] ring-ring"
            style={{ ...framed(guides.frame) }}
          />
          <span
            aria-hidden
            className="pointer-events-none absolute z-40 -translate-y-full rounded-control bg-foreground px-1.5 py-0.5 text-xs font-semibold whitespace-nowrap text-background"
            style={{ left: guides.frame.left - PAD, top: guides.frame.top - PAD - 6 }}
          >
            {guides.place}
          </span>
        </>
      ) : null}
    </>
  )
}
