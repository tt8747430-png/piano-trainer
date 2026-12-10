import { useState, type PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { staffLayer, type NoteLayer } from '@/features/score-editor'
import { followPointer, useLatestCallback } from '@/shared/lib'
import type { Tick } from '@/shared/lib/music'
import type { StaffId } from '@/shared/lib/notation'
import type { Head, ScoreLayout } from '@/shared/ui/score'
import type { SheetLineBars } from '../model/line-music'

const REACH = 22
const LIFT = 6
const CATCH = 14

export function ArcGrip({
  layout,
  line,
  caret,
  staff,
  onArc,
}: {
  layout: ScoreLayout
  line: SheetLineBars
  caret: Tick
  staff: StaffId
  onArc: (layer: NoteLayer, from: Tick, to: Tick, tie: boolean) => void
}) {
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
  const end = { x: start.x + REACH, y: start.y }
  const grab = (event: PointerEvent<HTMLSpanElement>) => {
    if (event.button !== 0) return
    event.stopPropagation()
    event.preventDefault()
    const box = event.currentTarget.getBoundingClientRect()
    const laid = event.currentTarget.offsetWidth
    const zoom = laid > 0 && box.width > 0 ? box.width / laid : 1
    const x = event.clientX
    const y = event.clientY
    const at = (moved: globalThis.PointerEvent) => ({
      x: end.x + (moved.clientX - x) / zoom,
      y: end.y + (moved.clientY - y) / zoom,
    })
    followPointer(
      (moved) => setPen(at(moved)),
      (ended) => {
        setPen(null)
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
        arcNow(staffLayer(staff), line.start + from, line.start + to, tie)
      },
    )
  }
  const drawn = pen ?? end
  const bend = (drawn.x - start.x) / 4
  return (
    <>
      <svg
        aria-hidden
        className="pointer-events-none absolute inset-0 z-40 overflow-visible text-ring"
        width="100%"
        height="100%"
      >
        <path
          d={`M${start.x} ${start.y} Q${(start.x + drawn.x) / 2} ${(start.y + drawn.y) / 2 + side * (LIFT + Math.abs(bend) / 2)} ${drawn.x} ${drawn.y}`}
          fill="none"
          stroke="currentColor"
          strokeWidth={2.2}
          strokeLinecap="round"
        />
        <circle cx={drawn.x} cy={drawn.y} r={3} fill="currentColor" />
      </svg>
      <span
        role="presentation"
        title={t('arcGrip')}
        data-slot="arc-grip"
        onPointerDown={grab}
        className="absolute z-40 cursor-crosshair touch-none rounded-full"
        style={{ left: end.x - 10, top: end.y - 10, width: 20, height: 20 }}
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
