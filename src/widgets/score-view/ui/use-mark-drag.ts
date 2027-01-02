import { useState, type PointerEvent } from 'react'
import { movesAlong, type MarkRef } from '@/features/edit-score'
import { staffLayer } from '@/entities/piece'
import { useLatestCallback } from '@piano/ui/lib'
import type { Tick } from '@piano/music'
import { isStaffId, type StaffId, isPedalMark } from '@piano/music/notation'
import { spaceOf, type Marked, type ScoreLayout } from '@piano/ui/score'
import { centreOf, markRef, tickNear } from '../model/mark-ref'
import type { MarkGestures } from '../model/sheet-gestures'
import type { SystemBars } from '../model/system-music'
import { leftToScroll } from '../model/tap-through'
import { useHeldStaff } from '../model/use-held-staff'
import { usePlaceName } from '../model/use-place-name'
import { useScoreDrag, type Dragged } from '../model/use-score-drag'

const SLIP = 8
const SNAP = 6

export const TEXT_MARKS: ReadonlySet<string> = new Set([
  'text',
  'expression',
  'swing',
  'figures',
  'numeral',
  'nashville',
])

export interface TextGuides {
  readonly frame: {
    readonly left: number
    readonly top: number
    readonly width: number
    readonly height: number
  }
  readonly xs: readonly number[]
  readonly ys: readonly number[]
  readonly place: string
}

function snapTo(edges: readonly number[], lines: readonly number[], within: number) {
  let best: { by: number; at: number } | null = null
  for (const edge of edges)
    for (const at of lines) {
      const by = at - edge
      if (Math.abs(by) < within && (!best || Math.abs(by) < Math.abs(best.by))) best = { by, at }
    }
  return best
}

function staffNear(layout: ScoreLayout, mark: Marked, y: number): StaffId {
  if (isPedalMark(mark.kind)) return mark.staff
  const bands = Object.entries(layout.staves).flatMap(([staff, band]) =>
    band
      ? [{ staff, gap: y < band.top ? band.top - y : y > band.bottom ? y - band.bottom : 0 }]
      : [],
  )
  const own = bands.find((band) => band.staff === mark.staff)
  const best = bands.toSorted((a, b) => a.gap - b.gap)[0]
  return best && own && best.gap < own.gap && isStaffId(best.staff) ? best.staff : mark.staff
}

export function useMarkDrag({
  layout,
  system,
  gestures,
  isChosen,
}: {
  layout: ScoreLayout
  system: SystemBars
  gestures: MarkGestures
  isChosen: (mark: Marked) => boolean
}) {
  const drag = useScoreDrag()
  const { hold, release } = useHeldStaff(layout)
  const placeName = usePlaceName(system)
  const [guides, setGuides] = useState<TextGuides | null>(null)
  const moveNow = useLatestCallback(gestures.onMove)
  const chooseNow = useLatestCallback(gestures.onChoose)
  const placeNow = useLatestCallback(gestures.onPlace)
  const flipNow = useLatestCallback(gestures.onFlip)
  const copyNow = useLatestCallback(gestures.onCopy)
  const spotNow = useLatestCallback((mark: Marked, dx: number, dy: number) => {
    const staff = staffNear(layout, mark, (mark.top + mark.bottom) / 2 + dy)
    return { staff, tick: tickNear(layout, staff, centreOf(mark) + dx) }
  })
  type Press = PointerEvent<HTMLButtonElement>
  type Drop = (by: Dragged) => void

  const copy = (press: Press, mark: Marked) =>
    drag(press, {
      slip: SLIP,
      drop: ({ dx, dy, moved }) => {
        if (!moved) return
        const { staff, tick } = spotNow(mark, dx, dy)
        if (tick === undefined || (tick === mark.tick && staff === mark.staff)) return
        copyNow(system.start + tick, staffLayer(staff))
      },
    })

  const placeText = (
    press: Press,
    mark: Marked,
    start: { along: number; by: number },
    drop: Drop,
  ) => {
    const half = spaceOf(layout) / 2
    const width = mark.right - mark.left
    const height = mark.bottom - mark.top
    const others = (layout.marks ?? []).filter(
      (other) => other.id !== mark.id && TEXT_MARKS.has(other.kind),
    )
    const home = { left: mark.left - start.along * half, top: mark.top + start.by * half }
    const xLines = [home.left, ...others.flatMap((o) => [o.left, centreOf(o), o.right])]
    const yLines = [home.top, ...others.flatMap((o) => [o.top, (o.top + o.bottom) / 2, o.bottom])]
    const place = placeName(system.start + mark.tick)
    let joined = false
    drag(press, {
      slip: SLIP,
      move: (by) => {
        const left = mark.left + by.dx
        const top = mark.top + by.dy
        const snap = SNAP / by.zoom
        const alongX = snapTo([left, left + width / 2, left + width], xLines, snap)
        const alongY = snapTo([top, top + height / 2, top + height], yLines, snap)
        const dx = by.dx + (alongX?.by ?? 0)
        const dy = by.dy + (alongY?.by ?? 0)
        joined = placeNow(start.along + dx / half, start.by - dy / half, joined) || joined
        setGuides({
          frame: { left: mark.left + dx, top: mark.top + dy, width, height },
          xs: alongX ? [alongX.at] : [],
          ys: alongY ? [alongY.at] : [],
          place,
        })
      },
      finish: () => setGuides(null),
      drop,
    })
  }

  const place = (press: Press, mark: Marked, start: { along: number; by: number }, drop: Drop) => {
    const half = spaceOf(layout) / 2
    let joined = false
    hold(press.currentTarget, mark.staff)
    drag(press, {
      slip: SLIP,
      move: ({ dx, dy }) => {
        joined = placeNow(start.along + dx / half, start.by - dy / half, joined) || joined
      },
      finish: release,
      drop,
    })
  }

  const flip = (press: Press, side: NonNullable<Marked['curve']>) => {
    const across = (3 * spaceOf(layout)) / 2
    drag(press, {
      drop: ({ dy }) => {
        if (side === 'above' ? dy > across : dy < -across) flipNow()
      },
    })
  }

  const moveAlong = (press: Press, mark: Marked, from: MarkRef) => {
    let at: Tick = mark.tick
    let over = mark.staff
    let joins = false
    drag(press, {
      slip: SLIP,
      move: ({ dx, dy }) => {
        const { staff, tick } = spotNow(mark, dx, dy)
        if (tick === undefined || (tick === at && staff === over)) return
        joins = moveNow(from, system.start + tick, staffLayer(staff), joins) || joins
        at = tick
        over = staff
      },
    })
  }

  const onPress = (mark: Marked, press: Press) => {
    if (press.button !== 0) return
    press.stopPropagation()
    const ref = markRef(system, mark)
    const fingering = mark.kind.startsWith('finger')
    const tap = () =>
      fingering
        ? gestures.onOpen({ kind: 'fingering' }, ref.tick, staffLayer(mark.staff))
        : gestures.onChoose(ref, false)
    if (leftToScroll(press, isChosen(mark), tap)) return
    if (fingering) return tap()
    const more = press.metaKey || press.ctrlKey
    const copies = press.altKey && !isPedalMark(mark.kind)
    const start = more || copies || press.shiftKey ? null : gestures.placeOf(ref)
    const holdsOthers = start !== null && gestures.onHold(ref)
    if (!holdsOthers) gestures.onChoose(ref, more)
    if (more) return
    if (copies) return copy(press, mark)
    if (start) {
      const drop: Drop = ({ moved }) => {
        if (holdsOthers && !moved) chooseNow(ref, false)
      }
      return TEXT_MARKS.has(mark.kind)
        ? placeText(press, mark, start, drop)
        : place(press, mark, start, drop)
    }
    if (mark.kind.startsWith('tie') && mark.curve) return flip(press, mark.curve)
    if (movesAlong(mark.kind)) moveAlong(press, mark, ref)
  }
  return { onPress, guides }
}
