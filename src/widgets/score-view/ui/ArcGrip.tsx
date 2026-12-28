import { ScoreEditHandle } from './ScoreEditHandle'
import { useLatestCallback, zoomOf } from '@piano/ui/lib'
import { useTouchTarget } from './use-touch-target'
import { useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { staffLayer } from '@/entities/piece'
import type { Tick } from '@piano/music'
import type { StaffId } from '@piano/music/notation'
import type { Head, ScoreLayout } from '@piano/ui/score'
import type { SheetGestures } from '../model/sheet-gestures'
import type { SystemBars } from '../model/system-music'
import { isTap, tapUnder } from '../model/tap-through'
import { useScoreDrag } from '../model/use-score-drag'

const REACH = 10
const LIFT = 6
const CATCH = 14

export function ArcGrip({
  layout,
  system,
  caret,
  staff,
  onArc,
}: {
  layout: ScoreLayout
  system: SystemBars
  caret: Tick
  staff: StaffId
  onArc: SheetGestures['onArc']
}) {
  const drag = useScoreDrag()
  const touch = useTouchTarget()
  const { t } = useTranslation('editor')
  const arcNow = useLatestCallback(onArc)
  const [pen, setPen] = useState<{ x: number; y: number } | null>(null)
  const heads = (layout.heads ?? []).filter((head) => head.staff === staff)
  const here = heads.filter((head) => head.tick === caret)
  const low = here.toSorted((a, b) => b.bottom - a.bottom)[0]
  const column = (layout.columns ?? []).find((each) => each.staff === staff && each.tick === caret)
  if (!low || !column) return null
  const up = column.tip ? column.tip.y < low.top : column.top < low.top - 1
  const side = up ? 1 : -1
  const start = { x: low.right + 2, y: (up ? low.bottom : low.top) + side * 2 }
  const end = { x: low.right + REACH, y: (low.top + low.bottom) / 2 }
  const grab = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    event.preventDefault()
    const zoom = zoomOf(event.currentTarget)
    const { clientX: x, clientY: y } = event
    const at = (moved: globalThis.PointerEvent) => ({
      x: end.x + (moved.clientX - x) / zoom,
      y: end.y + (moved.clientY - y) / zoom,
    })
    drag(
      event,
      (moved) => setPen(at(moved)),
      (ended) => {
        if (isTap({ clientX: x, clientY: y }, ended)) return tapUnder(ended)
        const drop = at(ended)
        const onto = heads
          .filter((head) => head.tick !== caret)
          .map((head) => ({ head, far: distance(head, drop) }))
          .filter(({ far }) => far <= CATCH)
          .toSorted((a, b) => a.far - b.far)[0]?.head
        if (!onto) return
        const next = heads
          .filter((head) => head.tick > caret)
          .reduce<Tick | null>(
            (least, head) => (least === null || head.tick < least ? head.tick : least),
            null,
          )
        const tie =
          onto.tick === next &&
          here.some((head) => head.midi !== undefined && head.midi === onto.midi)
        const [from, to] = onto.tick > caret ? [caret, onto.tick] : [onto.tick, caret]
        arcNow(staffLayer(staff), system.start + from, system.start + to, tie)
      },
      () => setPen(null),
    )
  }
  const bend = pen ? (pen.x - start.x) / 4 : 0
  return (
    <>
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 z-score-grip overflow-visible text-chosen-edge"
        width="100%"
        height="100%"
      >
        {pen ? (
          <path
            d={`M${start.x} ${start.y} Q${(start.x + pen.x) / 2} ${(start.y + pen.y) / 2 + side * (LIFT + Math.abs(bend) / 2)} ${pen.x} ${pen.y}`}
            fill="none"
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
          />
        ) : null}
        <ScoreEditHandle kind="arc" x={(pen ?? end).x} y={(pen ?? end).y} />
      </svg>
      <span
        role="presentation"
        title={t('arcGrip')}
        data-slot="arc-grip"
        onPointerDown={grab}
        className="absolute z-score-grip cursor-crosshair touch-none rounded-control"
        style={{
          left: low.right,
          top: end.y - touch / 2,
          width: REACH + touch / 2,
          height: touch,
        }}
      />
    </>
  )
}

function distance(head: Head, point: { x: number; y: number }): number {
  const dx =
    point.x < head.left ? head.left - point.x : point.x > head.right ? point.x - head.right : 0
  const dy =
    point.y < head.top ? head.top - point.y : point.y > head.bottom ? point.y - head.bottom : 0
  return Math.hypot(dx, dy)
}
